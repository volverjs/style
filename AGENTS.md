# AGENTS.md

Notes for agents working on `@volverjs/style`, the SCSS design system that produces the CSS
consumed by `@volverjs/ui-vue` and by static pages.

## What this repository is

The source of truth is SCSS under `src/`, and the deliverable is the compiled CSS under
`dist/`. Nothing in `dist/` is edited by hand.

| Path | What lives there |
| --- | --- |
| `src/settings/components/` | One configuration map per component (`$vv-button`, `$vv-input-text`, ...). This is where a component's look is declared. |
| `src/tools/mixin-modules/_bem.scss` | The BEM generator: it walks those maps and emits blocks, elements, modifiers, states, breakpoints and transitions. |
| `src/tools/mixin-modules/_theme.scss` | The same walk for the dark theme, without `@extend`. |
| `src/components/` | One entry per component, which calls the generator with its map. |
| `src/props/`, `src/settings/` | Design tokens and the global settings the maps read. |
| `src/utilities/`, `src/base.scss`, `src/_preflight.scss` | Utility classes, base layer and reset. |
| `docs/` | Source of the documentation site. `npm run styleguide` builds it with Vite SSG into `styleguide/`, which is generated and git ignored. |

A component map is a nested structure of `element`, `modifier`, `state`, `pseudo`,
`breakpoint` and `transition` keys. Three keys are not CSS and drive the generator instead:
`_alias` gives an element a second selector for plain markup (`_alias: '> small'` next to
`.vv-select__hint`), and `_combinator` scopes it. An `_alias` must be a single selector, never
a comma separated list. An alias is a descendant of the block, so a bare tag reaches the same
tag inside the content an application puts in the element of a slot: `&` in an `_alias`
stands for the block, and `:where(&__wrapper, &__inner) > input` reaches the input of the
field alone, with `:where()` keeping the specificity of a bare `input` when the library is
compiled with `$zero-specificity-for-components: false`. `spread-map-into-control-states`
takes `&` in its `$control` too, and a list of them, relative to the block inside `:has()`:
`> :where(&__wrapper) > input` reads the state of the control of the field, where a wrapper
looked up anywhere in the block also finds the one of a field of the same type in a slot, and
dims the field when that one is disabled. The elements of those states read the control on
themselves, relative to the element: the mixin derives it when every entry of `$control`
starts with the element, and `$element-controls` gives it for an element the control is not in
(the `drop-area` of `vv-input-file`, before the wrapper) or one that an entry does not start
with. An element that neither reaches keeps the `:has()` on the block, before the element,
which `check:has` rejects. An `&` inside quotes or escaped as `\&`
stays a character (`resolve-block` in `_functions.scss`). `_states`, at the root of a map,
gives the states of its block their own suffix, with `&` for the block, where the table of
`_states.scss` is shared by every map, those of applications included: `vv-input-text` and
`vv-textarea` read `dirty` from the placeholder of their own control. It reaches a state of
the block under any modifier, not the state of an element, and only through
`spread-map-into-bem` and `spread-theme-component`; several suffixes for one state go in a list.
A state can also take a map, with the suffix of the block under `'&'` and one for each element
of the state that reads the state on itself: `dirty` gives the label of a field
`:not(:has(~ :where(&__wrapper) > :placeholder-shown, ...))` and its input
`:not(:placeholder-shown)`, and `pressed-within` gives the title of `vv-item` the entry around
it. A suffix of an element holds for the structure of the component (a label before the
wrapper), an element without one keeps the suffix of the block before it, and an element with
one cannot have states of its own under that state: the build stops with an error.
`_option`, in a modifier of `$vv-dropdown` (`quiet`), is the look of the options under that
modifier: the entry of `vv-dropdown-option` emits it through the `$context` of
`spread-map-into-bem`, after the option's own rules, since the dropdown and the option load
in either order and at zero specificity the later rule wins. Its `_keyboard-focus` is emitted
on the `:focus-visible` pseudo-class alone: the `focus-visible` class of `@volverjs/ui-vue`
follows the pointer too.

## Definition of done

Run all of these before reporting a change as finished, and report a skipped one as skipped.

```bash
npm run stylelint      # stylelint over src/**/*.scss
npm run lint           # eslint over the repository
npm run build          # compiles dist/ and regenerates design-tokens.json
npm run stylelint:dist # stylelint over the compiled dist/**/*.css
npm run check:colors   # contrast tokens and tint derived neutrals, see scripts/checkColors.js
npm run check:has      # what the :has() rules of dist/ cost the page, see scripts/checkHas.js
```

Apart from `check:colors` and `check:has`, there are no unit tests. Correctness is established by compiling and
reading the emitted CSS, so the two checks below carry the weight tests would carry elsewhere.

### The compiled output is the test

Snapshot `dist/` before touching anything, rebuild, and diff:

```bash
cp -R dist /tmp/dist-before
npm run build
diff -r /tmp/dist-before dist
```

Say in the changelog which of the two outcomes you got and why:

- **Identical byte for byte.** Expected for a refactor, and for a fix to a branch that no
  component map reaches yet. This is the strongest evidence a change is safe.
- **Changed.** Then every changed rule is intentional and accounted for. Read the diff rule by
  rule, do not skim it.

`npm run build` also rewrites `design-tokens.json` and the `exports` map in `package.json`.
Both are tracked, and both should come back unchanged unless tokens or entry points actually
moved.

### Probe a branch the library does not reach

Much of the generator is only exercised by shapes no component map uses today. Do not conclude
such a branch is fine because `dist/` did not move: compile a synthetic map that walks straight
into it, and read the selectors it emits.

```bash
cat > /tmp/probe.scss <<'EOF'
@use 'src/context' as *;

$m: (/* the shape under test */);

@include spread-map-into-bem($map: $m, $block: 'vv-probe', $bps: $breakpoints);
EOF

node -e "
const sass = require('sass-embedded');
console.log(sass.compile('/tmp/probe.scss', { loadPaths: ['.'] }).css);
"
```

Pass `$bps: $breakpoints`, otherwise the breakpoint branches compile to nothing and the probe
silently proves less than it looks. Run the probe with and without the change, and diff the two
outputs: that is what tells you which rules moved.

## Things that have bitten before

- **A selector list is not a selector.** The generator passes selectors around as strings glued
  with commas. Suffixing or compounding one of those as a whole reaches its last entry alone
  and leaves the ones before it bare. Walk the list, or send it through `list-to-string`, which
  is how the rest of the generator emits one.
- **`list.append` on a single value gives a space separated list.** A list of one has no
  separator, so Sass falls back to a space, and the result interpolates to a descendant
  selector instead of two alternatives.
- **`@for $i from 1 through 0` counts down.** It runs the body with an index that reaches past
  an empty list rather than skipping it.
- **The empty string is truthy in Sass.** `@if $modifier` is true for the `''` default, so test
  `$modifier != ''` when the difference matters.
- **Assignment reaches the enclosing scope.** Reusing a variable name inside a nested loop or a
  recursive mixin writes to the outer one. The generator relies on this on purpose in places
  and has been broken by it in others.
- **A `var()` inside a custom property is substituted where that property is declared**, not
  where it is read. A declaration that has to follow a token written further down the tree
  (`--input-range-progress`, `--direction`) is emitted as a plain declaration, wrapped in
  `[brackets]` in the map, instead of going through the generated `--vv-*` property.
- **A relative unit inside a custom property is resolved where the property is read**, which is
  the opposite of the rule above. `1lh` and `1em` travel as a token stream and compute against
  the element that uses them, even when the property is declared at the root: measured in
  Chrome 152 and Firefox 155, `--x: 1lh` declared at `:root` and read on an element whose line
  box is 64px gives 64px, not the root's 24px. That is what lets `--accordion-marker-size` stay
  a token on the block and still follow the line box of the summary, which is the element that
  consumes it. So a declaration whose value carries only relative units needs no `[brackets]`,
  while one that reads a token another element declares still does.
- **The channel keywords of relative color syntax do not have the same type everywhere.**
  Safari 17 reads `r g b` of `rgb()` and `color(srgb)`, `s l` of `hsl()` and the `alpha`
  keyword as percentages, Chrome and Firefox as numbers, so `calc(l + 12)` is valid in the
  latter and drops the whole value in Safari 17, and `calc(l + 12%)` the other way round. A
  product with a plain number (`calc(l * 1.1)`, `calc(x * alpha)`) is valid in both, a sum is
  not; the channels of `xyz-d65` and `oklch` are numbers everywhere. Measured in Chrome 154,
  Firefox 155 and Safari 17.6. The fixed steps of word and surface are emitted twice for this,
  the percent form under `@supports not (color: hsl(from red h s calc(l + 1)))`. A result
  written outside sRGB is also not exact in Chrome: `oklch(1 0 0)` and the D65 white point in
  `xyz-d65` resolve to `0.99987 1.00005 1.00007`, and text drawn with that differs from white
  at its edges, while a round trip of an sRGB color through `xyz-d65` lands within a fraction
  of an 8-bit step. The contrast and readable tokens in `_functions.scss` route around both.
  The HSL channel branch, `$use-color-mix: false`, is the one for browsers without relative
  color syntax: it emits none, a readable role there is its shade, the contrast texts and the
  covers are chosen at compile time, and `check:colors` fails on any that slips through.
- **A `:has()` costs the whole page, not its rule.** Chrome keeps one invalidation set for
  `:has()`, shared by every rule of the page, those of an application included, and an anchor
  of a `:has()` that is not the subject (`.a:has(.b) .c`) restyles the elements of its subtree
  that carry a feature of that set. Blink puts one feature per compound in it, an id before a
  class, a class before an attribute, an attribute before a tag (`input[type=x]` brings `[type]`,
  every button of the page), and an `:is()` brings those of all its arguments. Four shapes made
  the chat page of an application, which had such a `:has()` on its container, restyle 911
  elements for each rewrite of a message, 149 ms on a Samsung S10, and 12.5 ms once they were
  gone: `*:has(> .vv-tooltip)`, a `:has()` with no feature of its own, which Chrome evaluates
  and marks on every element so that any change restyles the ancestors up to `<html>`; the
  `dirty` `::placeholder` of the floating fields after `:not(:has(...))`, a pseudo-element
  reached through the user agent shadow tree whose compound has no feature, which makes the
  shared set whole subtree (the walks now leave such a pseudo-element to the selectors without
  `:has()`, see `split-shadow-pseudo-elements` in `_attrs.scss`); `label:has(input[type=x])
  input[type=x]` in the preflight, a redundant `:has()` that brought `[type]`; and the icons of
  `field-row`, reached as bare `svg` and `[data-icon]` too, every icon of the page, now through
  their class alone. `check:has` fails on all four.
  Measure a `:has()` in a fresh page per variant of the CSS: Chrome keeps its marks on the
  elements after a rule is deleted from the CSSOM, so deleting and re-adding rules in one page
  gives every rule the cost of the worst one. Measure with a `:has()` of an application on a high
  container in the page, and buttons and icons under it: without it most of this does not show.
  Since 0.1.40 no `:has()` of the library sits before the subject of its rule, and `check:has`
  fails on any that does. With the four shapes above gone, the fields still put their controls,
  labels and wrappers in the set, through the rows of `field-row`, the states of their elements
  and the floating label: in Chrome at 4x CPU throttle, a page of 56 fields and 100 checkboxes
  under `.page:has(.x) .y` restyled 671 elements, about 77 ms, at each rewrite of a region of
  the page with 0.1.39, and restyles 11, about 2 ms, with 0.1.40, against 10 without the rule
  of the application. Removing a tag or a class from one rule gains nothing while another rule
  still brings it: only an empty set keeps the page out. A condition goes on the element the
  rule styles: `parent-has-child()` for a child of a row (`.row > .x` with it compiles to
  `.row > .x:is(.before, .before ~ *, :has(~ .before))`, which matches what
  `.row:has(> .before) > .x` matched), a sibling combinator or a `:has(~ ...)` for an element that comes
  before the one it reads (the floating label reads the wrapper after it), the map form of
  `_states` for the elements of a state of the block, and `$element-controls` for those of the
  control states. Rewritten so, the selectors keep their specificity, except those of the rules
  written by hand for the floating label with content before the control, on the control,
  `__inner` and `input-before`: they weigh one class less, two for `input-before` itself, since
  their `:has()` named the wrapper and the content that their path names again. Each relative form holds for the order of the DOM that
  `@volverjs/ui-vue` and the docs use: the label before the wrapper, `input-before` before the
  control, the drop area of `vv-input-file` before the wrapper. A `:has()` on the subject stays
  free, with any feature: `label:has(input[type=checkbox])` is not in the shared set.
  And `spread-map-into-control-states` extends the placeholders of the `disabled` and `readonly`
  states, and of their elements, with `.block:has(...)` selectors: a `::placeholder` under those
  states in a map would come back with a `:has()` before it. No map has one today, and
  `check:has` fails on it.
- **An element has no modifiers.** A `modifier` key inside an `element` map is not emitted as
  `.block__element--modifier`: its declarations are flattened into the rule of the element
  itself, so they apply to every instance and win over the declarations before them. Express a
  variant of an element as a state read from the DOM, as a modifier of the block that reaches
  the element, or as a second element.
- **`.preflight` dresses bare tags at (0,1,0)**, above the zero specificity of every component
  rule. An element carrying a class of a component (`[class*='vv-']`) is excluded from all of
  its rules, so `button.vv-badge__button` or `label.vv-radio--segment` are left to their
  component. A child that a component reaches only through an `_alias` has no class and is
  still dressed: a bare `<button>` inside an action badge comes out as a primary button, 77.1px
  wide instead of 46.7px. Give such a child its element class, or wrap the block in
  `.preflight-revert`. A new component that owns bare children should document that.
- **Without zero specificity, the order of the states in a map stops deciding.** With
  `$zero-specificity-for-components` on, the default, every rule the generator emits from a
  component map sits whole in `:where()` and the later one wins, so a map lists `checked` after
  `hover` and `active` to keep a choice over a passing state. A rule a component writes by hand
  keeps the weight of what it leaves outside `:where()`: `.vv-button-group--block
  :where(.vv-button)` weighs (0,1,0) with the option on, and order alone does not override it.
  Compiled with the option off, which an application may choose, the selectors
  keep their weight, and the shared suffix of `hover` and `active` adds two pseudo-classes:
  `.vv-checkbox--switch > input[type=checkbox]:not([disabled]):hover`, (0,4,1), outranked
  `:checked`, (0,3,1), so a switch that was on took the track of a switch that is off under the
  pointer and when pressed (0.1.37, found by CodeRabbit on #146). A state that has to win over
  another one it can meet on the same element needs a rule of its own that carries both,
  `:is(<selectors of the first>):is(<selectors of the second>)`, built with `state-selectors()`
  as `vv-checkbox.scss` does, and a compile with the option off to prove it. The classes of a
  state (`.hover`, `__input--hover`) weigh the same as `.checked` and keep the order.
- **A selector that looks into the block also looks into the content of its slots.** A bare
  tag in an `_alias` or in the `$control` of `spread-map-into-control-states` reached a control
  in `__input-after`, styled it as the field and dimmed the field when it was disabled, and the
  shared suffix of `dirty` read an input with a placeholder there and kept the field from
  looking dirty. The fields now name their own control through `&` (see the top of this file):
  a new alias, control or state of a field that owns slots should do the same. Since the
  elements of the `dirty`, disabled and readonly states read the control on themselves, a field
  in a slot no longer takes those states from the field around it either. Still open:
  with `--multiple`, an option in an `optgroup` of `vv-select` takes none of the styles of the
  options, which reach `select > option` alone, and a fix has to style the label of the group,
  keep the indent Firefox gives grouped options and the grey of a disabled group; and the dark
  theme compiled with `$use-custom-props-for-components: false` emits a state of the block from
  its classes alone, so a field disabled through the attribute of its control does not take
  the dark disabled look.

## Conventions

- **Text written in a color takes a readable role, never a shade.** `--color-brand-readable`
  on the neutral surfaces down to `--color-surface-2`, `--color-brand-readable-strong` a step
  further from them, and `--color-surface-brand-readable` on the tinted surface of the color.
  The dark theme redeclares the roles, so a light rule needs no dark override for its text
  color, while a shade written as text reads only by chance. A state that changes the
  background changes the role with it: the hovered `vv-dropdown-action` sits on
  `--color-surface-brand` and takes `--color-surface-brand-readable`. Text on a surface deeper
  than `--color-surface-2` needs `$color-readable-depth` raised, not a darker shade. A color
  that has to be seen but not read, the bar of `vv-progress`, what shows the focus (a ring,
  the caret, the bar under a field), a bar or a border that shows a state, takes
  `--color-brand-graphic`, which keeps 3:1 on the same surfaces; a neutral ring takes
  `--color-gray`. `check:colors` fails on a `var(--color-*)` that nothing declares, and on a
  focus indicator in a palette color outside its graphic role, followed through the custom
  properties it reads, or in `currentcolor` or a light gray.
- **The color tokens an application reads at runtime are a contract.** The contrast, cover,
  readable and graphic tokens, their `text-` utilities, the selector, the at-rules and the
  layer they are declared in, and the order of the layers are read by name from applications
  that set their brand at runtime, and region 6 of `check:colors` fails on a rename. Changing
  one is a breaking change: say so in the changelog and update the check in the same commit.
- **The first line offset is spelled out, not factored out.** Five declarations centre an icon
  on the first line of a label that wraps, in `$vv-alert`, `$vv-nav`, `$vv-checkbox`, `$vv-radio`
  and the `self-first-line` utility, each as `calc((1lh - <the size>) / 2)`. The component maps
  are data and none of them calls a Sass function, so a helper would mean importing `tools` into
  the settings files in order to hide a formula from the map that prints it. If the formula has
  to change it changes in those five places, and `self-first-line` in `src/utilities/flexbox.scss`
  is the one to read first.
- Write everything that lands in the repository in English: commits, comments, changelog.
- Prose carries no em dashes or en dashes.
- Every fix gets a `CHANGELOG.md` entry under the release it ships in, written as prose that
  explains the mechanism and the consequence, not as a one line summary. Match the surrounding
  entries.
- `version` in `package.json` stays `0.0.0` and is set at publish time. The changelog heading
  is what names a release.
- Commit only when asked, and group the work into coherent commits rather than one per edit.

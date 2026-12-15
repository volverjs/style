# SCSS API: imports, configuration, extending components

Verified against `package.json` exports, `src/_config.scss`, `src/_context.scss`,
`src/tools/**`, and by compiling the snippets with the repo's Sass.

## Import paths

CSS (pre-built, `dist/`):

| Path | Content |
|---|---|
| `@volverjs/style` | everything (reset, preflight, props, components, utilities) |
| `@volverjs/style/reset` `…/base` `…/props` `…/components` `…/utilities` | one layer each |
| `@volverjs/style/components/vv-button` (one per component) | a single component |
| `@volverjs/style/props/colors` (one per group) | a single token group |
| `@volverjs/style/utilities/spacing` (one per group) | a single utility group |
| `@volverjs/style/themes/dark` `…/themes/dark/props` `…/themes/dark/components` | dark theme |

Use them with CSS `@import` or a JS `import '@volverjs/style'`.

SCSS (`src/`, prefix every path with `scss/`):

| Path | Content |
|---|---|
| `@volverjs/style/scss` | the full library, configurable through `scss/context` |
| `@volverjs/style/scss/context` | config + settings maps + tools; the module to `@use … with (…)` |
| `@volverjs/style/scss/reset` `…/scss/preflight` `…/scss/base` `…/scss/props` `…/scss/components` `…/scss/utilities` | one layer each |
| `@volverjs/style/scss/components/vv-button`, `…/scss/props/colors`, `…/scss/utilities/spacing` | single modules |
| `@volverjs/style/scss/props/media` | `@custom-media` definitions, opt-in: not part of `scss`, `scss/base` or `scss/props` (see "Custom media") |
| `@volverjs/style/scss/tools` `…/scss/mixins` `…/scss/functions` `…/scss/settings` | tools only, no output |
| `@volverjs/style/scss/themes/dark` (+ `/context` `/props` `/components` `/settings`) | dark theme |

The settings partials (`src/settings/components/_vv-*.scss`) are published but not
exported: read them from `node_modules/@volverjs/style/src/…` as documentation, and
reach the maps through `scss/context`.

## Configuring through the context

Configure once, before the first `@use` that emits CSS. Every settings variable is
`!default`, so they are all reachable from one `with (…)` block on `scss/context`.

```scss
@use '@volverjs/style/scss/context' with (
  $color-brand: #45cb85,
  $color-accent: #e040fb,
  $font-family-sans: "'Inter', sans-serif",
  $use-css-layers: true,
  $preflight: false
);
@use '@volverjs/style/scss';
```

A font stack is **one** quoted string. `$font-family-sans: 'Inter', sans-serif` is a
compile error, because the comma separates configuration entries.

| Variable | Default | Effect |
|---|---|---|
| `$color-brand` `$color-accent` `$color-success` `$color-danger` `$color-info` `$color-warning` `$color-gray` `$color-word` `$color-surface` | brand `#166abd`, accent `#9c27b0` … | palette bases; shades derive |
| `$color-tint` | `$color-brand` | hue of gray, word, surface, shadow and backdrop while they keep their defaults; emitted as `--color-tint` |
| `$color-readable-ratio` | `4.6` | contrast the `-readable` roles keep with what they sit on, in each theme |
| `$color-graphic-ratio` | `3.1` | contrast the `-graphic` roles keep on the same surfaces |
| `$color-readable-depth` | `2` | the deepest neutral surface the roles read on, `--color-surface-2` |
| `$color-readable-strong-factor` `$dark-color-readable-strong-factor` | `0.5`, `1.5` | luminance step from `-readable` to `-readable-strong`, per theme |
| `$font-family-sans` `$font-family-serif` `$font-family-mono` | system stacks | one quoted string each |
| `$font-size` `$font-size-dynamic` `$font-weight` `$spacing` `$spacing-dynamic` `$breakpoints` `$colors` | maps | override the scales themselves |
| `$container-breakpoints` | `xs` 20rem … `xxxl` 48rem | steps of the `@` container variants, all above 0; `()` emits none |
| `$border-radius-fixed` | `(none, full)` | radius steps that keep their value instead of following `--rounded` |
| `$vv-button` `$vv-card` … one per component | maps | see "Extending a component" |
| `$components-prefix` | `vv` | class prefix for every component |
| `$components-names` | map | rename a component, classes and `--vv-*` properties alike, except in `.preflight`, which extends and leaves out the default `vv-` names: a renamed component loses what preflight gives its bare tags, and one renamed outside the prefix is dressed by it |
| `$components-exclude` | `()` | components left out of the build, by their key in `$components-names` (`(vv-bubble, vv-calendar)`): no rules, custom properties or placeholders, dark theme included, nor the rules another component writes for them (the avatar tile of `vv-select`). An unknown name is a build error, set with `with()` or assigned before `@use 'scss'`. Leaving out a component preflight extends (button, checkbox and radio with their groups, the fields, select, progress, table, text) undresses its bare tags silently |
| `$preflight` | `true` | emit the opinionated base styles |
| `$use-custom-props-for-components` | `true` | expose `--vv-{block}-*` properties (turn off for a smaller CSS) |
| `$use-color-mix` | `true` | relative color syntax for shades; `false` falls back to HSL channel variables |
| `$use-css-layers` | `false` | wrap output in `@layer` |
| `$layer-order` | `(reset, preflight, props, components, themes, utilities)` | |
| `$layer-prefix` | `'volver'` | layers are emitted as `volver.reset`, `volver.utilities` … |
| `$zero-specificity-for-components` `$zero-specificity-for-utilities` | `true` | wrap selectors in `:where()` |

## Cherry-picking modules

Files that share a basename (`props/spacing` and `utilities/spacing`) collide on the
default namespace, so alias them. Components consume tokens from several prop groups
(borders, typography, effects, transitions, not just colors and spacing): when picking
components, take `scss/props` whole.

```scss
@use '@volverjs/style/scss/context' with ($color-brand: #45cb85);
@use '@volverjs/style/scss/reset';
@use '@volverjs/style/scss/props';
@use '@volverjs/style/scss/utilities/spacing' as utilities-spacing;
@use '@volverjs/style/scss/utilities/layout' as utilities-layout;
@use '@volverjs/style/scss/utilities/flexbox' as utilities-flexbox;
@use '@volverjs/style/scss/components/vv-button';
@use '@volverjs/style/scss/components/vv-card';
```

## Extending a component

Components are SCSS maps. Root keys style the block; `element`, `modifier`, `state`
sub-maps generate BEM selectors; `modifier` can nest `element` and `state`; `pseudo`
targets pseudo-elements; `_alias` lets a plain child tag stand in for an element class,
as a descendant of the block, with `&` for the block (`:where(&__wrapper, &__inner) > input`).
`_states` at the root redefines the selector of a state of that block (not of its elements),
with `&` too. A state given as a map takes the block's selector under `'&'` and one for each
element of the state that reads it on itself (`label: ':not(:has(~ &__wrapper >
:placeholder-shown))'`), so no `:has()` comes before the element; such an element cannot have
states of its own under that state.
Deep-merge into the map before the library is emitted:

```scss
@use 'sass:map';
@use '@volverjs/style/scss/context' as ctx;

ctx.$vv-button: map.deep-merge(
  ctx.$vv-button,
  (
    modifier: (
      success: (
        background: var(--color-success),
        border-color: var(--color-success),
        // the text and the cover of each shade, as the brand button has them
        color: var(--color-success-contrast),
        text-shadow: (0 1px 0 var(--color-success-cover), 0 1px 0 var(--color-gray-darken-5)),
        state: (
          hover: (
            background: var(--color-success-darken-1),
            border-color: var(--color-success-darken-1),
            color: var(--color-success-darken-1-contrast),
            text-shadow: (0 1px 0 var(--color-success-darken-1-cover), 0 1px 0 var(--color-gray-darken-5)),
          ),
        ),
      ),
    ),
  )
);

@use '@volverjs/style/scss';
```

Emits `.vv-button--success` with `--vv-button-modifier-success-*` properties and the
hover selector (`.vv-button--success.vv-button:not([disabled]):hover`). Use it as
`class="vv-button vv-button--success"`. Utility maps (`$spacing`, `$colors`, …) can be
extended the same way.

Valid `state` keys: `active` `focus` `hover` `focus-within` `focus-visible` `target`
`visited` `disabled` `readonly` `checked` `checked-within` `focus-visible-within`
`indeterminate` `determinate` `open` `close` `popover` `popover-open` `pressed`
`pressed-within` `selected` `multiple` `dirty` `valid` `invalid` `empty` `placeholder-shown`
`first-child` `last-child` `current` `current-page` (`[aria-current="page"]`) `current-date`
(`[aria-current="date"]`)
`sort-ascending` `sort-descending` `sort-none` (`aria-sort` on a `th`). Other keys are
silently dropped.

The `-within` states match a child of the block: `checked-within` is
`:has(input:checked)`, `focus-visible-within` is `:has(input:focus-visible)` (a keyboard
ring on a tile whose native input is hidden) and `pressed-within` is
`:has(> [aria-pressed="true"])` (a row chosen through the button inside it). The light
rules and the dark theme read the same table, `src/tools/mixin-modules/_states.scss`.

## `:has()` in application styles

Chrome keeps one invalidation set for every `:has()` of the page, the library's and the
application's. A `:has()` that is not the subject of its rule (`.page:has(.x) .content`)
puts its subject in that set and restyles, at every DOM change below its anchor, each
element there that carries something in it. From 0.1.40 the library puts nothing there; up
to 0.1.39 its fields did, and a rule like that on a high container restyled every field and
checkbox of the page at every change (671 elements and about 77 ms on a page of 56 fields
and 100 checkboxes at 4x CPU throttle, 11 elements and about 2 ms with 0.1.40). The set now
holds what the application's rules put in it. Safari and Firefox do not pay it.

Put the `:has()` on the subject and let the descendants read a custom property it sets, or
toggle a class from script:

```scss
.page:has(.sidebar--collapsed) {
  --page-content-padding: var(--spacing-md);
}

.content {
  padding-inline: var(--page-content-padding, var(--spacing-lg));
}
```

## Presets

`@volverjs/style/scss/presets/outlined-fields` turns every field (`vv-input-text`,
`vv-textarea`, `vv-select`, `vv-input-file`, `vv-field`) from the filled box into an outlined
one: plain surface, 1px border, radius, a ring on focus, the floating label as a notch.
Load it after the context and before the library, or it changes nothing:

```scss
@use '@volverjs/style/scss/context' with (...);
@use '@volverjs/style/scss/presets/outlined-fields';
@use '@volverjs/style/scss';
```

It adds `--input-border-color(-hover)`, `--input-border-radius`, `--input-focus-color`,
`--input-focus-ring`, `--input-invalid-ring` and `--input-disabled-*`, and changes the look
only, not the density.

## Creating a component

```scss
@use '@volverjs/style/scss/context' as ctx;

$my-panel: (
  display: flex,
  gap: var(--spacing-md),
  padding: var(--spacing-lg),
  background: var(--color-surface-1),
  border-radius: var(--rounded-lg),
  element: (
    title: (font-weight: var(--font-semibold), color: var(--color-word-1)),
    body: (flex: 1),
  ),
  modifier: (
    compact: (padding: var(--spacing-sm)),
  ),
  state: (
    hover: (background: var(--color-surface-2)),
  ),
);

@include ctx.spread-map-into-bem(
  $map: $my-panel,
  $block: my-panel,
  $use-custom-props: true,
  $zero-specificity: true,
  $bps: ctx.$breakpoints
);
```

Generates `--my-panel-*` properties, `.my-panel`, `.my-panel__title`, `.my-panel__body`,
`.my-panel--compact` and the hover selectors. A dark variant of a custom component is
built with `spread-theme-component($base-map, $theme-map, $component-name, …)` from
`scss/themes/dark/context`; `src/themes/dark/components/_vv-button.scss` is the model.

A component that wraps a native control needs one extra call, because its own `state`
rules would compile to selectors like `.my-field:disabled` that can never match a
`<div>`. `spread-map-into-control-states` re-emits them on the control's attribute:
pass `$states: ('disabled')` where HTML has no readonly, and list in
`$except-modifiers` any modifier that undoes the disabled look. Every `vv-input-*` and
`vv-select` is built this way (`src/components/vv-input-range.scss` is the shortest
example).

## Mixins and functions

| Name | Signature | Purpose |
|---|---|---|
| `spread-map-into-bem` | `($map, $block, $use-custom-props: true, $zero-specificity: true, $bps: (xxs: 0), …, $prefix: '', $context: '')` | map → BEM block, elements, modifiers, states, custom props; `$context` emits every rule under an ancestor selector, with a `$prefix` of its own for a second map of the same block |
| `spread-map-into-utilities` | `($map, $class, $attribute, $deep: true, $bps: (xxs: 0), $prefix: '', $zero-specificity: false, $cqs: ())` | map → utility classes, optional responsive (`$bps`) and container (`$cqs`) variants |
| `spread-map-into-props` | `($map, $prefix, $deep: true)` | map → `--{prefix}-{key}` custom properties |
| `media-breakpoint-up` / `bp-up` | `($name, $bps: $breakpoints)` | `@media (min-width: …)` |
| `media-breakpoint-down` / `bp-down` | `($name, $bps)` | `@media (max-width: …)` |
| `media-breakpoint-between` / `bp-between` | `($lower, $upper, $bps)` | |
| `media-breakpoint-only` / `bp-only` | `($name, $bps)` | |
| `container-breakpoint-up` / `cq-up` | `($name, $cqs: $container-breakpoints)` | `@container (min-width: …)`; an unknown step or a step of 0 is a compile error |
| `wrap-with-where` | `($selector, $enabled: true)` | `:where()` wrapper |
| `layer` | `($name, $enabled, $prefix)` | emit inside a cascade layer when enabled |
| `spread-map-into-control-states` | `($map, $block, $control: 'input', $states: ('disabled', 'readonly'), $except-modifiers: (), $zero-specificity: true, $element-controls: ())` | for a wrapper field component: re-applies its `state` rules on the control's attribute through `:has()`, so `<input disabled>` styles the whole block; an element of a state reads the control relative to itself, derived from a `$control` that starts with it (`> :where(&__wrapper) > input`) or given in `$element-controls` |
| `parent-has-child` | `($selectors)` function | `.row > .x#{parent-has-child('.before')}` matches what `.row:has(> .before) > .x` matches, with the `:has()` on the subject; compound selectors only, without `:has()` |
| `spread-theme-component` | `($base-map, $theme-map, $component-name, $bps, $use-custom-props, $zero-specificity)` | dark (or any) theme variant of a component |
| `relative-color-value`, `color-mix-lighten-map`, `color-mix-darken-map`, `color-mix-alpha-map` | functions | shade generation used by the palette |

```scss
@use '@volverjs/style/scss/context' as ctx;

.sidebar {
  display: none;
  @include ctx.bp-up(md) { display: block; }
}
```

## Custom media

`scss/props/media` defines `@custom-media` queries for preferences and pointers
(`--motion-ok`, `--motion-not-ok`, `--os-dark`, `--os-light`, `--high-contrast`,
`--touch`, `--stylus`, `--pointer`, `--mouse`, `--portrait`, `--landscape` …) and three
ranges per breakpoint (`--md-only`, `--md-n-above`, `--md-n-below`). `@custom-media` is
a draft that has to be resolved at build time, so the module is opt-in and `scss` does
not emit it. Use it only where the project resolves the queries (postcss-custom-media,
or Vite with `css.transformer: 'lightningcss'` and
`css.lightningcss.drafts.customMedia: true`), and `@use` it, after the context, in every
stylesheet that writes a query: both resolvers read the definitions of the file they
transform. Without the import, postcss-custom-media leaves the query as it is and it
matches nothing, while Lightning CSS stops the build with `Custom media query
--motion-ok is not defined`. A Vue `<style>` block is a compilation of its own, so its
ranges follow the default `$breakpoints` unless it configures the context too. The CSS
export `@volverjs/style/props/media` is empty.

The breakpoint ranges cover the same widths as `bp-only`, `bp-up` and `bp-down`:
`--md-only` is `992px <= width < 1024px`, `--md-n-above` is `width >= 992px`,
`--md-n-below` is `width < 1024px`, and the last breakpoint has no upper bound. Without
a resolver in the project, use the `bp-*` mixins, which emit plain media queries.

## Cascade layers

With `$use-css-layers: true` the output opens with

```css
@layer volver.reset, volver.preflight, volver.props, volver.components, volver.themes, volver.utilities;
```

so utilities beat components and themes beat base styles regardless of source order.
Your own unlayered CSS beats all of them. `$layer-order` and `$layer-prefix` change the
list and the prefix.

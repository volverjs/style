# Components

Verified against `src/settings/components/_vv-*.scss`, `dist/components/*.css` and the
canonical examples in `docs/contents/components/`. Every class named here exists;
markup shown is the documented structure.

## Rules that apply to every component

**Naming.** Block `.vv-{name}`, element `.vv-{name}__{element}`, modifier
`.vv-{name}--{modifier}`. The `vv` prefix follows `$components-prefix`.

**Semantic children replace element classes.** Many elements carry an alias, so the
library styles the natural HTML child and the BEM class is optional. Marked with † in
the tables below. Examples: `.vv-input-text > label` (no `__label` needed),
`.vv-button > svg`, `.vv-card > header`, `.vv-dialog > article`. Elements without an
alias (`__wrapper`, `__content`, `__close`, `__hint` on `<small>`... see tables) need
the class. Using the alias form keeps markup lean; using the class is never wrong.

**States have three equivalent hooks.** For each state the library emits the BEM class
(`.vv-button--disabled`), a bare class (`.vv-button.disabled`) and the natural selector
(`[disabled]`, `:hover`, `[open]`, `[aria-pressed="true"]`...). Use the natural one in
real markup; the classes exist to freeze a look for docs and tests.

| state | natural selector |
|---|---|
| disabled | `[disabled]` or `[aria-disabled="true"]` |
| readonly | `[readonly]` |
| checked / indeterminate | `:checked` / `:indeterminate` |
| open / close | `[open]` / `:not([open])` |
| pressed | `[aria-pressed="true"]` |
| selected | `[aria-selected="true"]` |
| dirty | `:not(:has(*:placeholder-shown))`; `vv-input-text` and `vv-textarea` read their own control only |
| popover | `[popover]` |
| hover, active, focus-visible, focus-within, target, empty | the pseudo-class itself |
| current (nav, tab) | **class only**: `class="vv-nav__item-label current"` |

**Form components share one pattern.** `vv-input-text`, `vv-textarea`, `vv-select`,
`vv-input-file`, `vv-input-range`: a block `<div>` containing, in order, a direct-child
`<label>`, a `__wrapper` holding the control, and a direct-child `<small class="…__hint">`.
On these components:

- `valid`, `invalid`, `loading`, `floating`, `icon-before`, `icon-after` are **modifier
  classes** on the block. `aria-invalid` is good a11y but styles nothing.
- `disabled` propagates from the attribute on the control, through a `:has()` rule naming
  that component's own control, so no class is needed (`vv-input-text--disabled` also
  works). The control is a child of the `__wrapper` that is a child of the block, or of the
  `__inner` in that wrapper (`vv-input-range`: of the wrapper only): an `input` for
  `vv-input-text`, `vv-input-file` and `vv-input-range`, a `textarea` for `vv-textarea`, a
  `select` for `vv-select`. A disabled control in `__input-before` or `__input-after`, a
  field of the same type included, does not dim the field.
- `readonly` propagates the same way, but only where HTML has the attribute, which is a
  text-type input and a textarea: `vv-input-text` and `vv-textarea`.

  Everywhere else the attribute does not exist, so the read-only look is a modifier and the
  recipe is the same for all of them: disable the control, add `tabindex="-1"` and
  `--readonly`, which undoes the disabled dimming. It applies to `vv-select`,
  `vv-input-range`, `vv-checkbox`, `vv-radio` and `vv-input-file`, whose readonly state
  hides the drop area and freezes the wrapper background. `vv-input-file` does carry a
  `:has(input[readonly])` hook, but `readonly` is not valid on a file input, so reach it
  through the modifier rather than writing the attribute.

  A disabled control contributes nothing to form submission, so pair it with a hidden input
  carrying the same name when the value has to reach the server.
- Their look comes from the shared `--input-*` tokens (`--input-background-color`,
  `--input-color`, `--input-min-height`, `--input-label-*`, `--input-hint-*`,
  `--input-valid-color`, `--input-invalid-color`); override those to restyle every field
  at once.

## vv-button

Only `a[href]`, `button`, `input[type=button|submit|reset]` receive the block styles; a
`<div class="vv-button">` or an `<a>` without `href` stays unstyled. Icons are direct
children (`svg` or `[data-icon]`), no class needed. Default look is the brand accent.

```html
<button type="button" class="vv-button">Save</button>
<button type="button" class="vv-button vv-button--primary">Primary</button>
<button type="button" class="vv-button vv-button--secondary">Secondary</button>
<button type="button" class="vv-button vv-button--danger">Delete</button>
<button type="button" class="vv-button vv-button--ghost">Ghost</button>
<a href="/docs" class="vv-button vv-button--link">Link</a>

<!-- icon + label; __label only when the text must truncate -->
<button type="button" class="vv-button">
  <svg>…</svg>
  <span class="vv-button__label">Long label that may truncate</span>
</button>

<!-- icon only, round -->
<button type="button" class="vv-button vv-button--icon-only vv-button--rounded" aria-label="Edit">
  <svg>…</svg>
</button>

<button type="button" class="vv-button" disabled>Disabled</button>
<button type="button" class="vv-button vv-button--action" aria-pressed="true">Toggled</button>
```

| elements | modifiers | states |
|---|---|---|
| icon† `> svg, [data-icon]`, label | `primary` `secondary` `danger` `ghost` `link` `static-light` `static-dark` `action` `action-quiet` `icon-only` `rounded` `block` `reverse` `column` `full-bleed` | focus-visible, hover, active, pressed, disabled |

There is no `accent` (it is the default), no `loading`, no `sm`/`lg` size modifier.

## vv-button-group

```html
<div class="vv-button-group" role="group">
  <button type="button" class="vv-button vv-button--secondary">Cancel</button>
  <button type="button" class="vv-button">Confirm</button>
</div>
```

Modifiers: `block` `vertical` `compact`.

## vv-input-text

```html
<div class="vv-input-text">
  <label for="name">Name</label>
  <div class="vv-input-text__wrapper">
    <input id="name" type="text" name="name" placeholder="Jane Doe" aria-describedby="name-hint" />
  </div>
  <small id="name-hint" class="vv-input-text__hint">Shown on your profile</small>
</div>

<!-- icon: unclassed direct child of the wrapper, before or after the input -->
<div class="vv-input-text vv-input-text--icon-before">
  <label for="search">Search</label>
  <div class="vv-input-text__wrapper">
    <svg>…</svg>
    <input id="search" type="search" name="search" placeholder="Search" />
  </div>
</div>

<!-- floating label: label stays outside the wrapper, the input needs a placeholder -->
<div class="vv-input-text vv-input-text--floating">
  <label for="email">Email</label>
  <div class="vv-input-text__wrapper">
    <input id="email" type="email" name="email" placeholder="you@example.com" />
  </div>
</div>

<div class="vv-input-text vv-input-text--invalid">
  <label for="pwd">Password</label>
  <div class="vv-input-text__wrapper">
    <input id="pwd" type="password" name="pwd" aria-invalid="true" aria-describedby="pwd-hint" />
  </div>
  <small id="pwd-hint" class="vv-input-text__hint">At least 8 characters</small>
</div>

<!-- disabled: the attribute is enough -->
<div class="vv-input-text">
  <label for="ro">Code</label>
  <div class="vv-input-text__wrapper"><input id="ro" type="text" value="ABC-123" disabled /></div>
</div>
```

| elements | modifiers | states |
|---|---|---|
| label† `> label`, wrapper, inner, input† `input` child of the wrapper or of `__inner`, input-before, input-after, number† `input[type=number]` (same), icon†, icon-after†, actions-group, action, action-chevron, action-chevron-up, hint† `> small`, limit, unit | `icon-before` `icon-after` `valid` `invalid` `loading` `floating` `auto-width` | disabled, readonly, dirty; wrapper: hover, focus-within |

`__unit`, `__limit`, `__actions-group`/`__action` (number stepper, clear button) live
inside the wrapper next to the input. `__inner` is only relevant with `--auto-width`.

`__input-before` and `__input-after` are direct children of the wrapper, before and after
the input, and take any content, badges included. A wrapper that has one of them gives the
input `min(10rem, 50%)` before that content: `__input-after` wraps its content inside
itself, and `__input-before` moves to a line of its own above the input when it does not
fit beside it. The input gets less only when what follows it (unit, actions, counter,
`__input-after` at its narrowest) does not fit beside that width, in a narrow field: then
it shrinks, or with an `__input-before` takes a line of its own between that content and
what follows it. The same holds for `vv-select`, `vv-input-file`, `vv-input-range` and the
`__before`/`__after` of `vv-field`. In `vv-input-text` and `vv-select` a `--floating`
label stays floated while there is an `__input-before`. An icon that is a direct child of the
wrapper joins that row through its class, `__icon` or `__icon-after`, as `@volverjs/ui-vue`
renders it: a bare `svg` or `[data-icon]` there keeps the absolute position of the icon.

## vv-textarea

Same structure as vv-input-text with a `<textarea>` in the wrapper.

| elements | modifiers | states |
|---|---|---|
| label†, wrapper, inner, input† `textarea` child of the wrapper or of `__inner`, input-before, input-after, icon†, icon-after†, actions-group, hint†, limit | `icon-before` `icon-after` `resizable` `valid` `invalid` `loading` `floating` | disabled, readonly, dirty |

## vv-select

```html
<div class="vv-select">
  <label for="country">Country</label>
  <div class="vv-select__wrapper">
    <select id="country" name="country">
      <option value="">Choose…</option>
      <option value="it">Italy</option>
    </select>
  </div>
  <small class="vv-select__hint">Used for shipping</small>
</div>
```

| elements | modifiers | states |
|---|---|---|
| label†, wrapper, inner, value, value-media, value-title, value-description, badge-media, input† `select` child of the wrapper or of `__inner`, input-before, input-after, option†, icon†, icon-after†, action, hint† | `readonly` `dirty` `multiple` `quiet` (with `multiple`) `icon-before` `icon-after` `valid` `invalid` `loading` `floating` | disabled; wrapper: hover, focus-within, open |

`vv-select--multiple vv-select--quiet` draws a checked option with a step of surface and
weight instead of the brand surface, on a select set on `--color-surface`; a native option
gets no check. The closed field of a combobox repeats a chosen record on one line: inside
`__value`, a `__value-media` holding a `vv-avatar--sm`, a `__value-title` and a
`__value-description`, which gives way before the title loses a letter; a badge puts its
tile in a `__badge-media` before the label.

## vv-checkbox and vv-radio

The block is the `<label>` wrapping the control.

```html
<label class="vv-checkbox">
  <input type="checkbox" name="terms" />
  I accept the terms
  <small>Required</small>
</label>

<label class="vv-checkbox vv-checkbox--switch">
  <input type="checkbox" name="notify" checked />
  Notifications
</label>

<label class="vv-radio">
  <input type="radio" name="plan" value="pro" />
  Pro
</label>
```

| component | elements | modifiers | states |
|---|---|---|---|
| vv-checkbox | input† `> input[type=checkbox]`, label† `> span:not([class])`, hint† `> small` | `readonly` `switch` `segment` `card` `valid` `invalid` | disabled; input: checked, indeterminate, focus-visible; segment and card: checked-within |
| vv-radio | input† `> input[type=radio]`, label† `> span:not([class])`, hint† | `readonly` `segment` `card` `valid` `invalid` | disabled; input: checked, focus-visible; segment and card: checked-within |

The switch modifier is `switch`, not `toggle`. `segment` is one option of a segmented
control (the group takes `--segmented`): the native input is not painted, the tile is the
control, and the keyboard focus draws an outline on the tile through `focus-visible-within`.
`card` draws the option as a bordered tile with the control at the start (the group takes
`--cards`). Both work on a checkbox too, for a choice where more than one option can be on.

```html
<fieldset class="vv-radio-group vv-radio-group--segmented">
  <legend>View</legend>
  <div class="vv-radio-group__wrapper">
    <label class="vv-radio vv-radio--segment"><input type="radio" name="v" checked /><span>Day</span></label>
    <label class="vv-radio vv-radio--segment"><input type="radio" name="v" /><span>Week</span></label>
  </div>
</fieldset>

<label class="vv-radio vv-radio--card">
  <input type="radio" name="plan" value="team" />
  <span><strong class="block">Team</strong> Unlimited agents.</span>
</label>
```

## vv-checkbox-group and vv-radio-group

Identical maps. The block is a `<fieldset>`; vertical is the default (there is no
`--vertical`).

```html
<fieldset class="vv-checkbox-group vv-checkbox-group--horizontal">
  <legend>Channels</legend>
  <div class="vv-checkbox-group__wrapper">
    <label class="vv-checkbox"><input type="checkbox" name="ch" value="email" /> Email</label>
    <label class="vv-checkbox"><input type="checkbox" name="ch" value="sms" /> SMS</label>
  </div>
  <small>Pick at least one</small>
</fieldset>
```

| elements | modifiers |
|---|---|
| legend† `> legend`, wrapper, hint† `> small` | `horizontal` `segmented` `cards` `valid` `invalid` |

## vv-field

The shell of a field around a control the library does not draw (a code editor, a
contenteditable, a button that opens a picker, a switch). Label, box, hint, `valid`,
`invalid`, `loading` and the disabled and readonly states are those of `vv-input-text`.

```html
<div class="vv-field">
  <label id="prompt-label">System prompt</label>
  <div class="vv-field__wrapper">
    <span class="vv-field__before"><svg>…</svg></span>
    <div class="vv-field__control" contenteditable="true" role="textbox" aria-labelledby="prompt-label"></div>
    <span class="vv-field__after">tokens</span>
    <div class="vv-field__toolbar"><button type="button" class="vv-button vv-button--action-quiet">…</button></div>
  </div>
  <small class="vv-field__hint">Markdown is allowed.</small>
</div>
```

| elements | modifiers | states |
|---|---|---|
| label† `> label`, wrapper, control, before, after, toolbar (a row under the control), hint† `> small` | `valid` `invalid` `loading` | disabled and readonly through `:has(.vv-field__control[disabled])` / `[readonly]`, or on the block |

A switch framed like a field is `<label class="vv-checkbox vv-checkbox--switch vv-field__control">`
inside the wrapper.

## vv-input-range

CSS cannot read the value of a range input, so the filled part of the track comes from
`--input-range-progress` set inline on the block as `(value - min) / (max - min)` in
percent. Without it the track renders empty.

```html
<div class="vv-input-range" style="--input-range-progress: 45%">
  <label for="temp">Temperature</label>
  <div class="vv-input-range__wrapper">
    <input id="temp" type="range" name="temp" min="0" max="40" value="18"
           aria-describedby="temp-hint" />
    <div class="vv-input-range__value">18 <span class="vv-input-range__unit">°C</span></div>
  </div>
  <small id="temp-hint" class="vv-input-range__hint">Drag to set the target</small>
</div>

<!-- HTML has no readonly range: disable the input, drop it out of the tab order and
     add the modifier, which undoes the disabled dimming. The hidden input carries the
     value to the server, which a disabled control never does. -->
<div class="vv-input-range vv-input-range--readonly" style="--input-range-progress: 45%">
  <div class="vv-input-range__wrapper">
    <input type="range" min="0" max="40" value="18" disabled tabindex="-1" />
  </div>
  <input type="hidden" name="temp" value="18" />
</div>
```

| elements | modifiers | states |
|---|---|---|
| label†, wrapper, input-before, input† `input[type=range]` child of the wrapper, input-after, value, unit, hint† | `valid` `invalid` `readonly` | disabled (attribute on the slider, a child of the wrapper of the block, read through `:has()`) |

Tokens: `--input-range-accent-color`, `--input-range-track-color`,
`--input-range-track-height`, `--input-range-thumb-size`, `--input-range-thumb-shadow`.

## vv-input-file

Same label/wrapper/hint skeleton as vv-input-text with `<input type="file">`. Extra
elements build the drop zone and the file list; read
`docs/contents/components/input-file/` or the settings map before using them.

| elements | modifiers | states |
|---|---|---|
| label†, wrapper, inner, input† `input[type=file]` child of the wrapper or of `__inner`, input-before, input-after, icon†, icon-after†, hint†, drop-area, drop-area-action, preview, progress, list, item, item-name, item-info, item-link, item-icon, item-action, item-remove | `icon-before` `icon-after` `with-progress` `valid` `invalid` `loading` `hidden` `dragging` `square` `circle` | disabled, readonly |

## vv-card

`__picture` goes on the `<img>`, not on a wrapper. `<header>` and `<footer>` direct
children are styled without a class.

```html
<article class="vv-card">
  <header>Title</header>
  <picture><img class="vv-card__picture aspect-photo" src="…" alt="…" /></picture>
  <div class="vv-card__content">Body copy</div>
  <footer class="flex items-center gap-sm">
    <button type="button" class="vv-button vv-button--secondary">Action</button>
  </footer>
</article>

<article class="vv-card vv-card--glass">…</article>
```

| elements | modifiers |
|---|---|
| header† `> header`, picture† `> picture > img`, content, footer† `> footer` | `glass` |

## vv-alert

Icon and title live inside `__header`; the close button is an empty `<button>` whose
glyph is a background image. There is no `__description` or `__action`.

```html
<div class="vv-alert vv-alert--danger vv-alert--dismissable" role="alert">
  <div class="vv-alert__header">
    <svg>…</svg>
    <strong class="vv-alert__title">Operation failed</strong>
    <button type="button" class="vv-alert__close" aria-label="Close"></button>
  </div>
  <div class="vv-alert__content">The server rejected the request.</div>
  <div class="vv-alert__footer">
    <div class="vv-button-group" role="group">
      <button type="button" class="vv-button vv-button--secondary">Retry</button>
    </div>
  </div>
</div>
```

Use `role="alertdialog"` with `aria-labelledby`/`aria-describedby` when the alert has
controls.

| elements | modifiers |
|---|---|
| header, title, content, footer, close, icon, close-mask | `success` `danger` `warning` `info` `accent` `brand` `dismissable` `nowrap` `notification` `callout` `auto-close`; transitions `fade` `fade-inline-end` `fade-inline-start` `fade-block-top` `fade-block-bottom` |

### vv-alert-group

Positioned stacks of notifications. The alerts sit in an inner `<div role="group">`.

```html
<div class="vv-alert-group vv-alert-group--fixed vv-alert-group--top-end">
  <div role="group">
    <div class="vv-alert vv-alert--notification vv-alert--success">…</div>
  </div>
</div>
```

Modifiers: `fixed` `absolute` `reverse` `stack` `full-bleed`, position `top-start`
`top-middle` `top-end` `center-start` `center-middle` `center-end` `bottom-start`
`bottom-middle` `bottom-end`.

## vv-dialog

The `<dialog>` block is the backdrop; the panel is the mandatory `<article>` child
(`__wrapper`). The header holds the title text directly (no `__title`). Opened with
`showModal()` it fades in and closes at once; the `fade-*`, `scale`, `zoom` and `slide-*`
modifiers are the classes of a Vue `<Transition>`.

```html
<dialog class="vv-dialog vv-dialog--small" id="confirm">
  <article class="vv-dialog__wrapper">
    <header class="vv-dialog__header">
      Delete item?
      <button type="button" class="vv-dialog__close" aria-label="Close"></button>
    </header>
    <div class="vv-dialog__content"><p>This cannot be undone.</p></div>
    <footer class="vv-dialog__footer">
      <div class="vv-button-group" role="group">
        <button type="button" class="vv-button vv-button--secondary">Cancel</button>
        <button type="button" class="vv-button vv-button--danger">Delete</button>
      </div>
    </footer>
  </article>
</dialog>
```

| elements | modifiers | states |
|---|---|---|
| wrapper† `> article`, header† `> article > header`, close, content, footer† `> article > footer` | `small` `fullscreen` `drawer` (inline end) `drawer-start` `drawer-top` `drawer-bottom` (the bottom sheet of a phone); transitions `fade-block` `fade-inline` `scale` `zoom` (a panel that covers most of the window, or `fullscreen`) `slide-inline-end` `slide-inline-start` `slide-block-start` `slide-block-end` (pair each drawer with the slide from its side) | open `[open]`, close `:not([open])` |

## vv-dropdown family

`vv-dropdown` is a popover container (`[popover]`) positioned by script in
`@volverjs/ui-vue`. Its list is a `div[role=menu]` or `div[role=listbox]` (a `<ul>` needs
the `__list` class). Items are `vv-dropdown-action` (buttons) or `vv-dropdown-option`
(selectable, `aria-selected`), grouped by `vv-dropdown-optgroup`.

```html
<div class="vv-dropdown vv-dropdown--rounded" popover id="menu">
  <div role="menu">
    <button type="button" class="vv-dropdown-action">Rename</button>
    <button type="button" class="vv-dropdown-action" disabled>Archive</button>
  </div>
</div>
```

| component | elements | modifiers | states |
|---|---|---|---|
| vv-dropdown | list†, item†, item-first†, item-last†, item-not-last†, search, arrow | `rounded` `block` `bottom` `top` `full-bleed` `dialog` `mobile` `quiet` | popover |
| vv-dropdown-action | | | disabled, hover, focus-visible, pressed |
| vv-dropdown-option | hint, label, media, content, title, description | `unselectable` `inert` | disabled, focus-visible, selected |
| vv-dropdown-optgroup | | | |

An option that stands for a record takes the anatomy of `vv-item`, one line each, and
centres its children when it has a `__media`. `vv-dropdown--quiet` draws the choice as
`vv-item` does: the chosen option on `--color-surface-1` in `--font-medium` with a check at
the end of the row (its `::after`, after the hint), the focus on the same surface with an
inset `--color-brand-graphic` ring on keyboard focus (`:focus-visible`, not the class), no
red for `--unselectable`, and the list on `--color-surface`.

```html
<div class="vv-dropdown vv-dropdown--quiet">
  <div role="listbox" aria-label="Assignee">
    <div class="vv-dropdown-option" role="option" aria-selected="true" tabindex="0">
      <span class="vv-dropdown-option__media">
        <span class="vv-avatar vv-avatar--surface" aria-hidden="true">GB</span>
      </span>
      <span class="vv-dropdown-option__content">
        <span class="vv-dropdown-option__title">Giulia Bianchi</span>
        <span class="vv-dropdown-option__description">giulia.bianchi@example.com</span>
      </span>
      <span class="vv-dropdown-option__hint"></span>
    </div>
  </div>
</div>
```

## vv-nav

```html
<nav class="vv-nav">
  <ul>
    <li><a href="/" class="current">Home</a></li>
    <li><a href="/docs">Docs</a></li>
    <li role="separator"></li>
    <li><button type="button">Sign out</button></li>
  </ul>
</nav>
```

| elements | modifiers | states |
|---|---|---|
| menu† `ul`, item† `li`, item-label† `li > :is(a, button)`, heading-label, separator† `li[role=separator]` | `sidebar` `aside` `tabs` `full` | item-label: hover, current (class only), disabled |

## vv-tab

Panels toggle on `:target` or the `target` class.

| elements | states |
|---|---|
| panel | panel: target |

## vv-accordion

The height of the content animates where the browser has `::details-content` and
`interpolate-size` (Chrome); elsewhere the accordion opens at once.

```html
<details class="vv-accordion vv-accordion--bordered">
  <summary>Shipping</summary>
  <div>Delivered in 3 to 5 days.</div>
</details>

<div class="vv-accordion-group vv-accordion-group--condensed">
  <details class="vv-accordion" name="faq">…</details>
  <details class="vv-accordion" name="faq">…</details>
</div>
```

| component | elements | modifiers | states |
|---|---|---|---|
| vv-accordion | summary† `> summary`, content† `> summary + *` | `marker-right` `bordered` `square` | open `[open]`, disabled |
| vv-accordion-group | not-last-child† | `condensed` | |

## vv-table

Plain semantic table, no cell classes needed.

```html
<table class="vv-table vv-table--bordered">
  <caption>Orders</caption>
  <thead><tr><th>Id</th><th>Total</th></tr></thead>
  <tbody><tr><td>1042</td><td>€ 120</td></tr></tbody>
</table>
```

Modifiers: `inline-spacing` `bordered`. Body rows take `selected` (`aria-selected="true"`) and
`current` (class on the `tr`: the row looked at in a master list, a bar along the start). A
sortable column carries `aria-sort="none|ascending|descending"` on the `th` and a
`<button type="button" class="vv-table__sort">` inside it; the chevron indicator is drawn
after the button.

## vv-pagination

```html
<nav class="vv-pagination" aria-label="Pages">
  <span class="vv-pagination__summary">21-40 of 240</span>
  <ul class="vv-pagination__list">
    <li><a class="vv-pagination__page" href="?p=1">1</a></li>
    <li><a class="vv-pagination__page" href="?p=2" aria-current="page">2</a></li>
    <li><span class="vv-pagination__ellipsis" aria-hidden="true">…</span></li>
  </ul>
</nav>
```

Elements: list† `> :is(ol, ul)` (give the list its class inside `.preflight`, where a bare list is dressed), page, ellipsis, summary. The current page is read from
`aria-current="page"` (state `current-page`); a page that cannot be reached is `disabled` or
`aria-disabled="true"`.

## vv-badge, vv-avatar, vv-avatar-group

```html
<span class="vv-badge vv-badge--success">Paid</span>
<span class="vv-badge vv-badge--outline vv-badge--sm">Draft</span>
<span class="vv-badge vv-badge--action">Tag <button type="button" aria-label="Remove"></button></span>

<img class="vv-avatar vv-avatar--rounded" src="…" alt="Jane" />
<div class="vv-avatar vv-avatar--lg vv-avatar--ring">
  <img src="…" alt="Jane" />
  <sup>3</sup>
</div>

<div class="vv-avatar-group vv-avatar-group--tight">
  <img class="vv-avatar vv-avatar--rounded" src="…" alt="" />
  <img class="vv-avatar vv-avatar--rounded" src="…" alt="" />
</div>
```

| component | elements | modifiers |
|---|---|---|
| vv-badge | button† `> button` | `action` `sm` `rounded` `white` `black` `danger` `success` `warning` `info` `accent` `gray` `outline` `ghost` (brand is the default) |
| vv-avatar | badge† `> sup`, badge-bottom† `> sub`, image† `> img` | `rounded` `square` `bordered` `sm` `md` `lg` `transparent` `surface` `danger` `success` `warning` `info` `accent` `gray` `ring` |
| vv-avatar-group | item† `> *`, item-not-first† | `tight` `relaxed` |

## vv-tooltip, vv-progress, vv-skeleton, vv-breadcrumb, vv-text

```html
<button type="button" class="vv-button">
  Save
  <span class="vv-tooltip vv-tooltip--top" role="tooltip" inert>Ctrl+S</span>
</button>

<progress class="vv-progress" value="40" max="100"></progress>
<progress class="vv-progress"></progress> <!-- indeterminate -->

<div class="vv-skeleton"><div class="vv-skeleton__item"></div></div>

<nav class="vv-breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/docs">Docs</a></li>
    <li>Buttons</li>
  </ol>
</nav>

<h1 class="vv-text vv-text--headline vv-text--size-1">Title</h1>
<p class="vv-text vv-text--copy">Body copy</p>
<a href="#" class="vv-text vv-text--link">Read more</a>
```

| component | elements | modifiers | states |
|---|---|---|---|
| vv-tooltip | | `visible` `top` `bottom` `left` (default inline-end) | |
| vv-progress | | | indeterminate |
| vv-skeleton | item | | |
| vv-breadcrumb | list† `> ol`, item† `li:has(a)`, item-active† `li:not(:has(a))`, link† `li > a` | `multiline` | link: hover, focus-within, active |
| vv-text | | `headline` `copy` `link` `quote` `size-1`..`size-6` | link: focus-visible, hover, active, disabled |

## vv-empty, vv-separator, vv-spinner

```html
<div class="vv-empty">
  <div class="vv-empty__media"><svg width="1em" height="1em">…</svg></div>
  <h3 class="vv-empty__title">No messages yet</h3>
  <p class="vv-empty__description">When someone writes to you, it shows up here.</p>
  <div class="vv-empty__actions"><button type="button" class="vv-button">New message</button></div>
</div>

<hr class="vv-separator" />
<div class="vv-separator"><span>or</span></div>
<div class="vv-separator vv-separator--vertical" role="separator" aria-orientation="vertical"></div>

<span class="vv-spinner" role="status" aria-label="Loading"></span>
<button type="button" class="vv-button" disabled><span class="vv-spinner" aria-hidden="true"></span> Saving</button>
```

| component | elements | modifiers | tokens |
|---|---|---|---|
| vv-empty | media, title, description, actions | `compact` (inside a list, a table or a card) `bordered` (dashed frame, drop zone) | |
| vv-separator | label† `> span` | `vertical` | the line takes the block's `border-color`: set it on the block, or `--vv-separator-border-color` when components use custom properties |
| vv-spinner | | | `--spinner-duration`, `--spinner-thickness`, read on the block |

The icon in `vv-empty__media` is sized by the font size, so give it `1em`. The spinner is
`1em` in `currentcolor`: size and colour it with text utilities (`text-24 text-brand-graphic`,
the graphic role, which keeps 3:1 with any brand). Under
`prefers-reduced-motion` it keeps turning, slower, instead of stopping.

## vv-item, vv-item-group

A row of a list, and the list. The row is not the button: its `__entry` is (a `<button>` or
an `<a>`), because the row can hold other controls beside it.

```html
<div class="vv-item-group vv-item-group--framed">
  <div class="vv-item-group__header"><nav class="vv-breadcrumb">…</nav></div>
  <ul class="vv-item-group__list">
    <li class="vv-item">
      <button type="button" class="vv-item__entry" aria-pressed="true">
        <span class="vv-item__media"><svg>…</svg></span>
        <span class="vv-item__title">Contracts</span>
        <svg class="vv-item__check">…</svg>
      </button>
      <button type="button" class="vv-item__open" aria-label="Open"><svg>…</svg></button>
    </li>
    <li class="vv-item vv-item--roomy vv-item--current">
      <a href="#" class="vv-item__entry" aria-current="true">
        <span class="vv-item__content">
          <span class="vv-item__title">Invoice reminder</span>
          <span class="vv-item__description">Sent to 42 customers.</span>
        </span>
      </a>
      <div class="vv-item__actions"><button type="button" class="vv-button vv-button--action-quiet vv-button--icon-only" aria-label="More">…</button></div>
    </li>
  </ul>
</div>
```

| component | elements | modifiers | states |
|---|---|---|---|
| vv-item | entry, media, content, title, description, note, check, chevron, actions, open | `roomy` `top` `plain` | hover; pressed-within (entry `[aria-pressed="true"]`: the chosen row of a picker); current (class only: the row looked at in a master list); entry: focus-visible, disabled |
| vv-item-group | header, list | `framed` `fill` `raised` | |

Selection is surface, weight and a check, never a colour. A title over a description is
semibold on every row, and there the surface and the bar carry the state alone. The group
sets `--item-divider`, `--item-hover`, `--item-chosen` and `--item-current`; rows read them
with a fallback, so a row works outside a group too. An empty list shows a
`vv-empty vv-empty--compact`; a row still loading is a `vv-item--plain` holding
`vv-skeleton__item` bars.

## vv-prose

Rich text that arrives as plain tags (rendered markdown, editor output). No class on the
children: headings, paragraphs, lists, links, `blockquote`, inline `code`, `pre`, `kbd`,
`table`, `hr`, `img`, `details`, and the inline tags whose meaning the reset removes (`em`,
`del`, `u`, `sub`, `sup`, `small`, `mark`, `abbr`).

```html
<div class="vv-prose">
  <h2>Getting started</h2>
  <p>Connect a <a href="#">knowledge base</a>.</p>
  <ul><li>Pick a folder</li></ul>
</div>
<div class="vv-prose vv-prose--compact text-14">…</div>
```

Sizes are in `em` (headings follow the text around them); the rhythm is a margin on every
child after the first, so the block has no outer margin. `compact` sets headings at text size
and halves the gaps. Inside `.preflight` the content of a prose block is left to it.

## Conversation: vv-message, vv-bubble, vv-bubble-group, vv-message-scroller, vv-attachment, vv-attachment-group, vv-marker, vv-questionnaire

```html
<div class="vv-message-scroller" role="log" aria-live="polite">
  <div class="vv-message">
    <span class="vv-avatar vv-avatar--rounded vv-message__avatar">AI</span>
    <div class="vv-message__content">
      <div class="vv-message__header"><strong>Assistant</strong><span class="vv-message__meta">10:42</span></div>
      <div class="vv-bubble-group">
        <div class="vv-bubble">Hi!</div>
        <div class="vv-bubble vv-bubble--reacted">How can I help? <span class="vv-bubble__reactions" role="img" aria-label="2 likes">👍 2</span></div>
      </div>
    </div>
  </div>
  <div class="vv-message vv-message--end">
    <div class="vv-message__content"><div class="vv-bubble vv-bubble--end">An invoice, please.</div></div>
  </div>
  <div class="vv-marker"><span class="vv-marker__content">Maria joined</span></div>
  <button type="button" class="vv-message-scroller__jump" aria-label="Latest message">…</button>
</div>
```

| component | elements | modifiers |
|---|---|---|
| vv-message | avatar, content, header, footer, meta (hover/focus only, always without hover) | `end` (the one reading) `wide` (content takes the row) |
| vv-bubble | reactions | `end` `plain` (no surface) `reacted` (room for reactions); colours from `--bubble-background`, `--bubble-color`, `--bubble-border-color` and the `--bubble-end-*` trio, read with a fallback, so one value on the conversation paints a side |
| vv-bubble-group | joined† `> :not(:first-child)` (load after `vv-bubble`) | `end` |
| vv-message-scroller | jump (sticky, hide with `hidden`) | `fade` |
| vv-attachment | media, picture† `img`, content, title, description, actions, remove | `image` `invalid` `loading` |
| vv-attachment-group | | |
| vv-marker | icon, content | `bordered` |
| vv-questionnaire | header, progress (`--questionnaire-progress` on the block), item, title (the `legend` of a choice), description, error, actions | |

A date between two days of messages is a `vv-separator` with a label; the choices of a
questionnaire are `vv-radio--card` / `vv-checkbox--card` or a text field.

## vv-kbd, vv-popover, vv-command, vv-input-otp, vv-sidebar, vv-calendar

```html
<span class="vv-kbd-group"><kbd class="vv-kbd">Ctrl</kbd>+<kbd class="vv-kbd">K</kbd></span>

<button type="button" popovertarget="share">Share</button>
<div id="share" class="vv-popover" popover><p class="vv-popover__title">Share</p>…<div class="vv-popover__footer">…</div></div>

<div class="vv-command">
  <div class="vv-command__search"><input class="vv-command__input" role="combobox" aria-expanded="true" /></div>
  <ul class="vv-command__list" role="listbox">
    <li class="vv-command__heading" role="presentation">Documents</li>
    <li class="vv-command__option" role="option" aria-selected="true">New <span class="vv-command__shortcut"><kbd class="vv-kbd">N</kbd></span></li>
  </ul>
</div>

<div class="vv-input-otp" role="group" aria-label="Code">
  <div class="vv-input-otp__group"><input class="vv-input-otp__slot" maxlength="1" /></div>
  <span class="vv-input-otp__separator" aria-hidden="true">–</span>
</div>

<aside class="vv-sidebar vv-sidebar--collapsed">
  <div class="vv-sidebar__header">… <span class="vv-sidebar__label">Product</span></div>
  <nav class="vv-sidebar__content">…</nav>
  <div class="vv-sidebar__footer">…</div>
</aside>

<div class="vv-calendar">
  <div class="vv-calendar__header"><button class="vv-calendar__nav">‹</button><span class="vv-calendar__title">September 2026</span><button class="vv-calendar__nav">›</button></div>
  <table class="vv-calendar__grid" role="grid">
    <thead><tr><th>Mo</th>…</tr></thead>
    <tbody><tr><td aria-selected="true"><button class="vv-calendar__day" aria-pressed="true">10</button></td>…</tr></tbody>
  </table>
</div>
```

| component | elements | modifiers / states |
|---|---|---|
| vv-kbd, vv-kbd-group | | sized in `em` |
| vv-popover | title, footer | `center`; on `[popover]`, placed by a script or anchor positioning, top left without one; fades in and out (`@starting-style`, `allow-discrete`; Safari 17 hides it at once) |
| vv-command | search (focus-within), input, list, heading, option, shortcut, empty | option: `aria-selected="true"`, disabled; groups are `role="group"` labelled by a heading |
| vv-input-otp | group, slot, separator | `invalid` |
| vv-sidebar | header, content, footer, label | `collapsed` (hides `label` from sight, not from AT, and centres the icons of header, content and footer on the rail: wrap every text of the nav in `label`); `--sidebar-width`, `--sidebar-collapsed-width` |
| vv-calendar | header, title, nav, grid† `table`, weekday† `th`, cell† `td`, day | day: `aria-pressed` (chosen, range ends), `aria-current="date"` (today), disabled, a focus ring that also holds for `tabindex="-1"` (roving); cell: `aria-selected` (range) |

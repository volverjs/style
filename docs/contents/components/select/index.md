---
title: Select
description: Select is used to select an item from a list of options.
uiVue: true
---

### States
A select shows its value in the placeholder color until an option is chosen: add `vv-select--dirty` then, so the value takes the text color. `disabled` on the `<select>` is enough for the disabled look. A select has no `readonly` attribute: disable it, take it out of the tab order with `tabindex="-1"` and add `vv-select--readonly`, which keeps it at full strength. A disabled select submits nothing, so add a hidden input when the value has to reach the server.

Use `vv-select--invalid` to show an invalid state and `vv-select--valid` to show a valid state. Use `vv-select--loading` to show a loading state.

<code-editor resource-folder="select" resource-name="states" class="mb-lg"></code-editor>

### Floating label
Use `vv-select--floating` modifier to show the label inside the select.

<code-editor resource-folder="select" resource-name="floating-label" class="mb-lg"></code-editor>

### Icons
Use `vv-select--icon-before` modifier to show an icon before the select and `vv-select--icon-after` to show an icon after the select.

<code-editor resource-folder="select" resource-name="icons" class="mb-lg"></code-editor>

### Multiple
Use `vv-select--multiple` modifier to make the select multiple. With `vv-select--quiet` too, a checked option takes a step of surface and a step of weight instead of the brand surface, as the options of `vv-dropdown--quiet`, and the select sits on the plain surface so that step shows. A native option cannot draw the check.

<code-editor resource-folder="select" resource-name="multiple" class="mb-lg"></code-editor>

<div class="vv-alert vv-alert--callout vv-alert--warning mb-lg">
    <div class="vv-alert__header">
      <div class="vv-alert__title">Warning</div>
    </div>
    <div class="vv-alert__content">
        Multiple select does not work properly in Safari yet.
    </div>
</div>

### Chosen value
A combobox draws its field with the elements of `vv-select` around a `__input` with the `combobox` role. When the chosen option stands for a record, its `__value` repeats the option on one line: a `__value-media` with a `vv-avatar--sm` tile, a `__value-title` and a `__value-description`, which shrinks to nothing before the title loses a letter. A value that holds a media or a title lays them out in a row, a plain value keeps its text. A chosen option shown as a badge puts its tile in a `__badge-media` before the label.

<code-editor resource-folder="select" resource-name="value" class="mb-lg"></code-editor>

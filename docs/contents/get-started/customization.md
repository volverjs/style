---
index: 1
label: Customization
title: Make your own Style
description: 'Volver Style is made to be highly configurable and customizable, with CSS custom properties or SCSS maps.'
stackblitzExample: https://stackblitz.com/edit/volverjs-customization?file=src%2Fstyle.scss
---

### Zero Specificity
By default all components and utilities are defined with `:where()` and have zero specificity.
The style of each class can be overwritten easily without `!important` or complex selector filters.


```css
@import '@volverjs/style';

/* (0,1,0) beats the (0,0,0) of the library, wherever it is loaded */
.vv-button {
  background: green;
  font-weight: 300;
}

.font-sans {
  font-family: "Open Sans", sans-serif;
}
```

### CSS Custom Properties
By default every component attribute is defined by a *CSS Custom Property* so it can be overwritten easily. 

```css
.vv-button--new-variant {
  --vv-button-background: green;
  --vv-button-font-weight: 300;
}
```

You can also overwrite utilities *CSS Custom Property* defined globally.

```css
:root, :host, .theme {
  --font-sans: "Open Sans", sans-serif;
  --color-brand: hsl(150deg 64% 40%);
}
```

The shades of a color (`--color-brand-lighten-1`, `--color-brand-darken-2`, ...) are computed from it with relative color syntax, so they follow. So do the text that goes on the color, `--color-brand-contrast`, and the shades written as text, `--color-brand-readable` and the like, while gray, word, surface, shadow and backdrop follow `--color-tint`, to set next to the brand. With `$use-color-mix: false` in the [configuration](/style/get-started/configuration) the shades are computed from `--color-brand-hue`, `--color-brand-saturation` and `--color-brand-lightness` instead, which are the tokens to set then.

A computed token takes its value where it is declared, on `:root`, `:host` and every `.theme` element, which is why the overrides go on the same selectors. Set on any other element, a color reaches what reads it directly, but the shades, the contrast and readable tokens and the `--vv-*` component properties keep the values computed for the root: a light brand set on a plain `<div>` would keep the white text computed for the brand of the page. To recolor a region, give it the `theme` class as well.

```html
<section class="theme" style="--color-brand: #f5c400">…</section>
```

### SCSS Variables
You can override _SCSS Variables_ defined globally importing `scss/context` with `@use`. 

```scss
@use '@volverjs/style/scss/context' with (
  // custom color brand 
  $color-brand: #45cb85,
  //custom font sans
  $font-family-sans: '"Open Sans", sans-serif',
);
@use '@volverjs/style/scss';

@import url('https://fonts.googleapis.com/css2?family=Open+Sans');
```

<div class="vv-alert 
            vv-alert--callout 
            vv-alert--info" 
     role="alert">
  <div class="vv-alert__content">Read more about <code>@use</code> and <code>with</code> in <a href="https://sass-lang.com/documentation/at-rules/use#configuration" target="_blank" rel="noopener noreferrer"><em>SCSS</em> documentation.</a></div>
</div>


### Components
All components are defined with [BEM](https://getbem.com/) methodology. The style is generated starting from a *SCSS Map* with some keywords.

```scss
$vv-button: (
  background: blue,
  element: (
    icon: (
      font-size: 1.2rem
    )
  ),
  modifier: (
    primary: (
      color: black
    )
  )
);

/* will generate */
.vv-button { 
  background: blue;
}
.vv-button__icon {
  font-size: 1.2rem;
}
.vv-button--primary {
  color: black; 
}
```

The output above and below is simplified: the generator wraps every selector in `:where()` and, with the default `$use-custom-props-for-components: true`, routes each value through a `--vv-button-*` custom property.

All the properties in the map root define the *block* class. 
`element` sub-map contains the elements specifications and `modifier` the component variants.

#### Alias
Each `element` can have an `_alias`, a selector with the same properties. 

```scss
$vv-button: (
  background: blue,
  element: (
    icon: (
      _alias: '> svg',
      font-size: 1.2rem
    )
  )
);

/* will generate */
.vv-button__icon, 
.vv-button > svg {
  font-size: 1.2rem;
}
```

The alias is a descendant of the block. In an alias `&` stands for the block, so an
alias can name the other elements of the component and reach a tag only where the
component puts it, not inside the content an application places in a slot.

```scss
$vv-input-text: (
  element: (
    input: (
      _alias: ':where(&__wrapper, &__inner) > input',
      color: black
    )
  )
);

/* will generate */
.vv-input-text__input,
.vv-input-text :where(.vv-input-text__wrapper, .vv-input-text__inner) > input {
  color: black;
}
```

#### State

States (`:hover`, `:active`, `:disabled`, etc.) can be defined with `state` keyword.

```scss
$vv-button: (
  state: (
    hover: (
      text-decoration: underline
    )
  )
);

/* will generate */
.vv-button--hover, 
.vv-button.hover, 
.vv-button:not([disabled]):hover { 
  text-decoration: underline;
}
```

The selector a state reads from the DOM comes from a table every map shares. `_states`, at
the root of a map, gives the states of its block a selector of their own, with `&` for the
block. It reaches a state of the block under any modifier, not the state of an element, and a
state with several selectors takes a list of them:

```scss
$vv-input-text: (
  _states: (
    dirty: ':not(:has(> &__wrapper > :placeholder-shown, > &__wrapper > &__inner > :placeholder-shown))'
  ),
  modifier: (
    floating: (
      state: (
        dirty: (
          color: black
        )
      )
    )
  )
);

/* will generate */
.vv-input-text--floating.vv-input-text--dirty,
.vv-input-text--floating.vv-input-text.dirty,
.vv-input-text--floating.vv-input-text:not(:has(> .vv-input-text__wrapper > :placeholder-shown, > .vv-input-text__wrapper > .vv-input-text__inner > :placeholder-shown)) {
  color: black;
}
```

An element of such a state would follow the `:has()` of the block, `.vv-input-text:not(:has(...)) .vv-input-text__label`, and a `:has()` before the element a rule styles costs every page that uses it in Chrome (see "`:has()` in your own styles" below). A state can take a map instead: the selector of the block under `'&'`, and one for each element of the state that reads the state on itself. An element without one keeps the selector of the block, and one with it cannot have states of its own under that state. Each element named there has to be an element of the map, or the compile stops with an error, and it takes its `_combinator` under the state as it does elsewhere.

```scss
$vv-input-text: (
  element: (
    label: (
      _combinator: '>'
    ),
    input: (
      _alias: ':where(&__wrapper) > input'
    )
  ),
  _states: (
    dirty: (
      '&': ':not(:has(> &__wrapper > :placeholder-shown))',
      label: ':not(:has(~ &__wrapper > :placeholder-shown))',
      input: ':not(:placeholder-shown)'
    )
  ),
  modifier: (
    floating: (
      state: (
        dirty: (
          element: (
            label: (
              color: black
            )
          )
        )
      )
    )
  )
);

/* will generate */
.vv-input-text--floating.vv-input-text--dirty > .vv-input-text__label,
.vv-input-text--floating.vv-input-text.dirty > .vv-input-text__label,
.vv-input-text--floating.vv-input-text > .vv-input-text__label:not(:has(~ .vv-input-text__wrapper > :placeholder-shown)) {
  color: black;
}
```

`state` and `modifier` can contain `element` keyword. 

```scss
$vv-button: (
  modifier: (
    danger: (
      element: (
        icon: (
          color: red
        )
      )
    )
  )
);

/* will generate */
.vv-button--danger .vv-button__icon {
  color: red;
}
```

`modifier` can contain `state` keyword. 

```scss
$vv-button: (
  modifier: (
    danger: (
      state: (
        hover: (
          background: red
        )
      )
    )
  )
);

/* will generate */
.vv-button--danger.vv-button--hover, 
.vv-button--danger.hover, 
.vv-button--danger:not([disabled]):hover { 
  background: red;
}
```

#### Pseudo
Pseudo elements (like `::before` and `::after`) can be defined with the `pseudo` keyword.

```scss
$vv-button: (
  pseudo: (
    before: (
      width: 1rem,
      height: 1rem,
      background: red
    )
  )
);

/* will generate */
.vv-button::before {
  content: '';
  width: 1rem;
  height: 1rem;
  background: red;
} 
```

Pseudo elements, by default, have an empty `content` attribute but can be customized.

#### Custom Properties
Inside the map can also be defined some *custom properties*. Attributes that use these props must be escaped with `[]`.

```scss
$vv-button: (
  --button-padding: 1rem,
  [padding]: var(--button-padding),
  modifier: (
    small: (
      --button-padding: .5rem
    )
  )
);

/* will generate */
.vv-button {
  --button-padding: 1rem;

  padding: var(--button-padding);
}
.vv-button--small {
  --button-padding: .5rem;
}
```

#### Maps Customization
Default maps can be easily overridden without useless code generation.

```scss
@use 'sass:map';

// import default settings, functions and mixins
@use '@volverjs/style/scss/context';

// override vv-button map
context.$vv-button: map.deep-merge(
  context.$vv-button,
  (
    // change button background
    background: blue,
  )
);

// import volverjs style
@use '@volverjs/style/scss';
```

Also the utilities classes can be modified with the same approach. 

```scss
@use 'sass:map';

// import default settings, functions and mixins
@use '@volverjs/style/scss/context';

// override aspect-ratio map
context.$aspect-ratio: map.deep-merge(
  context.$aspect-ratio,
  (
    // add cinemascope aspect ratio
    cinemascope: '2.35/1',
  )
);

// import volverjs style
@use '@volverjs/style/scss';
```

<div class="vv-alert 
            vv-alert--callout 
            vv-alert--info" 
     role="alert">
  <div class="vv-alert__content">Read more about <code>map.deep-merge</code> in <a href="https://sass-lang.com/documentation/modules/map#deep-merge" target="_blank" rel="noopener noreferrer"><em>SCSS</em> documentation.</a></div>
</div>

### `:has()` in your own styles

Chrome keeps one invalidation set for every `:has()` of a page, those of the library and those of the application. A `:has()` that is not the subject of its rule, like `.page:has(.sidebar--collapsed) .content`, puts its subject, `.content`, in that set, and at every change of the DOM below its anchor it restyles each element there that carries something in the set, whichever rule put it there. Safari and Firefox do not pay it.

The library writes each of its `:has()` on the subject of its rule and puts nothing in the set. Up to 0.1.39 its fields put their controls, labels and wrappers there, and such a rule on a container high in the page restyled every field and every checkbox of the page whenever anything below it changed: measured with the CPU slowed down 4 times, on a page of 56 fields and 100 checkboxes, 671 elements and about 77 ms for each change, against 11 elements and about 2 ms from 0.1.40. The set now holds what the rules of the application put in it, so each such rule adds to the cost of the others.

Put the `:has()` on the element it tests, and let the descendants read a custom property it sets. A `:has()` in the subject restyles its own element, and the value reaches the descendants through inheritance, only when it changes. A class set from a script works too.

```css
/* puts .content in the set the page shares */
.page:has(.sidebar--collapsed) .content {
  padding-inline: var(--spacing-md);
}

/* restyles .page at each change, its subtree only when the value changes */
.page:has(.sidebar--collapsed) {
  --page-content-padding: var(--spacing-md);
}

.content {
  padding-inline: var(--page-content-padding, var(--spacing-lg));
}
```

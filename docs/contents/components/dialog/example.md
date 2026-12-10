---
title: Example
wrapperClass: grid grid-cols-2 flex-1 sm:grid-cols-3 gap-md items-center 
---

<script>
    export default {
        data() {
            return {
                transition: 'fade-block',
                size: 'standard',
                open: false,
            }
        },
        computed: {
            transitionName: function() {
                return `vv-dialog--${this.transition}`
            }
        },
        methods: {
            toggleOpen() {
                this.open = !this.open;
            },
            toggleOpenAttribute() {
                if (this.open) {
                    this.$refs.dialog.showModal();
                } else {
                    this.$refs.dialog.close()
                }
            },
        }
    }
</script>

<template>
    <fieldset class="vv-radio-group">
        <legend>Transition</legend>
        <div class="vv-radio-group__wrapper">
            <label class="vv-radio" for="fade-block">
                <input 
                    v-model="transition"
                    id="fade-block" 
                    type="radio" 
                    name="transition" 
                    value="fade-block" />
                fade-block
            </label>
            <label class="vv-radio" for="fade-inline">
                <input 
                    v-model="transition"
                    id="fade-inline" 
                    type="radio" 
                    name="transition" 
                    value="fade-inline" 
                        />
                fade-inline
            </label>
            <label class="vv-radio" for="scale">
                <input 
                    v-model="transition"
                    id="scale" 
                    type="radio" 
                    name="transition" 
                    value="scale" />
                scale
            </label>
            <label class="vv-radio" for="zoom">
                <input
                    v-model="transition"
                    id="zoom"
                    type="radio"
                    name="transition"
                    value="zoom" />
                zoom
            </label>
            <label class="vv-radio" for="slide-inline-end">
                <input
                    v-model="transition"
                    id="slide-inline-end"
                    type="radio"
                    name="transition"
                    value="slide-inline-end" />
                slide-inline-end
            </label>
            <label class="vv-radio" for="slide-inline-start">
                <input
                    v-model="transition"
                    id="slide-inline-start"
                    type="radio"
                    name="transition"
                    value="slide-inline-start" />
                slide-inline-start
            </label>
            <label class="vv-radio" for="slide-block-start">
                <input
                    v-model="transition"
                    id="slide-block-start"
                    type="radio"
                    name="transition"
                    value="slide-block-start" />
                slide-block-start
            </label>
            <label class="vv-radio" for="slide-block-end">
                <input
                    v-model="transition"
                    id="slide-block-end"
                    type="radio"
                    name="transition"
                    value="slide-block-end" />
                slide-block-end
            </label>
        </div>
    </fieldset>
    <fieldset class="vv-radio-group">
        <legend>Size</legend>
        <div class="vv-radio-group__wrapper">
            <label class="vv-radio" for="standard">
                <input 
                    v-model="size"
                    id="standard" 
                    type="radio" 
                    name="size" 
                    value="standard" />
                standard
            </label>
            <label class="vv-radio" for="small">
                <input 
                    v-model="size"
                    id="small" 
                    type="radio" 
                    name="size" 
                    value="small" 
                        />
                small
            </label>
            <label class="vv-radio" for="fullscreen">
                <input 
                    v-model="size"
                    id="fullscreen" 
                    type="radio" 
                    name="size" 
                    value="fullscreen" />
                fullscreen
            </label>
            <label class="vv-radio" for="drawer">
                <input
                    v-model="size"
                    id="drawer"
                    type="radio"
                    name="size"
                    value="drawer" />
                drawer
            </label>
            <label class="vv-radio" for="drawer-start">
                <input
                    v-model="size"
                    id="drawer-start"
                    type="radio"
                    name="size"
                    value="drawer-start" />
                drawer-start
            </label>
            <label class="vv-radio" for="drawer-top">
                <input
                    v-model="size"
                    id="drawer-top"
                    type="radio"
                    name="size"
                    value="drawer-top" />
                drawer-top
            </label>
            <label class="vv-radio" for="drawer-bottom">
                <input
                    v-model="size"
                    id="drawer-bottom"
                    type="radio"
                    name="size"
                    value="drawer-bottom" />
                drawer-bottom
            </label>
        </div>
    </fieldset>
    <button type="button" class="vv-button mr-auto" @click.stop="toggleOpen">
        Open Dialog
    </button>
    <Transition :name="transitionName" @after-leave="toggleOpenAttribute" @before-enter="toggleOpenAttribute">
        <dialog v-show="open" id="dialog" ref="dialog" class="vv-dialog" :class="size !== 'standard' && `vv-dialog--${size}`" aria-labelledby="dialog-title">
            <article class="vv-dialog__wrapper">
                <header class="vv-dialog__header">
                    <span id="dialog-title">Dialog title</span>
                    <button class="vv-dialog__close" type="button" aria-label="Close" @click.stop="toggleOpen"></button>
                </header>
                <div class="vv-dialog__content">
                    <p>
                        Nunc nec ligula a tortor sollicitudin dictum in vel enim.
                        Quisque facilisis turpis vel eros dictum aliquam et nec
                        turpis. Sed eleifend a dui nec ullamcorper. Praesent
                        vehicula lacus ac justo accumsan ullamcorper.
                    </p>
                </div>
                <footer class="vv-dialog__footer">
                    <div class="vv-button-group" role="group">
                        <button type="button" class="vv-button vv-button--secondary" @click.stop="toggleOpen">
                            Cancel
                        </button>
                        <button type="button" class="vv-button" @click.stop="toggleOpen">
                            Confirm
                        </button>
                    </div>
                </footer>
            </article>
        </dialog>
    </Transition>
</template>
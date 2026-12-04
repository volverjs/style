---
title: Multiple
wrapperClass: flex-1
---

<div class="grid md:grid-cols-2 gap-lg">
    <div class="vv-select vv-select--multiple">
        <label for="select-multiple">Multiple</label>
        <div class="vv-select__wrapper">
            <select name="select" id="select-multiple" aria-describedby="select-multiple-hint" multiple>
                <option value="1">Option 1</option>
                <option value="2" selected>Option 2</option>
                <option value="3">Option 3</option>
            </select>
        </div>
        <small id="select-multiple-hint" class="vv-select__hint">
            Please fill the input above.
        </small>
    </div>
    <div class="vv-select vv-select--multiple vv-select--quiet">
        <label for="select-multiple-quiet">Multiple quiet</label>
        <div class="vv-select__wrapper">
            <select name="select-quiet" id="select-multiple-quiet" aria-describedby="select-multiple-quiet-hint" multiple>
                <option value="1">Option 1</option>
                <option value="2" selected>Option 2</option>
                <option value="3">Option 3</option>
            </select>
        </div>
        <small id="select-multiple-quiet-hint" class="vv-select__hint">
            Please fill the input above.
        </small>
    </div>
</div>

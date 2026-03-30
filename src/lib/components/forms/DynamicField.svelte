<script lang="ts">
  /**
   * DynamicField — Renders a single form field based on its type definition.
   * Used by DynamicForm to render each field in a form schema.
   */

  interface FieldOption {
    value: string;
    label: string;
  }

  interface FieldValidation {
    min?: number;
    max?: number;
    min_length?: number;
    max_length?: number;
    pattern?: string;
    custom_message?: string;
  }

  interface Props {
    id: string;
    type: string;
    label: string;
    value: unknown;
    required?: boolean;
    placeholder?: string;
    help?: string;
    options?: FieldOption[];
    validation?: FieldValidation;
    width?: string;
    disabled?: boolean;
    error?: string | null;
    onchange: (id: string, value: unknown) => void;
  }

  let {
    id,
    type,
    label,
    value = $bindable(),
    required = false,
    placeholder = '',
    help = '',
    options = [],
    validation,
    width = 'full',
    disabled = false,
    error = null,
    onchange,
  }: Props = $props();

  function handleInput(e: Event) {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    let newValue: unknown = target.value;

    if (type === 'number' || type === 'decimal' || type === 'currency') {
      newValue = target.value === '' ? null : Number(target.value);
    } else if (type === 'checkbox') {
      newValue = (target as HTMLInputElement).checked;
    }

    onchange(id, newValue);
  }

  function handleRadio(optionValue: string) {
    onchange(id, optionValue);
  }

  function handleCheckboxGroup(optionValue: string, checked: boolean) {
    const current = Array.isArray(value) ? [...value] : [];
    if (checked) {
      current.push(optionValue);
    } else {
      const idx = current.indexOf(optionValue);
      if (idx > -1) current.splice(idx, 1);
    }
    onchange(id, current);
  }

  const widthClass = $derived(
    width === 'half' ? 'sm:col-span-1' :
    width === 'third' ? 'sm:col-span-1' :
    width === 'quarter' ? 'sm:col-span-1' :
    'sm:col-span-2'
  );

  const inputClasses = 'block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6';
  const errorClasses = 'ring-red-300 focus:ring-red-500';
</script>

<div class="{widthClass}">
  {#if type === 'checkbox'}
    <!-- Single checkbox -->
    <div class="flex items-start gap-2">
      <input
        {id}
        name={id}
        type="checkbox"
        checked={Boolean(value)}
        {disabled}
        onchange={handleInput}
        class="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
      />
      <div>
        <label for={id} class="text-sm font-medium text-gray-900">{label}</label>
        {#if help}
          <p class="text-xs text-gray-500">{help}</p>
        {/if}
      </div>
    </div>

  {:else if type === 'radio'}
    <!-- Radio group -->
    <fieldset>
      <legend class="block text-sm font-medium text-gray-900">
        {label}
        {#if required}<span class="text-red-500">*</span>{/if}
      </legend>
      {#if help}
        <p class="mt-1 text-xs text-gray-500">{help}</p>
      {/if}
      <div class="mt-2 space-y-2">
        {#each options as option}
          <label class="flex items-center gap-2">
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              {disabled}
              onchange={() => handleRadio(option.value)}
              class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-600"
            />
            <span class="text-sm text-gray-700">{option.label}</span>
          </label>
        {/each}
      </div>
    </fieldset>

  {:else if type === 'checkbox_group'}
    <!-- Checkbox group -->
    <fieldset>
      <legend class="block text-sm font-medium text-gray-900">
        {label}
        {#if required}<span class="text-red-500">*</span>{/if}
      </legend>
      {#if help}
        <p class="mt-1 text-xs text-gray-500">{help}</p>
      {/if}
      <div class="mt-2 space-y-2">
        {#each options as option}
          <label class="flex items-center gap-2">
            <input
              type="checkbox"
              value={option.value}
              checked={Array.isArray(value) && value.includes(option.value)}
              {disabled}
              onchange={(e) => handleCheckboxGroup(option.value, (e.target as HTMLInputElement).checked)}
              class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
            />
            <span class="text-sm text-gray-700">{option.label}</span>
          </label>
        {/each}
      </div>
    </fieldset>

  {:else if type === 'select'}
    <!-- Dropdown select -->
    <div>
      <label for={id} class="block text-sm font-medium text-gray-900">
        {label}
        {#if required}<span class="text-red-500">*</span>{/if}
      </label>
      {#if help}
        <p class="mt-1 text-xs text-gray-500">{help}</p>
      {/if}
      <select
        {id}
        name={id}
        {disabled}
        {required}
        onchange={handleInput}
        class="mt-1 {inputClasses} {error ? errorClasses : ''}"
      >
        <option value="">Select...</option>
        {#each options as option}
          <option value={option.value} selected={value === option.value}>{option.label}</option>
        {/each}
      </select>
    </div>

  {:else if type === 'textarea'}
    <!-- Textarea -->
    <div>
      <label for={id} class="block text-sm font-medium text-gray-900">
        {label}
        {#if required}<span class="text-red-500">*</span>{/if}
      </label>
      {#if help}
        <p class="mt-1 text-xs text-gray-500">{help}</p>
      {/if}
      <textarea
        {id}
        name={id}
        {placeholder}
        {disabled}
        {required}
        rows="4"
        oninput={handleInput}
        class="mt-1 {inputClasses} {error ? errorClasses : ''}"
      >{value ?? ''}</textarea>
      {#if validation?.max_length}
        <p class="mt-1 text-xs text-gray-400 text-right">
          {String(value ?? '').length} / {validation.max_length}
        </p>
      {/if}
    </div>

  {:else}
    <!-- Text, number, decimal, currency, date, phone, email, etc. -->
    <div>
      <label for={id} class="block text-sm font-medium text-gray-900">
        {label}
        {#if required}<span class="text-red-500">*</span>{/if}
      </label>
      {#if help}
        <p class="mt-1 text-xs text-gray-500">{help}</p>
      {/if}
      <input
        {id}
        name={id}
        type={type === 'number' || type === 'decimal' || type === 'currency' ? 'number' : type === 'phone' ? 'tel' : type === 'email' ? 'email' : type === 'date' ? 'date' : type === 'datetime' ? 'datetime-local' : 'text'}
        step={type === 'decimal' || type === 'currency' ? '0.01' : undefined}
        min={validation?.min}
        max={validation?.max}
        minlength={validation?.min_length}
        maxlength={validation?.max_length}
        pattern={validation?.pattern}
        value={value ?? ''}
        {placeholder}
        {disabled}
        {required}
        oninput={handleInput}
        class="mt-1 {inputClasses} {error ? errorClasses : ''}"
      />
      {#if type === 'currency' && value != null && isFinite(Number(value))}
        <p class="mt-1 text-xs text-gray-400">${Number(value).toLocaleString()}</p>
      {/if}
    </div>
  {/if}

  {#if error}
    <p class="mt-1 text-xs text-red-600">{error}</p>
  {/if}
</div>

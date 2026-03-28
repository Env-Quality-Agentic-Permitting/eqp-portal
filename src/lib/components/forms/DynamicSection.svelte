<script lang="ts">
  /**
   * DynamicSection — Renders a form section with its fields.
   * Handles conditional visibility, repeating sections, and child sections.
   */
  import DynamicField from './DynamicField.svelte';

  interface FormField {
    id: string;
    type: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    help?: string;
    options?: Array<{ value: string; label: string }>;
    validation?: Record<string, unknown>;
    width?: string;
    visible_when?: Record<string, unknown>;
  }

  interface FormSection {
    id: string;
    title: string;
    description?: string;
    type?: string;
    min_entries?: number;
    max_entries?: number;
    add_button_label?: string;
    summary_template?: string;
    visible_when?: Record<string, unknown>;
    fields: FormField[];
    child_sections?: FormSection[];
  }

  interface Props {
    section: FormSection;
    formData: Record<string, unknown>;
    errors: Record<string, string>;
    onchange: (fieldId: string, value: unknown) => void;
    onaddentry?: (sectionId: string) => void;
    onremoveentry?: (sectionId: string, index: number) => void;
  }

  let {
    section,
    formData,
    errors = {},
    onchange,
    onaddentry,
    onremoveentry,
  }: Props = $props();

  /**
   * Check if a field/section should be visible based on visible_when conditions.
   * Supports simple equality: { "field_name": "value" }
   */
  function isVisible(condition: Record<string, unknown> | undefined): boolean {
    if (!condition) return true;

    for (const [key, expected] of Object.entries(condition)) {
      if (key === 'operator' || key === 'conditions') continue;
      const actual = formData[key];
      if (actual !== expected) return false;
    }
    return true;
  }

  // Check if this section should be shown
  const sectionVisible = $derived(isVisible(section.visible_when));

  // For repeating sections, get the array of entries
  const repeatingEntries = $derived(
    section.type === 'repeating'
      ? (formData[section.id] as Array<Record<string, unknown>> ?? [{}])
      : []
  );

  function handleRepeatingFieldChange(entryIndex: number, fieldId: string, value: unknown) {
    const entries = [...repeatingEntries];
    if (!entries[entryIndex]) entries[entryIndex] = {};
    entries[entryIndex][fieldId] = value;
    onchange(section.id, entries);
  }

  function addEntry() {
    const entries = [...repeatingEntries, {}];
    onchange(section.id, entries);
  }

  function removeEntry(index: number) {
    const entries = repeatingEntries.filter((_, i) => i !== index);
    onchange(section.id, entries);
  }
</script>

{#if sectionVisible}
  <div class="border-b border-gray-200 pb-8 mb-8">
    <!-- Section header -->
    <h3 class="text-lg font-semibold text-gray-900">{section.title}</h3>
    {#if section.description}
      <p class="mt-1 text-sm text-gray-500">{section.description}</p>
    {/if}

    {#if section.type === 'repeating'}
      <!-- Repeating section -->
      {#each repeatingEntries as entry, index}
        <div class="mt-6 bg-gray-50 rounded-lg p-4 border border-gray-200 relative">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-medium text-gray-700">
              Entry {index + 1}
              {#if section.summary_template && entry}
                — {section.summary_template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(entry[key] ?? ''))}
              {/if}
            </h4>
            {#if repeatingEntries.length > (section.min_entries ?? 1)}
              <button
                type="button"
                onclick={() => removeEntry(index)}
                class="text-sm text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            {/if}
          </div>

          <!-- Entry fields -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {#each section.fields as field}
              {#if isVisible(field.visible_when)}
                <DynamicField
                  id="{section.id}_{index}_{field.id}"
                  type={field.type}
                  label={field.label}
                  value={entry[field.id]}
                  required={field.required}
                  placeholder={field.placeholder}
                  help={field.help}
                  options={field.options}
                  validation={field.validation}
                  width={field.width}
                  error={errors[`${section.id}.${index}.${field.id}`]}
                  onchange={(_, val) => handleRepeatingFieldChange(index, field.id, val)}
                />
              {/if}
            {/each}
          </div>

          <!-- Child sections within repeating entry -->
          {#if section.child_sections}
            {#each section.child_sections as childSection}
              <div class="mt-6 pl-4 border-l-2 border-blue-200">
                <h5 class="text-sm font-medium text-blue-800 mb-3">{childSection.title}</h5>
                {#if childSection.description}
                  <p class="text-xs text-gray-500 mb-3">{childSection.description}</p>
                {/if}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {#each childSection.fields as field}
                    {#if isVisible(field.visible_when)}
                      <DynamicField
                        id="{section.id}_{index}_{childSection.id}_{field.id}"
                        type={field.type}
                        label={field.label}
                        value={entry[`${childSection.id}_${field.id}`] ?? entry[field.id]}
                        required={field.required}
                        placeholder={field.placeholder}
                        help={field.help}
                        options={field.options}
                        validation={field.validation}
                        width={field.width}
                        error={errors[`${section.id}.${index}.${field.id}`]}
                        onchange={(_, val) => handleRepeatingFieldChange(index, `${childSection.id}_${field.id}`, val)}
                      />
                    {/if}
                  {/each}
                </div>
              </div>
            {/each}
          {/if}
        </div>
      {/each}

      <!-- Add entry button -->
      {#if !section.max_entries || repeatingEntries.length < section.max_entries}
        <button
          type="button"
          onclick={addEntry}
          class="mt-4 inline-flex items-center gap-1 rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
        >
          <span class="text-lg leading-none">+</span>
          {section.add_button_label ?? 'Add Entry'}
        </button>
      {/if}

    {:else}
      <!-- Standard section -->
      <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {#each section.fields as field}
          {#if isVisible(field.visible_when)}
            <DynamicField
              id={field.id}
              type={field.type}
              label={field.label}
              value={formData[field.id]}
              required={field.required}
              placeholder={field.placeholder}
              help={field.help}
              options={field.options}
              validation={field.validation}
              width={field.width}
              error={errors[field.id]}
              onchange={onchange}
            />
          {/if}
        {/each}
      </div>
    {/if}
  </div>
{/if}

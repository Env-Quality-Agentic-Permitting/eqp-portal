<script lang="ts">
  /**
   * DynamicForm — Top-level form component that renders an entire permit
   * application form from a JSON schema definition.
   *
   * Features:
   * - Renders all sections with conditional visibility
   * - Handles repeating sections (emitting units, lots, outfalls)
   * - Auto-save draft on field changes (debounced)
   * - Tracks form completion percentage
   * - Displays attachment upload slots
   * - E-signature certification
   */
  import DynamicSection from './DynamicSection.svelte';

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

  interface AttachmentDef {
    id: string;
    label: string;
    required: boolean;
    accepted_types: string[];
    max_size_mb: number;
    help?: string;
    regulatory_reference?: string;
  }

  interface CertificationDef {
    id: string;
    title: string;
    text: string;
    legal_notice?: string;
    audit_trail: boolean;
    signer_requirements: Array<{
      role: string;
      description: string;
      capture_fields: string[];
    }>;
  }

  interface FormDefinition {
    title: string;
    description?: string;
    sections: FormSection[];
    attachments?: AttachmentDef[];
    certification?: CertificationDef;
  }

  interface Props {
    schema: FormDefinition;
    initialData?: Record<string, unknown>;
    errors?: Record<string, string>;
    readonly?: boolean;
    onsubmit: (data: Record<string, unknown>) => void;
    onsave?: (data: Record<string, unknown>) => void;
  }

  let {
    schema,
    initialData = {},
    errors = {},
    readonly = false,
    onsubmit,
    onsave,
  }: Props = $props();

  // Form data state
  let formData = $state<Record<string, unknown>>({ ...initialData });
  let certificationSigned = $state(false);
  let certSignerName = $state('');
  let certSignerTitle = $state('');

  // Auto-save debounce
  let saveTimeout: ReturnType<typeof setTimeout> | null = null;

  function handleFieldChange(fieldId: string, value: unknown) {
    formData[fieldId] = value;

    // Debounced auto-save
    if (onsave) {
      if (saveTimeout) clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        onsave(formData);
      }, 2000);
    }
  }

  // Count required fields and how many are filled
  const completionStats = $derived(() => {
    let total = 0;
    let filled = 0;

    for (const section of schema.sections) {
      if (section.type === 'repeating') continue; // Skip repeating for now
      for (const field of section.fields) {
        if (field.required) {
          total++;
          const val = formData[field.id];
          if (val !== null && val !== undefined && val !== '') {
            filled++;
          }
        }
      }
    }

    // Attachments
    if (schema.attachments) {
      for (const att of schema.attachments) {
        if (att.required) {
          total++;
          if (formData[`attachment_${att.id}`]) filled++;
        }
      }
    }

    // Certification
    if (schema.certification) {
      total++;
      if (certificationSigned) filled++;
    }

    return { total, filled, percentage: total > 0 ? Math.round((filled / total) * 100) : 0 };
  });

  function handleSubmit() {
    if (!certificationSigned && schema.certification) {
      return; // Block submit without certification
    }

    onsubmit({
      ...formData,
      _certification: schema.certification ? {
        signed: certificationSigned,
        signer_name: certSignerName,
        signer_title: certSignerTitle,
        signed_at: new Date().toISOString(),
      } : undefined,
    });
  }
</script>

<div class="max-w-4xl mx-auto">
  <!-- Form header -->
  <div class="mb-8">
    <h2 class="text-2xl font-bold text-gray-900">{schema.title}</h2>
    {#if schema.description}
      <p class="mt-2 text-sm text-gray-600">{schema.description}</p>
    {/if}

    <!-- Completion progress -->
    <div class="mt-4 flex items-center gap-4">
      <div class="flex-1 bg-gray-200 rounded-full h-2">
        <div
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style="width: {completionStats().percentage}%"
        ></div>
      </div>
      <span class="text-sm text-gray-500 whitespace-nowrap">
        {completionStats().filled}/{completionStats().total} required fields ({completionStats().percentage}%)
      </span>
    </div>
  </div>

  <!-- Form sections -->
  <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
    {#each schema.sections as section}
      <DynamicSection
        {section}
        {formData}
        {errors}
        onchange={handleFieldChange}
      />
    {/each}

    <!-- Attachments section -->
    {#if schema.attachments && schema.attachments.length > 0}
      <div class="border-b border-gray-200 pb-8 mb-8">
        <h3 class="text-lg font-semibold text-gray-900">Required Attachments</h3>
        <p class="mt-1 text-sm text-gray-500">Upload all required supporting documents.</p>

        <div class="mt-4 space-y-4">
          {#each schema.attachments as attachment}
            <div class="flex items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-gray-900">{attachment.label}</span>
                  {#if attachment.required}
                    <span class="text-xs text-red-500 font-medium">Required</span>
                  {:else}
                    <span class="text-xs text-gray-400">Optional</span>
                  {/if}
                </div>
                {#if attachment.help}
                  <p class="mt-1 text-xs text-gray-500">{attachment.help}</p>
                {/if}
                {#if attachment.regulatory_reference}
                  <p class="mt-1 text-xs text-blue-600">{attachment.regulatory_reference}</p>
                {/if}
                <p class="mt-1 text-xs text-gray-400">
                  Accepted: {attachment.accepted_types.join(', ')} | Max: {attachment.max_size_mb}MB
                </p>
              </div>
              <div>
                {#if formData[`attachment_${attachment.id}`]}
                  <span class="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                    Uploaded
                  </span>
                {:else}
                  <button
                    type="button"
                    class="rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                    disabled={readonly}
                  >
                    Upload
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Certification section -->
    {#if schema.certification}
      <div class="border-b border-gray-200 pb-8 mb-8">
        <h3 class="text-lg font-semibold text-gray-900">{schema.certification.title}</h3>

        <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p class="text-sm text-gray-800 font-medium">{schema.certification.text}</p>
          {#if schema.certification.legal_notice}
            <p class="mt-2 text-xs text-gray-600 italic">{schema.certification.legal_notice}</p>
          {/if}
        </div>

        <div class="mt-4 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="cert_name" class="block text-sm font-medium text-gray-900">Full Name <span class="text-red-500">*</span></label>
              <input
                id="cert_name"
                type="text"
                bind:value={certSignerName}
                required
                disabled={readonly}
                class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
              />
            </div>
            <div>
              <label for="cert_title" class="block text-sm font-medium text-gray-900">Title <span class="text-red-500">*</span></label>
              <input
                id="cert_title"
                type="text"
                bind:value={certSignerTitle}
                required
                disabled={readonly}
                class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
              />
            </div>
          </div>

          <label class="flex items-start gap-3 mt-4">
            <input
              type="checkbox"
              bind:checked={certificationSigned}
              disabled={readonly || !certSignerName || !certSignerTitle}
              class="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
            />
            <span class="text-sm text-gray-700">
              I, <strong>{certSignerName || '(enter name above)'}</strong>, certify that the information
              in this application is true, accurate, and complete.
            </span>
          </label>
        </div>
      </div>
    {/if}

    <!-- Submit button -->
    {#if !readonly}
      <div class="flex items-center justify-between pt-4">
        <div class="text-sm text-gray-500">
          {#if onsave}
            Draft auto-saves every 2 seconds
          {/if}
        </div>
        <div class="flex gap-3">
          {#if onsave}
            <button
              type="button"
              onclick={() => onsave && onsave(formData)}
              class="rounded-md bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            >
              Save Draft
            </button>
          {/if}
          <button
            type="submit"
            disabled={schema.certification ? !certificationSigned : false}
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Application
          </button>
        </div>
      </div>
    {/if}
  </form>
</div>

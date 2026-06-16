<script lang="ts">
  /**
   * DynamicForm — Top-level form component that renders an entire permit
   * application form from a JSON schema definition.
   *
   * Files are selected during form fill-out but uploaded by the parent page
   * after permit creation (since we need a permitId for presigned URLs).
   */
  import DynamicSection from './DynamicSection.svelte';
  import type { FormDefinition, AttachmentDef, SelectedFile } from '$lib/types';

  interface Props {
    schema: FormDefinition;
    initialData?: Record<string, unknown>;
    errors?: Record<string, string>;
    readonly?: boolean;
    onsubmit: (data: Record<string, unknown>, files: SelectedFile[]) => void;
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

  // Selected files (uploaded after permit creation by parent)
  let selectedFiles = $state<Map<string, { file: File; error?: string }>>(new Map());

  // Auto-save debounce
  let saveTimeout: ReturnType<typeof setTimeout> | null = null;

  // Cleanup timeout on component destroy (Svelte 5 pattern)
  $effect(() => {
    return () => {
      if (saveTimeout) clearTimeout(saveTimeout);
    };
  });

  function handleFieldChange(fieldId: string, value: unknown) {
    formData[fieldId] = value;

    if (onsave) {
      if (saveTimeout) clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        onsave(formData);
      }, 2000);
    }
  }

  function handleFileSelect(attachmentId: string, def: AttachmentDef, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Validate file type
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!def.accepted_types.some((t) => t.toLowerCase() === ext || file.type === t)) {
      selectedFiles.set(attachmentId, { file, error: `Accepted types: ${def.accepted_types.join(', ')}` });
      selectedFiles = new Map(selectedFiles);
      input.value = '';
      return;
    }

    // Validate file size
    const maxBytes = def.max_size_mb * 1024 * 1024;
    if (file.size > maxBytes) {
      selectedFiles.set(attachmentId, { file, error: `File exceeds ${def.max_size_mb}MB limit` });
      selectedFiles = new Map(selectedFiles);
      input.value = '';
      return;
    }

    selectedFiles.set(attachmentId, { file });
    selectedFiles = new Map(selectedFiles);
    // Mark in formData for completion tracking
    formData[`attachment_${attachmentId}`] = file.name;
  }

  function removeFile(attachmentId: string) {
    selectedFiles.delete(attachmentId);
    selectedFiles = new Map(selectedFiles);
    delete formData[`attachment_${attachmentId}`];
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  // Count required fields and how many are filled
  const completionStats = $derived.by(() => {
    let total = 0;
    let filled = 0;

    for (const section of schema.sections) {
      if (section.type === 'repeating') continue;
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

    if (schema.attachments) {
      for (const att of schema.attachments) {
        if (att.required) {
          total++;
          const entry = selectedFiles.get(att.id);
          if (entry && !entry.error) filled++;
        }
      }
    }

    if (schema.certification) {
      total++;
      if (certificationSigned) filled++;
    }

    return { total, filled, percentage: total > 0 ? Math.round((filled / total) * 100) : 0 };
  });

  function handleSubmit() {
    if (!certificationSigned && schema.certification) {
      return;
    }

    const files: SelectedFile[] = [];
    for (const [attachmentId, entry] of selectedFiles) {
      if (!entry.error) {
        files.push({ attachmentId, file: entry.file });
      }
    }

    onsubmit({
      ...formData,
      _certification: schema.certification ? {
        signed: certificationSigned,
        signer_name: certSignerName,
        signer_title: certSignerTitle,
        signed_at: new Date().toISOString(),
      } : undefined,
    }, files);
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
          style="width: {completionStats.percentage}%"
        ></div>
      </div>
      <span class="text-sm text-gray-500 whitespace-nowrap">
        {completionStats.filled}/{completionStats.total} required fields ({completionStats.percentage}%)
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
        <p class="mt-1 text-sm text-gray-500">
          Select all required supporting documents. Files will be uploaded when you submit the application.
        </p>

        <div class="mt-4 space-y-4">
          {#each schema.attachments as attachment}
            {@const entry = selectedFiles.get(attachment.id)}
            <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div class="flex items-start gap-4">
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
                  {#if entry && !entry.error}
                    <div class="flex items-center gap-2">
                      <span class="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        Selected
                      </span>
                      {#if !readonly}
                        <button
                          type="button"
                          onclick={() => removeFile(attachment.id)}
                          class="text-xs text-red-500 hover:text-red-700"
                        >
                          Remove
                        </button>
                      {/if}
                    </div>
                  {:else}
                    <label class="rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 cursor-pointer {readonly ? 'opacity-50 pointer-events-none' : ''}">
                      Select File
                      <input
                        type="file"
                        accept={attachment.accepted_types.join(',')}
                        class="hidden"
                        onchange={(e) => handleFileSelect(attachment.id, attachment, e)}
                        disabled={readonly}
                      />
                    </label>
                  {/if}
                </div>
              </div>

              {#if entry}
                {#if entry.error}
                  <p class="mt-2 text-xs text-red-600">{entry.error}</p>
                {:else}
                  <div class="mt-2 flex items-center gap-2 text-xs text-gray-600">
                    <span>{entry.file.name}</span>
                    <span class="text-gray-400">({formatSize(entry.file.size)})</span>
                  </div>
                {/if}
              {/if}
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

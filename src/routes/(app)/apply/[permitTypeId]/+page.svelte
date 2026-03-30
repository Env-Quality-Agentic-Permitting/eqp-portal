<script lang="ts">
  import { DynamicForm, type FormDefinition, type SelectedFile } from '$lib/components/forms';
  import { toasts } from '$lib/stores/toast';

  let { data, form } = $props();

  const permitType = $derived(data.permitType as Record<string, unknown>);
  const formSchema = $derived(data.formSchema as FormDefinition | null);
  const feeInfo = $derived(data.feeInfo as Record<string, unknown> | null);

  let submitting = $state(false);
  let pendingFiles = $state<SelectedFile[]>([]);

  function handleFormChange(formData: Record<string, unknown>) {
    // Auto-save callback — could persist draft to server in future
  }

  async function handleFormSubmit(formData: Record<string, unknown>, files: SelectedFile[]) {
    pendingFiles = files;
    submitting = true;

    // Submit form data via hidden form (creates the permit)
    const hiddenForm = document.getElementById('submit-form') as HTMLFormElement;
    const dataInput = hiddenForm.querySelector('[name="application_data"]') as HTMLInputElement;
    const intentInput = hiddenForm.querySelector('[name="intent_statement"]') as HTMLInputElement;
    const filesInput = hiddenForm.querySelector('[name="pending_files"]') as HTMLInputElement;
    dataInput.value = JSON.stringify(formData);
    intentInput.value = `Application for ${permitType.name}`;
    // Pass file metadata so server action knows to expect uploads
    filesInput.value = JSON.stringify(files.map((f) => ({
      attachmentId: f.attachmentId,
      filename: f.file.name,
      mimeType: f.file.type || 'application/pdf',
      sizeBytes: f.file.size,
    })));
    hiddenForm.requestSubmit();
  }
</script>

<div class="mx-auto max-w-4xl space-y-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <a href="/apply" class="text-sm text-gray-500 hover:text-gray-700">&larr; Back to Permit Types</a>
      <h2 class="mt-2 text-2xl font-bold text-gray-900">{permitType.name}</h2>
      {#if permitType.description}
        <p class="mt-1 text-sm text-gray-600">{permitType.description}</p>
      {/if}
    </div>
    <span class="rounded bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
      {permitType.short_code}
    </span>
  </div>

  <!-- Fee info -->
  {#if feeInfo}
    <div class="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-sm font-medium text-blue-800">Application Fee</h3>
          <p class="text-xs text-blue-600">{feeInfo.breakdown}</p>
        </div>
        <span class="text-lg font-bold text-blue-900">${(feeInfo.amount as number).toLocaleString()}</span>
      </div>
    </div>
  {/if}

  <!-- Error display -->
  {#if form?.error}
    <div class="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {form.error}
    </div>
  {/if}

  <!-- Dynamic form or unavailable message -->
  {#if formSchema}
    <DynamicForm
      schema={formSchema}
      onsubmit={handleFormSubmit}
      onsave={handleFormChange}
    />
  {:else}
    <div class="rounded-lg border border-yellow-200 bg-yellow-50 p-8 text-center">
      <h3 class="text-lg font-semibold text-yellow-800">Application Not Yet Available</h3>
      <p class="mt-2 text-sm text-yellow-700">
        The electronic application form for this permit type is currently being developed.
        Please contact the agency directly for application instructions.
      </p>
      <a
        href="/apply"
        class="mt-4 inline-block rounded-md bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-500"
      >
        Back to Permit Types
      </a>
    </div>
  {/if}

  {#if submitting}
    <div class="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 shadow-xl text-center">
        <div class="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
        <p class="mt-3 text-sm text-gray-700">Submitting application...</p>
      </div>
    </div>
  {/if}
</div>

<!-- Hidden form for server submission -->
<form id="submit-form" method="POST" action="?/submit" class="hidden">
  <input type="hidden" name="application_data" value="" />
  <input type="hidden" name="intent_statement" value="" />
  <input type="hidden" name="pending_files" value="" />
</form>

<script lang="ts">
  import { goto } from '$app/navigation';
  import { DynamicForm, type FormDefinition, type SelectedFile } from '$lib/components/forms';
  import type { PermitType } from '$lib/types';
  import { toasts } from '$lib/stores/toast';

  let { data, form } = $props();

  const permitType = $derived(data.permitType as unknown as PermitType);
  const formSchema = $derived(data.formSchema as FormDefinition | null);
  const feeInfo = $derived(data.feeInfo as { amount: number; breakdown: string } | null);

  let submitting = $state(false);
  let submitStatus = $state('');

  async function uploadFile(permitId: string, file: File, submissionRound: number): Promise<boolean> {
    try {
      // Step 1: Get presigned URL
      const urlRes = await fetch('/api/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permitId,
          filename: file.name,
          mimeType: file.type || 'application/pdf',
          sizeBytes: file.size,
          submissionRound,
        }),
      });
      if (!urlRes.ok) return false;
      const { uploadUrl, storagePath } = await urlRes.json();

      // Step 2: Upload to storage
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/pdf' },
        body: file,
      });
      if (!uploadRes.ok) return false;

      // Step 3: Confirm upload
      const confirmRes = await fetch('/api/upload-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permitId,
          storagePath,
          filename: file.name,
          mimeType: file.type || 'application/pdf',
          sizeBytes: file.size,
          submissionRound,
        }),
      });
      return confirmRes.ok;
    } catch {
      return false;
    }
  }

  async function handleFormSubmit(formData: Record<string, unknown>, files: SelectedFile[]) {
    submitting = true;
    submitStatus = 'Submitting application...';

    try {
      // Step 1: Create the permit via server action
      const res = await fetch('?/submit', {
        method: 'POST',
        body: createFormData(formData),
      });

      const result = await res.json();

      // SvelteKit form action responses: { type: 'success', data: { permitId } } or { type: 'failure', data: { error } }
      if (result.type === 'failure') {
        toasts.add(result.data?.error ?? 'Submission failed', 'error');
        submitting = false;
        return;
      }

      const permitId = result.data?.permitId as string | undefined;
      if (!permitId) {
        toasts.add('Application submitted but could not retrieve permit ID.', 'error');
        await goto('/dashboard');
        return;
      }

      // Step 2: Upload selected files
      if (files.length > 0) {
        submitStatus = `Uploading ${files.length} file(s)...`;
        let uploaded = 0;
        for (const f of files) {
          const ok = await uploadFile(permitId, f.file, 1);
          uploaded++;
          if (!ok) {
            toasts.add(`Failed to upload ${f.file.name}. You can upload it from the permit detail page.`, 'error');
          }
          submitStatus = `Uploading files (${uploaded}/${files.length})...`;
        }
      }

      // Step 3: Redirect to permit detail
      await goto(`/permits/${permitId}?submitted=true`);
    } catch (err) {
      toasts.add('An unexpected error occurred. Please try again.', 'error');
      submitting = false;
    }
  }

  function createFormData(applicationData: Record<string, unknown>): FormData {
    const fd = new FormData();
    fd.set('application_data', JSON.stringify(applicationData));
    fd.set('intent_statement', `Application for ${permitType.name}`);
    return fd;
  }
</script>

{#if !permitType}
  <div class="mx-auto max-w-4xl">
    <div class="rounded-lg border border-red-200 bg-red-50 p-8 text-center">
      <h3 class="text-lg font-semibold text-red-800">Failed to Load Permit Type</h3>
      <p class="mt-2 text-sm text-red-700">Could not load the permit type details. Please try again.</p>
      <a href="/apply" class="mt-4 inline-block rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500">
        Back to Permit Types
      </a>
    </div>
  </div>
{:else}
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
        <span class="text-lg font-bold text-blue-900">${feeInfo.amount.toLocaleString()}</span>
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
        <p class="mt-3 text-sm text-gray-700">{submitStatus}</p>
      </div>
    </div>
  {/if}
</div>
{/if}

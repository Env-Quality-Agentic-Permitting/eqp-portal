<script lang="ts">
  import FileUpload from '$lib/components/FileUpload.svelte';

  let { data, form } = $props();

  let documentCount = $state(0);
  let intentStatement = $state(form?.intentStatement ?? '');

  const permitId = $derived(data.permitId);
  const charCount = $derived(intentStatement.trim().length);
  const canSubmit = $derived(documentCount > 0 && charCount >= 20 && !!permitId);

  function onUploadComplete() {
    documentCount++;
  }
</script>

<div class="mx-auto max-w-2xl space-y-8">
  <div>
    <h2 class="text-2xl font-bold text-gray-900">New Permit Application</h2>
    <p class="mt-1 text-sm text-gray-600">Complete all sections below to submit your application.</p>
  </div>

  {#if data.error}
    <div class="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {data.error}
    </div>
  {/if}

  {#if form?.error}
    <div class="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {form.error}
    </div>
  {/if}

  {#if permitId}
    <!-- Section 1: Permit Details -->
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Permit Details</h3>
      <div class="mt-4 grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Jurisdiction</label>
          <p class="mt-1 rounded bg-gray-50 px-3 py-2 text-sm text-gray-900">Montana (MT)</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Permit Type</label>
          <p class="mt-1 rounded bg-gray-50 px-3 py-2 text-sm text-gray-900">Air Quality Minor Source</p>
        </div>
      </div>
    </section>

    <!-- Section 2: Documents -->
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Supporting Documents</h3>
      <p class="mt-1 text-sm text-gray-600">
        Upload your emission calculations, equipment specifications, site plan, and any other supporting documents. PDF format only. Maximum 50MB per file.
      </p>
      <div class="mt-4">
        <FileUpload {permitId} {onUploadComplete} />
      </div>
    </section>

    <!-- Section 3: Intent Statement -->
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Describe Your Proposed Activity</h3>
      <p class="mt-1 text-sm text-gray-600">
        Describe what you want to do and why. For example: We want to install a 3.2 MMBtu/hr natural gas boiler to replace an aging propane unit at our Kalispell facility.
      </p>
      <div class="mt-4">
        <textarea
          bind:value={intentStatement}
          rows="5"
          class="block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          placeholder="Describe your proposed activity..."
        ></textarea>
        <div class="mt-1 flex justify-between text-xs">
          {#if form?.fieldErrors?.intent_statement}
            <p class="text-red-600">{form.fieldErrors.intent_statement}</p>
          {:else}
            <p class="text-gray-500">Minimum 20 characters</p>
          {/if}
          <p class="{charCount >= 20 ? 'text-green-600' : 'text-gray-400'}">{charCount} characters</p>
        </div>
      </div>
    </section>

    <!-- Submit -->
    <form method="POST" action="?/submit">
      <input type="hidden" name="permit_id" value={permitId} />
      <input type="hidden" name="intent_statement" value={intentStatement} />
      <button
        type="submit"
        disabled={!canSubmit}
        class="w-full rounded bg-brand-600 px-4 py-3 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Submit Permit Application
      </button>
      {#if !canSubmit}
        <p class="mt-2 text-center text-xs text-gray-500">
          {#if documentCount === 0}Upload at least one document{/if}
          {#if documentCount === 0 && charCount < 20} and {/if}
          {#if charCount < 20}enter an intent statement (at least 20 characters){/if}
          to submit.
        </p>
      {/if}
    </form>
  {/if}
</div>

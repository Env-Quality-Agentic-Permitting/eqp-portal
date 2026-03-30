<script lang="ts">
  import FileUpload from './FileUpload.svelte';

  let {
    permitId,
    reviewerNote,
    submissionRound,
  }: {
    permitId: string;
    reviewerNote: string;
    submissionRound: number;
  } = $props();

  let documentCount = $state(0);
  let applicantNotes = $state('');

  const charCount = $derived(applicantNotes.trim().length);
  const canSubmit = $derived(documentCount > 0 && charCount >= 10);

  function onUploadComplete(_doc: { filename: string; storage_path: string; size_bytes: number }) {
    documentCount++;
  }
</script>

<section class="rounded-lg border-2 border-orange-200 bg-orange-50 p-6">
  <h3 class="text-lg font-semibold text-orange-900">Respond to Reviewer's Request</h3>

  <!-- Reviewer's Note -->
  <div class="mt-4 rounded bg-white border border-orange-200 p-4">
    <h4 class="text-sm font-medium text-gray-700">Reviewer's Request:</h4>
    <p class="mt-2 text-sm text-gray-900 whitespace-pre-wrap">{reviewerNote}</p>
  </div>

  <!-- Upload Additional Documents -->
  <div class="mt-6">
    <h4 class="text-sm font-medium text-gray-900">Upload Additional Documents</h4>
    <p class="mt-1 text-xs text-gray-600">
      Upload the requested documents. These will be added as Round {submissionRound} documents.
    </p>
    <div class="mt-3">
      <FileUpload {permitId} {submissionRound} {onUploadComplete} />
    </div>
  </div>

  <!-- Response Notes -->
  <div class="mt-6">
    <h4 class="text-sm font-medium text-gray-900">Your Response</h4>
    <p class="mt-1 text-xs text-gray-600">
      Describe what you've provided and address the reviewer's request.
    </p>
    <textarea
      bind:value={applicantNotes}
      rows="4"
      class="mt-2 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
      placeholder="Describe your response to the reviewer's request..."
    ></textarea>
    <div class="mt-1 flex justify-between text-xs">
      <p class="text-gray-500">Minimum 10 characters</p>
      <p class="{charCount >= 10 ? 'text-green-600' : 'text-gray-400'}">{charCount} characters</p>
    </div>
  </div>

  <!-- Submit -->
  <form method="POST" action="?/resubmit" class="mt-6">
    <input type="hidden" name="permit_id" value={permitId} />
    <input type="hidden" name="applicant_notes" value={applicantNotes} />
    <button
      type="submit"
      disabled={!canSubmit}
      class="w-full rounded bg-orange-600 px-4 py-3 text-sm font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Submit Response
    </button>
    {#if !canSubmit}
      <p class="mt-2 text-center text-xs text-gray-500">
        {#if documentCount === 0}Upload at least one document{/if}
        {#if documentCount === 0 && charCount < 10} and {/if}
        {#if charCount < 10}enter a response note (at least 10 characters){/if}
        to submit.
      </p>
    {/if}
  </form>
</section>

<script lang="ts">
  import StatusBadge from '$lib/components/StatusBadge.svelte';
  import PermitStatusMessage from '$lib/components/PermitStatusMessage.svelte';
  import StatusTimeline from '$lib/components/StatusTimeline.svelte';
  import AgentReportSummary from '$lib/components/AgentReportSummary.svelte';
  import RfiResponseForm from '$lib/components/RfiResponseForm.svelte';

  let { data, form } = $props();

  const permit = $derived(data.permit);
  const documents = $derived(data.documents);
  const statusHistory = $derived(data.statusHistory);
  const reports = $derived(data.reports);
  const justSubmitted = $derived(data.justSubmitted);
  const justResubmitted = $derived(data.justResubmitted);

  const refNumber = $derived(permit.reference_number as string);
  const status = $derived(permit.current_status as string);
  const submittedAt = $derived(permit.submitted_at ? new Date(permit.submitted_at as string).toLocaleString() : null);

  // Show agent report for these statuses
  const showReport = $derived(
    ['pending_review', 'awaiting_applicant_response', 'approved', 'denied'].includes(status)
  );

  // Show RFI response form only when awaiting applicant response
  const showRfiForm = $derived(status === 'awaiting_applicant_response');

  // Find the reviewer's note from the most recent RFI status transition
  const reviewerNote = $derived(() => {
    if (!statusHistory) return '';
    const rfiEntry = [...statusHistory]
      .reverse()
      .find(
        (e: Record<string, unknown>) =>
          e.to_status === 'awaiting_applicant_response' && e.actor_type === 'staff',
      );
    return (rfiEntry?.notes as string) ?? '';
  });

  // Current max submission round for new uploads
  const maxRound = $derived(
    documents.length > 0
      ? Math.max(...documents.map((d: Record<string, unknown>) => d.submission_round as number))
      : 1
  );
</script>

<div class="mx-auto max-w-2xl space-y-6">
  {#if justSubmitted}
    <div class="rounded-lg border border-green-200 bg-green-50 p-4">
      <p class="font-medium text-green-800">Your permit application has been submitted.</p>
      <p class="mt-1 text-sm text-green-700">Reference number: <strong>{refNumber}</strong></p>
      <p class="mt-1 text-sm text-green-700">You will be notified when the review is complete.</p>
    </div>
  {/if}

  {#if justResubmitted}
    <div class="rounded-lg border border-green-200 bg-green-50 p-4">
      <p class="font-medium text-green-800">Your response has been submitted.</p>
      <p class="mt-1 text-sm text-green-700">Reference: <strong>{refNumber}</strong>. A DEQ reviewer will review your updated application.</p>
    </div>
  {/if}

  {#if form?.resubmitError}
    <div class="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {form.resubmitError}
    </div>
  {/if}

  <!-- Status Message -->
  <PermitStatusMessage {status} />

  <!-- Permit Details -->
  <section class="rounded-lg border border-gray-200 bg-white p-6">
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-xl font-bold text-gray-900">{refNumber || 'Draft Permit'}</h2>
        <p class="mt-1 text-sm text-gray-600">
          {permit.permit_type_code === 'air_quality_minor_source' ? 'Air Quality Minor Source Permit' : permit.permit_type_code}
          &middot; {permit.jurisdiction_code}
        </p>
      </div>
      <StatusBadge {status} />
    </div>

    <dl class="mt-4 grid grid-cols-2 gap-4 text-sm">
      {#if submittedAt}
        <div>
          <dt class="font-medium text-gray-500">Submitted</dt>
          <dd class="mt-1 text-gray-900">{submittedAt}</dd>
        </div>
      {/if}
      <div>
        <dt class="font-medium text-gray-500">Status</dt>
        <dd class="mt-1"><StatusBadge {status} /></dd>
      </div>
    </dl>
  </section>

  <!-- RFI Response Form (only when awaiting response) -->
  {#if showRfiForm}
    <RfiResponseForm
      permitId={permit.id as string}
      reviewerNote={reviewerNote()}
      submissionRound={maxRound + 1}
    />
  {/if}

  <!-- Agent Report Summary -->
  {#if showReport && reports.length > 0}
    <AgentReportSummary {reports} />
  {/if}

  <!-- Intent Statement -->
  {#if permit.intent_statement}
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Intent Statement</h3>
      <p class="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{permit.intent_statement}</p>
    </section>
  {/if}

  <!-- Documents -->
  <section class="rounded-lg border border-gray-200 bg-white p-6">
    <h3 class="text-lg font-semibold text-gray-900">Documents</h3>
    {#if documents.length === 0}
      <p class="mt-2 text-sm text-gray-500">No documents uploaded.</p>
    {:else}
      <ul class="mt-2 divide-y divide-gray-100">
        {#each documents as doc}
          <li class="flex items-center justify-between py-2 text-sm">
            <span class="text-gray-900">{doc.filename}</span>
            <span class="text-gray-500">
              Round {doc.submission_round}
              &middot;
              {new Date(doc.uploaded_at as string).toLocaleDateString()}
            </span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <!-- Status Timeline -->
  {#if statusHistory && statusHistory.length > 0}
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Status History</h3>
      <div class="mt-4">
        <StatusTimeline {statusHistory} />
      </div>
    </section>
  {/if}

  <div>
    <a href="/dashboard" class="text-sm font-medium text-brand-600 hover:text-brand-700">
      &larr; Back to Dashboard
    </a>
  </div>
</div>

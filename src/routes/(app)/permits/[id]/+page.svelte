<script lang="ts">
  import StatusBadge from '$lib/components/StatusBadge.svelte';
  import AgentReportSummary from '$lib/components/AgentReportSummary.svelte';
  import RfiResponseForm from '$lib/components/RfiResponseForm.svelte';

  let { data, form } = $props();

  const permit = $derived(data.permit);
  const documents = $derived(data.documents);
  const reports = $derived(data.reports);
  const workflowHistory = $derived(data.workflowHistory);
  const justSubmitted = $derived(data.justSubmitted);
  const justResubmitted = $derived(data.justResubmitted);

  const refNumber = $derived(permit.reference_number as string);
  const currentState = $derived(permit.current_state);
  const stateLabel = $derived(currentState?.label ?? 'Unknown');
  const stateType = $derived(currentState?.state_type ?? 'active');
  const permitTypeName = $derived(permit.permit_type?.name ?? permit.permit_type_code);
  const submittedAt = $derived(
    permit.submitted_at ? new Date(permit.submitted_at as string).toLocaleString() : null
  );

  // Show agent report when analysis is available (post-review states)
  const showReport = $derived(
    reports.length > 0 && ['decision', 'waiting', 'terminal', 'terminal_approved', 'terminal_denied'].includes(stateType)
  );

  // Show RFI response form when state is "waiting" type (awaiting applicant response)
  const showRfiForm = $derived(stateType === 'waiting');

  // Find the most recent reviewer comment from workflow history
  const reviewerNote = $derived(() => {
    if (!workflowHistory || workflowHistory.length === 0) return '';
    const rfiEntry = [...workflowHistory]
      .reverse()
      .find((e: Record<string, unknown>) => e.trigger_type === 'staff' && e.comment);
    return (rfiEntry?.comment as string) ?? '';
  });

  // Current max submission round for new uploads
  const maxRound = $derived(
    documents.length > 0
      ? Math.max(...documents.map((d: Record<string, unknown>) => d.submission_round as number))
      : 1
  );

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleString();
  }

  function triggerLabel(triggerType: string): string {
    if (triggerType === 'applicant') return 'You';
    if (triggerType === 'staff') return 'DEQ Reviewer';
    if (triggerType === 'agent') return 'Automated Analysis';
    return 'System';
  }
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

  <!-- Permit Details -->
  <section class="rounded-lg border border-gray-200 bg-white p-6">
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-xl font-bold text-gray-900">{refNumber}</h2>
        <p class="mt-1 text-sm text-gray-600">
          {permitTypeName} &middot; {permit.jurisdiction_code}
        </p>
      </div>
      <StatusBadge {stateLabel} {stateType} />
    </div>

    <dl class="mt-4 grid grid-cols-2 gap-4 text-sm">
      {#if submittedAt}
        <div>
          <dt class="font-medium text-gray-500">Submitted</dt>
          <dd class="mt-1 text-gray-900">{submittedAt}</dd>
        </div>
      {/if}
      <div>
        <dt class="font-medium text-gray-500">Current Status</dt>
        <dd class="mt-1"><StatusBadge {stateLabel} {stateType} /></dd>
      </div>
    </dl>
  </section>

  <!-- RFI Response Form (only when awaiting applicant response) -->
  {#if showRfiForm}
    <RfiResponseForm
      permitId={permit.id as string}
      reviewerNote={reviewerNote()}
      submissionRound={maxRound + 1}
    />
  {/if}

  <!-- Agent Report Summary -->
  {#if showReport}
    <AgentReportSummary {reports} />
  {/if}

  <!-- Intent Statement -->
  {#if permit.intent_statement}
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Project Description</h3>
      <p class="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{permit.intent_statement}</p>
    </section>
  {/if}

  <!-- Supporting Documents -->
  <section class="rounded-lg border border-gray-200 bg-white p-6">
    <h3 class="text-lg font-semibold text-gray-900">Supporting Documents</h3>
    {#if documents.length === 0}
      <p class="mt-2 text-sm text-gray-500">No documents uploaded.</p>
    {:else}
      <ul class="mt-2 divide-y divide-gray-100">
        {#each documents as doc}
          <li class="flex items-center justify-between py-2 text-sm">
            <span class="text-gray-900">{doc.filename}</span>
            <span class="text-gray-500">
              {new Date(doc.uploaded_at as string).toLocaleDateString()}
            </span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <!-- Workflow History -->
  {#if workflowHistory && workflowHistory.length > 0}
    <section class="rounded-lg border border-gray-200 bg-white p-6">
      <h3 class="text-lg font-semibold text-gray-900">Activity</h3>
      <div class="mt-4 space-y-0">
        {#each workflowHistory as entry, i}
          {@const isLast = i === workflowHistory.length - 1}
          <div class="relative flex gap-4 pb-6">
            {#if !isLast}
              <div class="absolute left-[11px] top-6 h-full w-0.5 bg-gray-200"></div>
            {/if}
            <div class="relative z-10 mt-1 flex-shrink-0">
              <div class="h-6 w-6 rounded-full border-2 {isLast ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'}"></div>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-baseline justify-between gap-2">
                <p class="text-sm font-medium text-gray-900">{entry.to_state?.label ?? 'State Change'}</p>
                <p class="text-xs text-gray-500 flex-shrink-0">{formatDate(entry.transitioned_at)}</p>
              </div>
              <p class="mt-0.5 text-xs text-gray-500">{triggerLabel(entry.trigger_type)}</p>
              {#if entry.comment}
                <div class="mt-2 rounded bg-gray-50 p-3 text-sm text-gray-700">
                  {entry.comment}
                </div>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <div>
    <a href="/dashboard" class="text-sm font-medium text-brand-600 hover:text-brand-700">
      &larr; Back to Dashboard
    </a>
  </div>
</div>

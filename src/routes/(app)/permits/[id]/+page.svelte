<script lang="ts">
  import StatusBadge from '$lib/components/StatusBadge.svelte';

  let { data } = $props();

  const permit = $derived(data.permit);
  const documents = $derived(data.documents);
  const justSubmitted = $derived(data.justSubmitted);

  const refNumber = $derived(permit.reference_number as string);
  const status = $derived(permit.current_status as string);
  const submittedAt = $derived(permit.submitted_at ? new Date(permit.submitted_at as string).toLocaleString() : null);
</script>

<div class="mx-auto max-w-2xl space-y-6">
  {#if justSubmitted}
    <div class="rounded-lg border border-green-200 bg-green-50 p-4">
      <p class="font-medium text-green-800">Your permit application has been submitted.</p>
      <p class="mt-1 text-sm text-green-700">Reference number: <strong>{refNumber}</strong></p>
      <p class="mt-1 text-sm text-green-700">You will be notified when the review is complete.</p>
    </div>
  {/if}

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

  <div>
    <a href="/dashboard" class="text-sm font-medium text-brand-600 hover:text-brand-700">
      &larr; Back to Dashboard
    </a>
  </div>
</div>

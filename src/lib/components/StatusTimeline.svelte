<script lang="ts">
  let { statusHistory }: { statusHistory: Array<Record<string, unknown>> } = $props();

  const statusLabels: Record<string, string> = {
    submitted: 'Application Submitted',
    processing: 'Analysis Started',
    analysis_failed: 'Analysis Error',
    pending_review: 'Under DEQ Review',
    awaiting_applicant_response: 'Additional Information Requested',
    approved: 'Permit Approved',
    denied: 'Permit Denied',
  };

  function actorLabel(actorType: string): string {
    if (actorType === 'applicant') return 'You';
    if (actorType === 'staff') return 'DEQ Reviewer';
    return 'System';
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleString();
  }
</script>

<div class="space-y-0">
  {#each statusHistory as entry, i}
    {@const isLast = i === statusHistory.length - 1}
    {@const label = statusLabels[entry.to_status as string] ?? String(entry.to_status)}
    <div class="relative flex gap-4 pb-6">
      <!-- Vertical line -->
      {#if !isLast}
        <div class="absolute left-[11px] top-6 h-full w-0.5 bg-gray-200"></div>
      {/if}

      <!-- Dot -->
      <div class="relative z-10 mt-1 flex-shrink-0">
        <div class="h-6 w-6 rounded-full border-2 {isLast ? 'border-brand-600 bg-brand-600' : 'border-gray-300 bg-white'}"></div>
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex items-baseline justify-between gap-2">
          <p class="text-sm font-medium text-gray-900">{label}</p>
          <p class="text-xs text-gray-500 flex-shrink-0">{formatDate(entry.transitioned_at as string)}</p>
        </div>
        <p class="mt-0.5 text-xs text-gray-500">{actorLabel(entry.actor_type as string)}</p>
        {#if entry.notes}
          <div class="mt-2 rounded bg-gray-50 p-3 text-sm text-gray-700">
            {entry.notes}
          </div>
        {/if}
      </div>
    </div>
  {/each}
</div>

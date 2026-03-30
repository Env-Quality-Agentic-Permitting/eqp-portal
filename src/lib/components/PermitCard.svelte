<script lang="ts">
  import StatusBadge from './StatusBadge.svelte';
  import type { Permit } from '$lib/types';

  let { permit }: { permit: Permit } = $props();

  const refNumber = $derived(permit.reference_number);
  const currentState = $derived(permit.current_state);
  const stateLabel = $derived(currentState?.label ?? 'Unknown');
  const stateType = $derived(currentState?.state_type ?? 'active');
  const permitTypeName = $derived(permit.permit_type?.name ?? permit.permit_type_code);
  const jurisdiction = $derived(permit.jurisdiction_code);
  const submittedAt = $derived(
    permit.submitted_at ? new Date(permit.submitted_at).toLocaleDateString() : null
  );
</script>

<a
  href="/permits/{permit.id}"
  class="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-brand-300 hover:shadow transition-all"
>
  <div class="flex items-start justify-between">
    <div>
      <p class="font-semibold text-gray-900">{refNumber}</p>
      <p class="mt-1 text-sm text-gray-600">{permitTypeName}</p>
      {#if submittedAt}
        <p class="text-sm text-gray-500">{jurisdiction} &middot; {submittedAt}</p>
      {:else}
        <p class="text-sm text-gray-500">{jurisdiction}</p>
      {/if}
    </div>
    <StatusBadge {stateLabel} {stateType} />
  </div>
</a>

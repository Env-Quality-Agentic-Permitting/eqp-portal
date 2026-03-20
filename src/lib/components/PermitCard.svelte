<script lang="ts">
  import StatusBadge from './StatusBadge.svelte';

  let { permit }: { permit: Record<string, unknown> } = $props();

  const refNumber = $derived(permit.reference_number as string);
  const status = $derived(permit.current_status as string);
  const permitType = $derived(permit.permit_type_code === 'air_quality_minor_source' ? 'Air Quality Minor Source' : String(permit.permit_type_code));
  const jurisdiction = $derived(permit.jurisdiction_code as string);
  const submittedAt = $derived(permit.submitted_at ? new Date(permit.submitted_at as string).toLocaleDateString() : 'Draft');
</script>

<a
  href="/permits/{permit.id}"
  class="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-brand-300 hover:shadow transition-all"
>
  <div class="flex items-start justify-between">
    <div>
      <p class="font-semibold text-gray-900">{refNumber || 'Draft'}</p>
      <p class="mt-1 text-sm text-gray-600">{permitType}</p>
      <p class="text-sm text-gray-500">{jurisdiction} &middot; {submittedAt}</p>
    </div>
    <StatusBadge {status} />
  </div>
</a>

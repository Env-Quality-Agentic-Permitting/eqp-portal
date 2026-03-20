<script lang="ts">
  let { status }: { status: string } = $props();

  const statusConfig: Record<string, { label: string; classes: string }> = {
    draft: { label: 'Draft', classes: 'bg-gray-100 text-gray-700' },
    submitted: { label: 'Submitted', classes: 'bg-blue-100 text-blue-700' },
    processing: { label: 'Processing', classes: 'bg-blue-100 text-blue-700 animate-pulse' },
    analysis_failed: { label: 'Analysis Failed', classes: 'bg-red-100 text-red-700' },
    pending_review: { label: 'Pending Review', classes: 'bg-yellow-100 text-yellow-700' },
    awaiting_applicant_response: { label: 'Info Requested', classes: 'bg-orange-100 text-orange-700' },
    approved: { label: 'Approved', classes: 'bg-green-100 text-green-700' },
    denied: { label: 'Denied', classes: 'bg-red-100 text-red-700' },
  };

  const config = $derived(statusConfig[status] ?? { label: status, classes: 'bg-gray-100 text-gray-700' });
</script>

<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {config.classes}">
  {config.label}
</span>

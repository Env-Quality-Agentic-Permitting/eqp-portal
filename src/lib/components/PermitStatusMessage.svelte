<script lang="ts">
  let { status }: { status: string } = $props();

  const messages: Record<string, { text: string; type: 'info' | 'warning' | 'success' | 'error' }> = {
    draft: { text: 'This application is in draft. Upload your documents and submit when ready.', type: 'info' },
    submitted: { text: 'Your application has been submitted and is queued for analysis.', type: 'info' },
    processing: { text: 'Our system is currently analyzing your application. This usually takes a few minutes.', type: 'info' },
    analysis_failed: { text: 'There was a problem analyzing your application. Our team has been notified and will review it manually.', type: 'error' },
    pending_review: { text: 'Your application is being reviewed by a DEQ staff member.', type: 'info' },
    awaiting_applicant_response: { text: 'A reviewer has requested additional information. Please see the reviewer\'s note below and provide the requested materials.', type: 'warning' },
    approved: { text: 'Your permit application has been approved.', type: 'success' },
    denied: { text: 'Your permit application has been denied. Please see the reviewer\'s note below for details.', type: 'error' },
  };

  const msg = $derived(messages[status] ?? { text: `Status: ${status}`, type: 'info' });

  const colorClasses: Record<string, string> = {
    info: 'border-blue-200 bg-blue-50 text-blue-800',
    warning: 'border-orange-200 bg-orange-50 text-orange-800',
    success: 'border-green-200 bg-green-50 text-green-800',
    error: 'border-red-200 bg-red-50 text-red-800',
  };
</script>

<div class="rounded-lg border p-4 {colorClasses[msg.type]}">
  <p class="text-sm font-medium">{msg.text}</p>
</div>

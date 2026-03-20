<script lang="ts">
  let { reports }: { reports: Array<Record<string, unknown>> } = $props();

  // Show the most recent report only
  const latestReport = $derived(reports.length > 0 ? reports[0] : null);
  const isResubmission = $derived(latestReport && (latestReport.submission_round as number) > 1);
  const flags = $derived(
    (latestReport?.compliance_flags as Array<Record<string, unknown>> | undefined) ?? []
  );

  function severityColor(severity: string): string {
    if (severity === 'critical') return 'text-red-700 bg-red-50 border-red-200';
    if (severity === 'warning') return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-blue-700 bg-blue-50 border-blue-200';
  }

  function severityLabel(severity: string): string {
    if (severity === 'critical') return 'Action Required';
    if (severity === 'warning') return 'Attention';
    return 'Note';
  }
</script>

{#if latestReport}
  <section class="rounded-lg border border-gray-200 bg-white p-6">
    <h3 class="text-lg font-semibold text-gray-900">Application Analysis</h3>

    {#if isResubmission}
      <p class="mt-1 text-xs text-gray-500">
        Analysis updated after your resubmission (Round {latestReport.submission_round})
      </p>
    {/if}

    <!-- Summary -->
    <div class="mt-4">
      <p class="text-sm text-gray-700 leading-relaxed">{latestReport.summary_text}</p>
    </div>

    <!-- Completeness Assessment -->
    {#if latestReport.completeness_assessment}
      <div class="mt-4">
        <h4 class="text-sm font-medium text-gray-900">Completeness Assessment</h4>
        <p class="mt-1 text-sm text-gray-600">{latestReport.completeness_assessment}</p>
      </div>
    {/if}

    <!-- Compliance Flags (simplified for applicant) -->
    {#if flags.length > 0}
      <div class="mt-4">
        <h4 class="text-sm font-medium text-gray-900">Items Identified</h4>
        <ul class="mt-2 space-y-2">
          {#each flags as flag}
            <li class="rounded border p-3 text-sm {severityColor(flag.severity as string)}">
              <span class="font-medium">{severityLabel(flag.severity as string)}:</span>
              {flag.description}
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  </section>
{/if}

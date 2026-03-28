<script lang="ts">
  /**
   * Permit type selection page — applicant chooses which permit to apply for.
   * Lists all active permit types for this jurisdiction, grouped by category.
   */
  let { data } = $props();

  const permitTypes = $derived(data.permitTypes as Array<Record<string, unknown>>);
  const jurisdiction = $derived(data.jurisdiction as Record<string, unknown> | null);

  // Group permit types by category
  const grouped = $derived(() => {
    const groups: Record<string, Array<Record<string, unknown>>> = {};
    for (const pt of permitTypes) {
      const cat = (pt.category as string) ?? 'other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(pt);
    }
    return groups;
  });

  const categoryLabels: Record<string, string> = {
    air_quality: 'Air Quality',
    water_quality: 'Water Quality',
    mining: 'Mining',
    waste_management: 'Waste Management',
    underground_storage_tanks: 'Underground Storage Tanks',
    asbestos: 'Asbestos',
    subdivision: 'Subdivision Review',
    energy: 'Energy',
    open_burning: 'Open Burning',
    other: 'Other',
  };

  const categoryIcons: Record<string, string> = {
    air_quality: '💨',
    water_quality: '💧',
    mining: '⛏️',
    waste_management: '🗑️',
    underground_storage_tanks: '⛽',
    asbestos: '🏗️',
    subdivision: '🏘️',
    energy: '⚡',
    open_burning: '🔥',
    other: '📋',
  };
</script>

<div class="mx-auto max-w-3xl space-y-8">
  <div>
    <h2 class="text-2xl font-bold text-gray-900">Apply for a Permit</h2>
    {#if jurisdiction}
      <p class="mt-1 text-sm text-gray-600">
        {jurisdiction.agency_name} — Select the permit type for your application.
      </p>
    {/if}
  </div>

  {#if permitTypes.length === 0}
    <div class="rounded border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-700">
      No permit types are currently available. Please contact the agency for assistance.
    </div>
  {:else}
    {#each Object.entries(grouped()) as [category, types]}
      <div>
        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <span>{categoryIcons[category] ?? '📋'}</span>
          {categoryLabels[category] ?? category.replace(/_/g, ' ')}
        </h3>
        <div class="mt-3 grid grid-cols-1 gap-3">
          {#each types as pt}
            <a
              href="/apply/{pt.id}"
              class="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div class="flex items-start justify-between">
                <div>
                  <h4 class="text-sm font-semibold text-gray-900">{pt.name}</h4>
                  {#if pt.description}
                    <p class="mt-1 text-xs text-gray-500">{pt.description}</p>
                  {/if}
                  <div class="mt-2 flex items-center gap-3 text-xs text-gray-400">
                    {#if pt.division}
                      <span>{pt.division}</span>
                    {/if}
                    {#if pt.bureau}
                      <span>• {pt.bureau}</span>
                    {/if}
                  </div>
                </div>
                <span class="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                  {pt.short_code}
                </span>
              </div>
            </a>
          {/each}
        </div>
      </div>
    {/each}
  {/if}

  <!-- Link to legacy flow -->
  <div class="border-t border-gray-200 pt-4">
    <a href="/permits/new" class="text-sm text-gray-500 hover:text-gray-700">
      &larr; Use legacy application form
    </a>
  </div>
</div>

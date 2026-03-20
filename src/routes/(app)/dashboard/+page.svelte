<script lang="ts">
  import PermitCard from '$lib/components/PermitCard.svelte';

  let { data } = $props();

  const filter = $derived(data.filter || 'all');

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h2 class="text-2xl font-bold text-gray-900">My Permits</h2>
    <a
      href="/permits/new"
      class="rounded bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
    >
      New Permit Application
    </a>
  </div>

  <!-- Filter Tabs -->
  <div class="flex gap-1 rounded-lg bg-gray-100 p-1">
    {#each tabs as tab}
      <a
        href="/dashboard?filter={tab.key}"
        class="flex-1 rounded-md px-3 py-2 text-center text-sm font-medium transition-colors {
          filter === tab.key
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }"
      >
        {tab.label}
      </a>
    {/each}
  </div>

  {#if data.permits.length === 0}
    <div class="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
      {#if filter === 'all'}
        <p class="text-gray-500">You have no permit applications yet.</p>
        <p class="mt-2 text-sm text-gray-400">
          Click "New Permit Application" to get started.
        </p>
      {:else if filter === 'active'}
        <p class="text-gray-500">No active permits.</p>
      {:else}
        <p class="text-gray-500">No completed permits.</p>
      {/if}
    </div>
  {:else}
    <div class="space-y-3">
      {#each data.permits as permit}
        <PermitCard {permit} />
      {/each}
    </div>
  {/if}
</div>

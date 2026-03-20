<script lang="ts">
  import PermitCard from '$lib/components/PermitCard.svelte';

  let { data } = $props();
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

  {#if data.permits.length === 0}
    <div class="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
      <p class="text-gray-500">You have no permit applications yet.</p>
      <p class="mt-2 text-sm text-gray-400">
        Click "New Permit Application" to get started.
      </p>
    </div>
  {:else}
    <div class="space-y-3">
      {#each data.permits as permit}
        <PermitCard {permit} />
      {/each}
    </div>
  {/if}
</div>

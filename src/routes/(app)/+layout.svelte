<script lang="ts">
  import { page } from '$app/stores';
  import Toast from '$lib/components/Toast.svelte';

  let { children } = $props();

  const profile = $derived($page.data?.profile as { full_name?: string; organization_name?: string } | null);
  const displayName = $derived(profile?.full_name ?? 'User');
  const orgName = $derived(profile?.organization_name);
</script>

<div class="flex min-h-screen flex-col bg-gray-50">
  <!-- Header -->
  <header class="border-b border-gray-200 bg-white shadow-sm">
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
      <div class="flex items-center gap-4">
        <h1 class="text-lg font-semibold text-gray-900">EQP Permitting</h1>
        <nav aria-label="Main navigation" class="hidden sm:flex sm:gap-4">
          <a
            href="/dashboard"
            class="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Dashboard
          </a>
          <a
            href="/apply"
            class="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Apply for Permit
          </a>
          <a
            href="/profile"
            class="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Profile
          </a>
        </nav>
      </div>

      <div class="flex items-center gap-4">
        <div class="text-right text-sm">
          <p class="font-medium text-gray-900">{displayName}</p>
          {#if orgName}
            <p class="text-gray-500">{orgName}</p>
          {/if}
        </div>
        <form method="POST" action="/logout">
          <button
            type="submit"
            class="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  </header>

  <!-- Main content -->
  <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
    {@render children()}
  </main>

  <!-- Footer -->
  <footer class="border-t border-gray-200 bg-white">
    <div class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <p class="text-center text-xs text-gray-400">
        Montana Department of Environmental Quality
      </p>
    </div>
  </footer>
</div>

<Toast />

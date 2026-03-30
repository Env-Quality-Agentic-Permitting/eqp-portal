<script lang="ts">
  import { page } from '$app/stores';

  const status = $derived($page.status);
  const message = $derived($page.error?.message ?? 'An unexpected error occurred.');
</script>

<div class="flex min-h-screen items-center justify-center bg-gray-50">
  <div class="mx-auto max-w-md text-center">
    <p class="text-6xl font-bold text-gray-300">{status}</p>
    <h1 class="mt-4 text-xl font-semibold text-gray-900">
      {#if status === 404}
        Page Not Found
      {:else if status === 401}
        Unauthorized
      {:else if status === 500}
        Server Error
      {:else}
        Something Went Wrong
      {/if}
    </h1>
    <p class="mt-2 text-sm text-gray-600">{message}</p>
    <div class="mt-6 flex items-center justify-center gap-4">
      <a
        href="/dashboard"
        class="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
      >
        Go to Dashboard
      </a>
      <a
        href="/apply"
        class="text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        Apply for Permit
      </a>
    </div>
  </div>
</div>

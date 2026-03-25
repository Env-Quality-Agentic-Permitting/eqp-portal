<script lang="ts">
  import { page } from '$app/stores';

  let { form } = $props();

  const errorParam = $derived($page.url.searchParams.get('error'));

  const errorMessages: Record<string, string> = {
    no_session: 'Your session has expired. Please sign in again.',
  };

  const sessionError = $derived(errorParam ? errorMessages[errorParam] ?? null : null);
</script>

<div class="flex min-h-screen items-center justify-center bg-gray-50">
  <div class="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow">
    <div>
      <h1 class="text-center text-2xl font-bold text-gray-900">EQP Permitting</h1>
      <p class="mt-2 text-center text-sm text-gray-600">Sign in to your account</p>
    </div>

    {#if sessionError}
      <div class="rounded border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-700">
        {sessionError}
      </div>
    {/if}

    {#if form?.error}
      <div class="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {form.error}
      </div>
    {/if}

    <form method="POST" class="space-y-6">
      <div>
        <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value={form?.email ?? ''}
          required
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div>
        <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          required
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <button
        type="submit"
        class="w-full rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
      >
        Sign In
      </button>
    </form>

    <p class="text-center text-sm text-gray-600">
      Don't have an account?
      <a href="/signup" class="font-medium text-brand-600 hover:text-brand-700">Register here</a>
    </p>
  </div>
</div>

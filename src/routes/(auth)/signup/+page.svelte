<script lang="ts">
  let { form } = $props();

  const orgTypes = [
    { value: 'engineering_firm', label: 'Engineering Firm' },
    { value: 'business', label: 'Business' },
    { value: 'individual', label: 'Individual' },
    { value: 'municipality', label: 'Municipality' },
    { value: 'tribal_entity', label: 'Tribal Entity' },
    { value: 'other', label: 'Other' },
  ];

  function getError(field: string): string | undefined {
    return form?.errors?.find((e: { field: string }) => e.field === field)?.message;
  }
</script>

<div class="flex min-h-screen items-center justify-center bg-gray-50 py-12">
  <div class="w-full max-w-lg space-y-8 rounded-lg bg-white p-8 shadow">
    <div>
      <h1 class="text-center text-2xl font-bold text-gray-900">EQP Permitting</h1>
      <p class="mt-2 text-center text-sm text-gray-600">Create your applicant account</p>
    </div>

    <form method="POST" class="space-y-5">
      <div>
        <label for="full_name" class="block text-sm font-medium text-gray-700">Full Name *</label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          value={form?.values?.full_name ?? ''}
          required
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
        {#if getError('full_name')}
          <p class="mt-1 text-sm text-red-600">{getError('full_name')}</p>
        {/if}
      </div>

      <div>
        <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={form?.values?.email ?? ''}
          required
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
        {#if getError('email')}
          <p class="mt-1 text-sm text-red-600">{getError('email')}</p>
        {/if}
      </div>

      <div>
        <label for="password" class="block text-sm font-medium text-gray-700">Password *</label>
        <input
          type="password"
          id="password"
          name="password"
          required
          minlength="8"
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
        {#if getError('password')}
          <p class="mt-1 text-sm text-red-600">{getError('password')}</p>
        {/if}
        <p class="mt-1 text-xs text-gray-500">Minimum 8 characters</p>
      </div>

      <div>
        <label for="organization_name" class="block text-sm font-medium text-gray-700">Organization Name</label>
        <input
          type="text"
          id="organization_name"
          name="organization_name"
          value={form?.values?.organization_name ?? ''}
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div>
        <label for="organization_type" class="block text-sm font-medium text-gray-700">Organization Type *</label>
        <select
          id="organization_type"
          name="organization_type"
          required
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        >
          <option value="">Select type...</option>
          {#each orgTypes as { value, label }}
            <option {value} selected={form?.values?.organization_type === value}>{label}</option>
          {/each}
        </select>
        {#if getError('organization_type')}
          <p class="mt-1 text-sm text-red-600">{getError('organization_type')}</p>
        {/if}
      </div>

      <div>
        <label for="phone" class="block text-sm font-medium text-gray-700">Phone</label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={form?.values?.phone ?? ''}
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div>
        <label for="mailing_address" class="block text-sm font-medium text-gray-700">Mailing Address</label>
        <textarea
          id="mailing_address"
          name="mailing_address"
          rows="2"
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        >{form?.values?.mailing_address ?? ''}</textarea>
      </div>

      <button
        type="submit"
        class="w-full rounded bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
      >
        Create Account
      </button>
    </form>

    <p class="text-center text-sm text-gray-600">
      Already have an account?
      <a href="/login" class="font-medium text-brand-600 hover:text-brand-700">Sign in</a>
    </p>
  </div>
</div>

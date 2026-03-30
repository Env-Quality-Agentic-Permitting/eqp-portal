<script lang="ts">
  let { data, form } = $props();

  import type { UserProfile } from '$lib/types';

  const profile = $derived(data.profile as UserProfile | null);

  const orgTypes = [
    { value: 'engineering_firm', label: 'Engineering Firm' },
    { value: 'business', label: 'Business' },
    { value: 'individual', label: 'Individual' },
    { value: 'municipality', label: 'Municipality' },
    { value: 'tribal_entity', label: 'Tribal Entity' },
    { value: 'other', label: 'Other' },
  ];
</script>

<div class="mx-auto max-w-2xl space-y-6">
  <h2 class="text-2xl font-bold text-gray-900">My Profile</h2>

  {#if data.updated}
    <div class="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
      Your profile has been updated.
    </div>
  {/if}

  {#if form?.error}
    <div class="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {form.error}
    </div>
  {/if}

  {#if profile}
    <form method="POST" class="space-y-5 rounded-lg border border-gray-200 bg-white p-6">
      <div>
        <label for="full_name" class="block text-sm font-medium text-gray-700">Full Name</label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          value={profile.full_name ?? ''}
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div>
        <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          id="email"
          value={profile.email ?? ''}
          disabled
          class="mt-1 block w-full rounded border border-gray-200 bg-gray-50 px-3 py-2 text-gray-500"
        />
        <p class="mt-1 text-xs text-gray-400">Email cannot be changed here.</p>
      </div>

      <div>
        <label for="organization_name" class="block text-sm font-medium text-gray-700">Organization Name</label>
        <input
          type="text"
          id="organization_name"
          name="organization_name"
          value={profile.organization_name ?? ''}
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>

      <div>
        <label for="organization_type" class="block text-sm font-medium text-gray-700">Organization Type</label>
        <select
          id="organization_type"
          name="organization_type"
          class="mt-1 block w-full rounded border border-gray-300 px-3 py-2 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        >
          {#each orgTypes as { value, label }}
            <option {value} selected={profile.organization_type === value}>{label}</option>
          {/each}
        </select>
      </div>

      <div>
        <label for="phone" class="block text-sm font-medium text-gray-700">Phone</label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={profile.phone ?? ''}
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
        >{profile.mailing_address ?? ''}</textarea>
      </div>

      <div class="flex items-center justify-between pt-2">
        <a href="/dashboard" class="text-sm text-brand-600 hover:text-brand-700">Back to Dashboard</a>
        <button
          type="submit"
          class="rounded bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2"
        >
          Save Changes
        </button>
      </div>
    </form>
  {/if}
</div>

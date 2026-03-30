<script lang="ts">
  import { DynamicForm } from '$lib/components/forms';

  let { data, form } = $props();

  const permitType = $derived(data.permitType as Record<string, unknown>);
  const formSchema = $derived(data.formSchema);
  const feeInfo = $derived(data.feeInfo as Record<string, unknown> | null);

  let applicationData = $state<Record<string, unknown>>({});

  function handleFormChange(formData: Record<string, unknown>) {
    applicationData = formData;
  }

  function handleFormSubmit(formData: Record<string, unknown>) {
    applicationData = formData;
    const hiddenForm = document.getElementById('submit-form') as HTMLFormElement;
    const dataInput = hiddenForm.querySelector('[name="application_data"]') as HTMLInputElement;
    const intentInput = hiddenForm.querySelector('[name="intent_statement"]') as HTMLInputElement;
    dataInput.value = JSON.stringify(formData);
    intentInput.value = `Application for ${permitType.name}`;
    hiddenForm.requestSubmit();
  }
</script>

<div class="mx-auto max-w-4xl space-y-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <a href="/apply" class="text-sm text-gray-500 hover:text-gray-700">&larr; Back to Permit Types</a>
      <h2 class="mt-2 text-2xl font-bold text-gray-900">{permitType.name}</h2>
      {#if permitType.description}
        <p class="mt-1 text-sm text-gray-600">{permitType.description}</p>
      {/if}
    </div>
    <span class="rounded bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
      {permitType.short_code}
    </span>
  </div>

  <!-- Fee info -->
  {#if feeInfo}
    <div class="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-sm font-medium text-blue-800">Application Fee</h3>
          <p class="text-xs text-blue-600">{feeInfo.breakdown}</p>
        </div>
        <span class="text-lg font-bold text-blue-900">${(feeInfo.amount as number).toLocaleString()}</span>
      </div>
    </div>
  {/if}

  <!-- Error display -->
  {#if form?.error}
    <div class="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {form.error}
    </div>
  {/if}

  <!-- Dynamic form or unavailable message -->
  {#if formSchema}
    <DynamicForm
      schema={formSchema as any}
      initialData={applicationData}
      onsubmit={handleFormSubmit}
      onsave={handleFormChange}
    />
  {:else}
    <div class="rounded-lg border border-yellow-200 bg-yellow-50 p-8 text-center">
      <h3 class="text-lg font-semibold text-yellow-800">Application Not Yet Available</h3>
      <p class="mt-2 text-sm text-yellow-700">
        The electronic application form for this permit type is currently being developed.
        Please contact the agency directly for application instructions.
      </p>
      <a
        href="/apply"
        class="mt-4 inline-block rounded-md bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-500"
      >
        Back to Permit Types
      </a>
    </div>
  {/if}
</div>

<!-- Hidden form for server submission -->
<form id="submit-form" method="POST" action="?/submit" class="hidden">
  <input type="hidden" name="application_data" value="" />
  <input type="hidden" name="intent_statement" value="" />
</form>

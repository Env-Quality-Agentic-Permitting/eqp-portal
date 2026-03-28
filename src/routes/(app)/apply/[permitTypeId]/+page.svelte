<script lang="ts">
  /**
   * Workflow application page — renders the dynamic form for the selected permit type.
   */
  import { DynamicForm } from '$lib/components/forms';

  let { data, form } = $props();

  const permitType = $derived(data.permitType as Record<string, unknown>);
  const formSchema = $derived(data.formSchema as Record<string, unknown> | null);
  const feeInfo = $derived(data.feeInfo as Record<string, unknown> | null);

  // Collect form data for submission
  let applicationData = $state<Record<string, unknown>>({});
  let intentStatement = $state('');

  function handleFormChange(formData: Record<string, unknown>) {
    applicationData = formData;
  }

  function handleFormSubmit(formData: Record<string, unknown>) {
    applicationData = formData;
    // Submit via hidden form
    const hiddenForm = document.getElementById('submit-form') as HTMLFormElement;
    const dataInput = hiddenForm.querySelector('[name="application_data"]') as HTMLInputElement;
    const intentInput = hiddenForm.querySelector('[name="intent_statement"]') as HTMLInputElement;
    dataInput.value = JSON.stringify(formData);
    intentInput.value = intentStatement || `Application for ${permitType.name}`;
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

  <!-- Dynamic form (if schema available) or basic form -->
  {#if formSchema}
    <DynamicForm
      schema={formSchema}
      initialData={applicationData}
      onsubmit={handleFormSubmit}
      onsave={handleFormChange}
    />
  {:else}
    <!-- Fallback: basic intent statement form -->
    <div class="rounded-lg border border-gray-200 bg-white p-6 space-y-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">Application Details</h3>
        <p class="mt-1 text-sm text-gray-500">
          A detailed application form is not yet available for this permit type.
          Please describe your project below.
        </p>
      </div>

      <div>
        <label for="intent" class="block text-sm font-medium text-gray-700">
          Project Description <span class="text-red-500">*</span>
        </label>
        <textarea
          id="intent"
          bind:value={intentStatement}
          rows="6"
          placeholder="Describe the activity or project for which you are seeking a permit. Include location, scope, timeline, and any relevant details. (Minimum 20 characters)"
          class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-600 sm:text-sm"
        ></textarea>
        <p class="mt-1 text-xs text-gray-400 text-right">
          {intentStatement.trim().length} characters (minimum 20)
        </p>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          disabled={intentStatement.trim().length < 20}
          onclick={() => handleFormSubmit({ _basic_submission: true, intent_statement: intentStatement })}
          class="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Submit Application
        </button>
      </div>
    </div>
  {/if}
</div>

<!-- Hidden form for server submission -->
<form id="submit-form" method="POST" action="?/submit" class="hidden">
  <input type="hidden" name="application_data" value="" />
  <input type="hidden" name="intent_statement" value="" />
</form>

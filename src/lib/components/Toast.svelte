<script lang="ts">
  import { toasts } from '$lib/stores/toast';

  let items = $derived($toasts);
</script>

{#if items.length > 0}
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
    {#each items as toast (toast.id)}
      <div
        class="flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg {
          toast.type === 'error' ? 'border-red-200 bg-red-50 text-red-800' :
          toast.type === 'success' ? 'border-green-200 bg-green-50 text-green-800' :
          'border-blue-200 bg-blue-50 text-blue-800'
        }"
      >
        <div class="flex-1 text-sm">
          <p>{toast.message}</p>
          {#if toast.requestId}
            <p class="mt-1 text-xs opacity-75">Reference ID: {toast.requestId}</p>
          {/if}
        </div>
        <button
          onclick={() => toasts.remove(toast.id)}
          class="text-current opacity-50 hover:opacity-100"
        >
          &times;
        </button>
      </div>
    {/each}
  </div>
{/if}

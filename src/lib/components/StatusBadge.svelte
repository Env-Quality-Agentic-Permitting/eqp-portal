<script lang="ts">
  interface Props {
    stateLabel: string;
    stateType?: string | null;
  }

  let { stateLabel, stateType = null }: Props = $props();

  const typeClasses: Record<string, string> = {
    initial: 'bg-gray-100 text-gray-700',
    active: 'bg-blue-100 text-blue-700',
    decision: 'bg-yellow-100 text-yellow-800',
    waiting: 'bg-orange-100 text-orange-700',
    terminal_approved: 'bg-green-100 text-green-700',
    terminal_denied: 'bg-red-100 text-red-700',
    terminal: 'bg-green-100 text-green-700',
  };

  const classes = $derived(
    (stateType && typeClasses[stateType]) || 'bg-purple-100 text-purple-700'
  );
</script>

<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {classes}">
  {stateLabel}
</span>

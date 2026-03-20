import { writable } from 'svelte/store';

interface ToastItem {
  id: string;
  message: string;
  type: 'error' | 'success' | 'info';
  requestId?: string;
}

function createToastStore() {
  const { subscribe, update } = writable<ToastItem[]>([]);

  return {
    subscribe,
    add(message: string, type: ToastItem['type'] = 'info', requestId?: string) {
      const id = crypto.randomUUID();
      update((items) => [...items, { id, message, type, requestId }]);

      // Auto-dismiss after 5s unless it has a requestId (error reference)
      if (!requestId) {
        setTimeout(() => {
          update((items) => items.filter((t) => t.id !== id));
        }, 5000);
      }
    },
    remove(id: string) {
      update((items) => items.filter((t) => t.id !== id));
    },
  };
}

export const toasts = createToastStore();

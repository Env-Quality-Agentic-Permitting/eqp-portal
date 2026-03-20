<script lang="ts">
  import { toasts } from '$lib/stores/toast';

  let {
    permitId,
    submissionRound = 1,
    onUploadComplete,
  }: {
    permitId: string;
    submissionRound?: number;
    onUploadComplete: (doc: { filename: string; storage_path: string; size_bytes: number }) => void;
  } = $props();

  let uploading = $state(false);
  let error = $state('');
  let uploadedFiles = $state<Array<{ filename: string; size_bytes: number }>>([]);

  const MAX_SIZE = 52428800; // 50MB

  async function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    error = '';

    if (file.type !== 'application/pdf') {
      error = 'Only PDF files are accepted.';
      input.value = '';
      return;
    }

    if (file.size > MAX_SIZE) {
      error = 'File size must not exceed 50MB.';
      input.value = '';
      return;
    }

    uploading = true;

    try {
      // Step 1: Get presigned URL
      const urlRes = await fetch('/api/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permitId,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          submissionRound,
        }),
      });

      if (!urlRes.ok) {
        const data = await urlRes.json();
        throw new Error(data.error || 'Failed to get upload URL');
      }

      const { uploadUrl, storagePath } = await urlRes.json();

      // Step 2: Upload directly to Supabase Storage
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/pdf' },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to upload file to storage');
      }

      // Step 3: Confirm upload
      const confirmRes = await fetch('/api/upload-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permitId,
          storagePath,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          submissionRound,
        }),
      });

      if (!confirmRes.ok) {
        const data = await confirmRes.json();
        throw new Error(data.error || 'Failed to confirm upload');
      }

      uploadedFiles = [...uploadedFiles, { filename: file.name, size_bytes: file.size }];
      onUploadComplete({ filename: file.name, storage_path: storagePath, size_bytes: file.size });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      error = msg;
      toasts.add(msg, 'error');
    } finally {
      uploading = false;
      input.value = '';
    }
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
</script>

<div class="space-y-3">
  <div>
    <label
      class="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-8 hover:border-brand-400 transition-colors {uploading ? 'opacity-50 pointer-events-none' : ''}"
    >
      <div class="text-center">
        {#if uploading}
          <p class="text-sm text-gray-500">Uploading...</p>
        {:else}
          <p class="text-sm font-medium text-brand-600">Click to upload a PDF</p>
          <p class="mt-1 text-xs text-gray-500">PDF only, maximum 50MB</p>
        {/if}
      </div>
      <input
        type="file"
        accept="application/pdf"
        class="hidden"
        onchange={handleFileSelect}
        disabled={uploading}
      />
    </label>
  </div>

  {#if error}
    <p class="text-sm text-red-600">{error}</p>
  {/if}

  {#if uploadedFiles.length > 0}
    <ul class="divide-y divide-gray-100 rounded border border-gray-200">
      {#each uploadedFiles as file}
        <li class="flex items-center justify-between px-3 py-2 text-sm">
          <span class="text-gray-900">{file.filename}</span>
          <span class="text-gray-500">{formatSize(file.size_bytes)}</span>
        </li>
      {/each}
    </ul>
  {/if}
</div>

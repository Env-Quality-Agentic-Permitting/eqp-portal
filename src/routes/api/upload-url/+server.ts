import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const POST: RequestHandler = async ({ request, cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { permitId, filename, mimeType, sizeBytes, submissionRound } = body;

  try {
    const api = createApiClient(session.access_token);
    const result = await api.post<{
      upload_url: string;
      storage_path: string;
      expires_at: string;
    }>(`/v1/permits/${permitId}/documents/upload-url`, {
      filename,
      mime_type: mimeType,
      size_bytes: sizeBytes,
      submission_round: submissionRound,
    });

    // The presigned URL from eqp-api may contain host.docker.internal
    // (when API runs in Docker). Replace with the browser-accessible Supabase URL.
    let uploadUrl = result.upload_url;
    uploadUrl = uploadUrl.replace(
      /https?:\/\/[^/]+/,
      PUBLIC_SUPABASE_URL,
    );

    return json({
      uploadUrl,
      storagePath: result.storage_path,
      expiresAt: result.expires_at,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      return json({ error: err.message }, { status: err.status });
    }
    return json({ error: 'Failed to generate upload URL' }, { status: 500 });
  }
};

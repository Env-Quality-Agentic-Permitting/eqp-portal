import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const POST: RequestHandler = async ({ request, cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { permitId, storagePath, filename, mimeType, sizeBytes, submissionRound } = body;

  try {
    const api = createApiClient(session.access_token);
    const result = await api.post(`/v1/permits/${permitId}/documents/confirm`, {
      storage_path: storagePath,
      filename,
      mime_type: mimeType,
      size_bytes: sizeBytes,
      submission_round: submissionRound,
    });

    return json(result);
  } catch (err) {
    if (err instanceof ApiError) {
      return json({ error: err.message }, { status: err.status });
    }
    return json({ error: 'Failed to confirm upload' }, { status: 500 });
  }
};

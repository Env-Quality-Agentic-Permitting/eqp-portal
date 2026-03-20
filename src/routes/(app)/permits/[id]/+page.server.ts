import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: PageServerLoad = async ({ params, cookies, url }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    error(401, 'Unauthorized');
  }

  const api = createApiClient(session.access_token);

  try {
    const permit = await api.get<Record<string, unknown>>(`/v1/permits/${params.id}`);
    const docsResult = await api.get<{ documents: Array<Record<string, unknown>> }>(`/v1/permits/${params.id}/documents`);

    return {
      permit,
      documents: docsResult.documents,
      justSubmitted: url.searchParams.get('submitted') === 'true',
    };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 404) error(404, 'Permit not found');
      error(err.status, err.message);
    }
    error(500, 'Failed to load permit');
  }
};

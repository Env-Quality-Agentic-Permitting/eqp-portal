import type { PageServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { permits: [] };
  }

  try {
    const api = createApiClient(session.access_token);
    const result = await api.get<{ permits: Array<Record<string, unknown>> }>('/v1/permits');
    // Filter out drafts from the dashboard list
    const permits = result.permits.filter((p) => p.current_status !== 'draft');
    return { permits };
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('Failed to load permits:', err.message);
    }
    return { permits: [] };
  }
};

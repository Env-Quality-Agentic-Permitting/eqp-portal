import type { PageServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

/**
 * Permit type selection page — loads available permit types for this jurisdiction.
 */
export const load: PageServerLoad = async ({ cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { permitTypes: [], jurisdiction: null };
  }

  try {
    const api = createApiClient(session.access_token);

    const [jurisdictionResult, typesResult] = await Promise.all([
      api.get<{ jurisdiction: Record<string, unknown> }>('/v1/jurisdiction'),
      api.get<{ permit_types: Array<Record<string, unknown>> }>('/v1/permit-types'),
    ]);

    return {
      jurisdiction: jurisdictionResult.jurisdiction,
      permitTypes: typesResult.permit_types,
    };
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('Failed to load permit types:', err.message);
    }
    return { permitTypes: [], jurisdiction: null };
  }
};

import type { PageServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

const ACTIVE_STATUSES = ['submitted', 'processing', 'analysis_failed', 'pending_review', 'awaiting_applicant_response', 'workflow_managed'];
const COMPLETED_STATUSES = ['approved', 'denied'];

export const load: PageServerLoad = async ({ cookies, url }) => {
  const filter = url.searchParams.get('filter') || 'all';

  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { permits: [], filter };
  }

  try {
    const api = createApiClient(session.access_token);
    const result = await api.get<{ permits: Array<Record<string, unknown>> }>('/v1/permits');

    // Filter out drafts, then apply tab filter
    let permits = result.permits.filter((p) => p.current_status !== 'draft');

    if (filter === 'active') {
      permits = permits.filter((p) => ACTIVE_STATUSES.includes(p.current_status as string));
    } else if (filter === 'completed') {
      permits = permits.filter((p) => COMPLETED_STATUSES.includes(p.current_status as string));
    }

    return { permits, filter };
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('Failed to load permits:', err.message);
    }
    return { permits: [], filter };
  }
};

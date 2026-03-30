import type { PageServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies, url }) => {
  const filter = url.searchParams.get('filter') || 'all';

  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { permits: [], filter };
  }

  try {
    const api = createApiClient(session.access_token);
    const result = await api.get<{
      data?: { permits: Array<Record<string, unknown>> };
      permits?: Array<Record<string, unknown>>;
    }>('/v1/permits');

    let permits = (result.data?.permits ?? result.permits ?? []) as Array<Record<string, unknown>>;

    if (filter === 'active') {
      permits = permits.filter((p) => {
        const stateType = (p.current_state as Record<string, unknown>)?.state_type as string;
        return ['initial', 'active', 'decision', 'waiting'].includes(stateType);
      });
    } else if (filter === 'completed') {
      permits = permits.filter((p) => {
        const stateType = (p.current_state as Record<string, unknown>)?.state_type as string;
        return stateType?.startsWith('terminal') ?? false;
      });
    }

    return { permits, filter };
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('Failed to load permits:', err.message);
    }
    return { permits: [], filter };
  }
};

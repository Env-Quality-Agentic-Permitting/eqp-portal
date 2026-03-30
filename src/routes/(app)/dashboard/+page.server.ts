import type { PageServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';
import type { Permit } from '$lib/types';

export const load: PageServerLoad = async ({ cookies, url }) => {
  const filter = url.searchParams.get('filter') || 'all';

  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { permits: [] as Permit[], filter };
  }

  try {
    const api = createApiClient(session.access_token);
    const result = await api.get<{
      data?: { permits: Permit[] };
      permits?: Permit[];
    }>('/v1/permits');

    let permits = result.data?.permits ?? result.permits ?? [];

    if (filter === 'active') {
      permits = permits.filter((p) => {
        const stateType = p.current_state?.state_type;
        return stateType ? ['initial', 'active', 'decision', 'waiting'].includes(stateType) : false;
      });
    } else if (filter === 'completed') {
      permits = permits.filter((p) => {
        const stateType = p.current_state?.state_type;
        return stateType?.startsWith('terminal') ?? false;
      });
    }

    return { permits, filter };
  } catch (err) {
    if (err instanceof ApiError) {
      console.error('Failed to load permits:', err.message);
    }
    return { permits: [] as Permit[], filter };
  }
};

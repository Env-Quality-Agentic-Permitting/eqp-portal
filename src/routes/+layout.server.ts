import type { LayoutServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: LayoutServerLoad = async ({ cookies }) => {
  const supabase = createSupabaseServerClient(cookies);

  // Use getUser() instead of getSession() for secure server-side auth
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { session: null, profile: null };
  }

  // Get the session for the access token (needed for API calls)
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { session: null, profile: null };
  }

  try {
    const api = createApiClient(session.access_token);
    const profile = await api.get('/v1/profile');
    return { session: { access_token: session.access_token, user }, profile };
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { session: null, profile: null };
    }
    return { session: { access_token: session.access_token, user }, profile: null };
  }
};

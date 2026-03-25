import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import type { Cookies } from '@sveltejs/kit';

// Server-side: use SUPABASE_URL (host.docker.internal in Docker) if available,
// fall back to PUBLIC_SUPABASE_URL (localhost for local dev)
const serverSupabaseUrl = process.env.SUPABASE_URL || PUBLIC_SUPABASE_URL;

export function createSupabaseServerClient(cookies: Cookies) {
  return createServerClient(serverSupabaseUrl, PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookies.set(name, value, { ...options, path: '/' });
        });
      },
    },
  });
}

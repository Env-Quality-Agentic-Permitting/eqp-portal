import type { Actions } from './$types';
import { redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';

export const actions: Actions = {
  default: async ({ cookies }) => {
    const supabase = createSupabaseServerClient(cookies);
    await supabase.auth.signOut();
    redirect(303, '/login');
  },
};

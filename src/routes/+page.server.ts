import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ parent }) => {
  const { session } = await parent();

  if (session) {
    redirect(302, '/dashboard');
  } else {
    redirect(302, '/login');
  }
};

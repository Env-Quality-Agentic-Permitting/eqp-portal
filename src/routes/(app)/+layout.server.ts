import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ parent, url }) => {
  const { session } = await parent();

  if (!session) {
    redirect(302, `/login?returnTo=${encodeURIComponent(url.pathname)}`);
  }

  return {};
};

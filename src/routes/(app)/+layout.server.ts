import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ parent, url }) => {
  const { session } = await parent();

  if (!session) {
    redirect(302, `/login?error=no_session&returnTo=${encodeURIComponent(url.pathname)}`);
  }

  return {};
};

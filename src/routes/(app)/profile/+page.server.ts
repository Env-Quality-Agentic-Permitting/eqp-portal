import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: PageServerLoad = async ({ parent, url }) => {
  const { profile } = await parent();
  return {
    profile,
    updated: url.searchParams.get('updated') === 'true',
  };
};

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const supabase = createSupabaseServerClient(cookies);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      redirect(302, '/login');
    }

    const formData = await request.formData();
    const fields: Record<string, string> = {};

    const fullName = formData.get('full_name') as string;
    if (fullName?.trim()) fields.full_name = fullName.trim();

    const phone = formData.get('phone') as string;
    if (phone !== null) fields.phone = phone.trim() || '';

    const orgName = formData.get('organization_name') as string;
    if (orgName !== null) fields.organization_name = orgName.trim() || '';

    const orgType = formData.get('organization_type') as string;
    if (orgType?.trim()) fields.organization_type = orgType.trim();

    const mailingAddress = formData.get('mailing_address') as string;
    if (mailingAddress !== null) fields.mailing_address = mailingAddress.trim() || '';

    if (Object.keys(fields).length === 0) {
      return fail(422, { error: 'No fields to update.' });
    }

    const api = createApiClient(session.access_token);
    try {
      await api.patch('/v1/profile', fields);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422 && err.details) {
          const fieldErrors = (err.details as { fields?: Array<{ field: string; message: string }> }).fields ?? [];
          return fail(422, { error: null, fieldErrors, values: fields });
        }
        return fail(err.status, { error: err.message });
      }
      return fail(500, { error: 'An unexpected error occurred.' });
    }

    redirect(303, '/profile?updated=true');
  },
};

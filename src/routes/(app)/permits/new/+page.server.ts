import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect(302, '/login');
  }

  // Create a draft permit immediately
  const api = createApiClient(session.access_token);
  try {
    const permit = await api.post<{ id: string }>('/v1/permits/draft', {
      jurisdiction_code: 'MT',
      permit_type_code: 'air_quality_minor_source',
      permit_type_short: 'AQ',
    });

    return {
      permitId: permit.id,
      jurisdictionCode: 'MT',
      permitType: 'Air Quality Minor Source Permit',
    };
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        permitId: null,
        error: err.message,
        jurisdictionCode: 'MT',
        permitType: 'Air Quality Minor Source Permit',
      };
    }
    throw err;
  }
};

export const actions: Actions = {
  submit: async ({ request, cookies }) => {
    const supabase = createSupabaseServerClient(cookies);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      redirect(302, '/login');
    }

    const formData = await request.formData();
    const permitId = formData.get('permit_id') as string;
    const intentStatement = formData.get('intent_statement') as string;

    if (!intentStatement || intentStatement.trim().length < 20) {
      return fail(422, {
        error: null,
        fieldErrors: { intent_statement: 'Intent statement must be at least 20 characters.' },
        permitId,
        intentStatement,
      });
    }

    const api = createApiClient(session.access_token);
    try {
      await api.post<{ id: string }>(`/v1/permits/${permitId}/submit`, {
        intent_statement: intentStatement.trim(),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422 && err.details) {
          const fields = (err.details as { fields?: Array<{ field: string; message: string }> }).fields ?? [];
          const fieldErrors: Record<string, string> = {};
          for (const f of fields) {
            fieldErrors[f.field] = f.message;
          }
          return fail(422, { error: null, fieldErrors, permitId, intentStatement });
        }
        return fail(err.status, { error: err.message, fieldErrors: {}, permitId, intentStatement });
      }
      return fail(500, { error: 'An unexpected error occurred.', fieldErrors: {}, permitId, intentStatement });
    }

    // Redirect must be outside try/catch — SvelteKit redirect throws a special error
    redirect(303, `/permits/${permitId}?submitted=true`);
  },
};

import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';

/**
 * Workflow application page — loads form schema for the selected permit type
 * and handles form submission via the workflow engine.
 */
export const load: PageServerLoad = async ({ params, cookies }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect(302, '/login');
  }

  const api = createApiClient(session.access_token);

  try {
    // Load permit type with workflow details
    const result = await api.get<{
      permit_type: Record<string, unknown>;
      workflow: Record<string, unknown> | null;
    }>(`/v1/permit-types/${params.permitTypeId}`);

    // Load form schema if linked
    let formSchema = null;
    if (result.permit_type.form_schema_id) {
      try {
        // Form schema is embedded in the permit_type response from the DB
        // For now, load it from Supabase directly via the API
        // The form schema JSON is stored in form_schemas.schema
        const supabaseAdmin = createSupabaseServerClient(cookies);
        const { data: schemaRow } = await supabaseAdmin
          .from('form_schemas')
          .select('schema')
          .eq('id', result.permit_type.form_schema_id)
          .single();

        if (schemaRow) {
          formSchema = schemaRow.schema;
        }
      } catch {
        console.warn('Could not load form schema — will use basic form');
      }
    }

    // Load fee info
    let feeInfo = null;
    try {
      feeInfo = await api.post<{ fee: Record<string, unknown> }>('/v1/fees/calculate', {
        permit_type_id: params.permitTypeId,
        action: 'new',
        sub_category: 'minor_source',
      });
    } catch {
      // Fee calculation is optional — don't block the page
    }

    return {
      permitType: result.permit_type,
      workflow: result.workflow,
      formSchema,
      feeInfo: feeInfo?.fee ?? null,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      redirect(302, '/apply');
    }
    throw err;
  }
};

export const actions: Actions = {
  submit: async ({ request, cookies, params }) => {
    const supabase = createSupabaseServerClient(cookies);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      redirect(302, '/login');
    }

    const formData = await request.formData();
    const applicationDataRaw = formData.get('application_data') as string;
    const intentStatement = formData.get('intent_statement') as string;

    let applicationData: Record<string, unknown> = {};
    try {
      applicationData = JSON.parse(applicationDataRaw || '{}');
    } catch {
      return fail(422, { error: 'Invalid application data format.' });
    }

    const api = createApiClient(session.access_token);

    try {
      const result = await api.post<{
        permit: Record<string, unknown>;
        permit_type: Record<string, unknown>;
        current_state: Record<string, unknown>;
      }>('/v1/permits/workflow', {
        permit_type_id: params.permitTypeId,
        intent_statement: intentStatement?.trim() || 'Application submitted via digital form.',
        application_data: applicationData,
      });

      const permitId = result.permit.id as string;
      redirect(303, `/permits/${permitId}?submitted=true`);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(err.status, { error: err.message });
      }
      // Re-throw redirects
      throw err;
    }
  },
};

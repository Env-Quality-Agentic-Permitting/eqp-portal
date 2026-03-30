import type { PageServerLoad, Actions } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { createApiClient, ApiError } from '$lib/server/api';
import type { EnrichedPermit, PermitDocument, AgentReport, WorkflowHistoryEntry } from '$lib/types';

export const load: PageServerLoad = async ({ params, cookies, url }) => {
  const supabase = createSupabaseServerClient(cookies);
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    error(401, 'Unauthorized');
  }

  const api = createApiClient(session.access_token);

  try {
    const [enriched, docsResult, reportsResult, historyResult] = await Promise.all([
      api.get<{ data: EnrichedPermit } | EnrichedPermit>(`/v1/permits/${params.id}/enriched`),
      api.get<{ documents: PermitDocument[] }>(`/v1/permits/${params.id}/documents`),
      api.get<{ reports: AgentReport[] }>(`/v1/permits/${params.id}/reports`),
      api.get<{ data: { history: WorkflowHistoryEntry[] } } | { history: WorkflowHistoryEntry[] }>(
        `/v1/permits/${params.id}/workflow-history`
      ),
    ]);

    // Handle both { data: ... } wrapped and unwrapped API responses
    const permit = ('data' in enriched && enriched.data && 'id' in enriched.data)
      ? enriched.data
      : enriched as EnrichedPermit;

    const history = ('data' in historyResult && historyResult.data)
      ? historyResult.data.history
      : (historyResult as { history: WorkflowHistoryEntry[] }).history ?? [];

    return {
      permit,
      documents: docsResult.documents,
      reports: reportsResult.reports,
      workflowHistory: history,
      justSubmitted: url.searchParams.get('submitted') === 'true',
      justResubmitted: url.searchParams.get('resubmitted') === 'true',
    };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 404) error(404, 'Permit not found');
      error(err.status, err.message);
    }
    error(500, 'Failed to load permit');
  }
};

export const actions: Actions = {
  resubmit: async ({ request, cookies, params }) => {
    const supabase = createSupabaseServerClient(cookies);
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      redirect(302, '/login');
    }

    const formData = await request.formData();
    const applicantNotes = formData.get('applicant_notes') as string;

    if (!applicantNotes || applicantNotes.trim().length < 10) {
      return fail(422, {
        resubmitError: 'Please provide a response note of at least 10 characters.',
      });
    }

    const api = createApiClient(session.access_token);
    try {
      await api.post(`/v1/permits/${params.id}/resubmit`, {
        applicant_notes: applicantNotes.trim(),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          return fail(409, { resubmitError: 'This permit is not currently awaiting your response.' });
        }
        if (err.status === 422) {
          return fail(422, { resubmitError: 'Please provide a response note of at least 10 characters.' });
        }
        return fail(err.status, { resubmitError: err.message });
      }
      return fail(500, { resubmitError: 'An unexpected error occurred.' });
    }

    redirect(303, `/permits/${params.id}?resubmitted=true`);
  },
};

import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { validateSignup } from '$lib/server/signup-validation';

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const formData = await request.formData();
    const data: Record<string, string> = {
      full_name: (formData.get('full_name') as string) || '',
      email: (formData.get('email') as string) || '',
      password: (formData.get('password') as string) || '',
      organization_name: (formData.get('organization_name') as string) || '',
      organization_type: (formData.get('organization_type') as string) || '',
      phone: (formData.get('phone') as string) || '',
      mailing_address: (formData.get('mailing_address') as string) || '',
    };

    const validation = validateSignup(data);
    if (!validation.valid) {
      return fail(422, { errors: validation.errors, values: data });
    }

    const supabase = createSupabaseServerClient(cookies);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          role: 'applicant',
          full_name: data.full_name,
          organization_name: data.organization_name || null,
          organization_type: data.organization_type,
          phone: data.phone || null,
          mailing_address: data.mailing_address || null,
        },
      },
    });

    if (error) {
      return fail(400, {
        errors: [{ field: 'email', message: error.message }],
        values: data,
      });
    }

    redirect(303, '/dashboard');
  },
};

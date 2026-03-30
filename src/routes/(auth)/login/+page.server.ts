import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const formData = await request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      return fail(400, { error: 'Email and password are required.', email });
    }

    const supabase = createSupabaseServerClient(cookies);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Provide specific error messages based on Supabase Auth error
      let message = 'Invalid email or password.';
      if (error.message.includes('Invalid login credentials')) {
        message = 'Invalid email or password. Please check your credentials and try again.';
      } else if (error.message.includes('Email not confirmed')) {
        message = 'Your email has not been confirmed. Please check your inbox for a confirmation link.';
      } else if (error.message.includes('too many requests')) {
        message = 'Too many login attempts. Please wait a moment and try again.';
      } else if (error.status === 500 || error.message.includes('fetch')) {
        message = 'Unable to reach the authentication service. Please try again in a moment.';
      }
      return fail(400, { error: message, email });
    }

    const returnTo = url.searchParams.get('returnTo') || '/dashboard';
    // Prevent open redirect — only allow relative paths
    const safePath = returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/dashboard';
    redirect(303, safePath);
  },
};

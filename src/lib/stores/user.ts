import { writable } from 'svelte/store';

export interface UserProfile {
  type: 'applicant' | 'staff';
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  organization_name?: string | null;
  organization_type?: string | null;
  mailing_address?: string | null;
}

export const userProfile = writable<UserProfile | null>(null);

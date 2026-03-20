interface FieldError {
  field: string;
  message: string;
}

const VALID_ORG_TYPES = [
  'engineering_firm',
  'business',
  'individual',
  'municipality',
  'tribal_entity',
  'other',
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignup(data: Record<string, string>): {
  valid: true;
} | {
  valid: false;
  errors: FieldError[];
} {
  const errors: FieldError[] = [];

  if (!data.full_name || data.full_name.trim().length === 0) {
    errors.push({ field: 'full_name', message: 'Full name is required.' });
  }

  if (!data.email || data.email.trim().length === 0) {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!data.password || data.password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' });
  }

  if (!data.organization_type || !(VALID_ORG_TYPES as readonly string[]).includes(data.organization_type)) {
    errors.push({
      field: 'organization_type',
      message: `Organization type must be one of: ${VALID_ORG_TYPES.join(', ')}`,
    });
  }

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true };
}

import { describe, it, expect } from 'vitest';
import { validateSignup } from './signup-validation';

describe('validateSignup', () => {
  const validData = {
    full_name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'secure1234',
    organization_type: 'engineering_firm',
    organization_name: '',
    phone: '',
    mailing_address: '',
  };

  it('accepts valid signup data', () => {
    const result = validateSignup(validData);
    expect(result.valid).toBe(true);
  });

  it('validates full_name is required', () => {
    const result = validateSignup({ ...validData, full_name: '' });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'full_name' }),
        ]),
      );
    }
  });

  it('validates email format', () => {
    const result = validateSignup({ ...validData, email: 'not-an-email' });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'email' }),
        ]),
      );
    }
  });

  it('validates password minimum length', () => {
    const result = validateSignup({ ...validData, password: '1234567' });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'password' }),
        ]),
      );
    }
  });

  it('validates organization_type is a valid enum value', () => {
    const result = validateSignup({ ...validData, organization_type: 'invalid_type' });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'organization_type' }),
        ]),
      );
    }
  });

  it('returns all errors for a completely invalid submission', () => {
    const result = validateSignup({
      full_name: '',
      email: 'bad',
      password: '123',
      organization_type: 'nope',
      organization_name: '',
      phone: '',
      mailing_address: '',
    });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
    }
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emailOtpSchema,
  emailRequestSchema,
  googleLoginSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schemas.js';

const strongPassword = 'StrongPassphrase#2026';

test('registration normalizes email and accepts a strong password', () => {
  const result = registerSchema.parse({
    fullName: '  Minh Anh  ',
    email: '  USER@example.com ',
    password: strongPassword,
  });

  assert.equal(result.fullName, 'Minh Anh');
  assert.equal(result.email, 'user@example.com');
});

test('registration requires an email and rejects weak passwords and privilege fields', () => {
  assert.equal(
    registerSchema.safeParse({
      fullName: 'Minh Anh',
      password: strongPassword,
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: 'Minh Anh',
      email: 'user@example.com',
      password: 'weak',
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: 'Minh Anh',
      email: 'not-an-email',
      password: strongPassword,
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: 'Minh Anh',
      email: 'user@example.com',
      password: strongPassword,
      role: 'admin',
    }).success,
    false
  );
});

test('email OTP requests normalize email and require a six-digit code', () => {
  assert.equal(
    emailRequestSchema.parse({ email: ' USER@example.com ' }).email,
    'user@example.com'
  );
  assert.equal(
    emailOtpSchema.safeParse({ email: 'user@example.com', code: '123456' }).success,
    true
  );
  assert.equal(
    emailOtpSchema.safeParse({ email: 'user@example.com', code: '12ab56' }).success,
    false
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      email: 'user@example.com',
      code: '123456',
      newPassword: 'weak',
    }).success,
    false
  );
});

test('Google login accepts only a bounded credential and optional remember flag', () => {
  const parsed = googleLoginSchema.parse({ credential: 'signed-google-id-token' });
  assert.equal(parsed.rememberMe, false);
  assert.equal(
    googleLoginSchema.safeParse({
      credential: 'signed-google-id-token',
      role: 'admin',
    }).success,
    false
  );
  assert.equal(
    googleLoginSchema.safeParse({ credential: 'x'.repeat(4097) }).success,
    false
  );
});

test('login accepts an email identifier only and defaults rememberMe to false', () => {
  const emailLogin = loginSchema.parse({
    identifier: 'USER@example.com',
    password: strongPassword,
  });
  const nonEmailLogin = loginSchema.safeParse({
    identifier: '0912345678',
    password: strongPassword,
  });

  assert.equal(emailLogin.rememberMe, false);
  assert.equal(nonEmailLogin.success, false);
  assert.equal(
    loginSchema.safeParse({ identifier: 'not-an-identifier', password: 'password' }).success,
    false
  );
});

test('profile updates cannot set protected properties', () => {
  assert.equal(profileSchema.safeParse({ fullName: 'Valid Name' }).success, true);
  assert.equal(profileSchema.safeParse({ presence: 'away' }).success, true);
  assert.equal(profileSchema.safeParse({ presence: 'invisible' }).success, false);
  assert.equal(profileSchema.safeParse({ role: 'admin' }).success, false);
  assert.equal(profileSchema.safeParse({}).success, false);
});

test('changing the login identifier requires the current password and accepts email only', () => {
  assert.equal(
    profileSchema.safeParse({
      loginIdentifier: 'new@example.com',
      currentPassword: strongPassword,
    }).success,
    true
  );
  assert.equal(
    profileSchema.safeParse({
      loginIdentifier: 'not-an-email',
      currentPassword: strongPassword,
    }).success,
    false
  );
  assert.equal(
    profileSchema.safeParse({ loginIdentifier: 'new@example.com' }).success,
    false
  );
  assert.equal(
    profileSchema.safeParse({ currentPassword: strongPassword }).success,
    false
  );
  assert.equal(
    profileSchema.safeParse({
      loginIdentifier: 'invalid-identifier',
      currentPassword: strongPassword,
    }).success,
    false
  );
});

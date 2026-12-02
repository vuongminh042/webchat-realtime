import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loginSchema,
  profileSchema,
  registerSchema,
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

test('registration normalizes formatted phone numbers', () => {
  const result = registerSchema.parse({
    fullName: 'Minh Anh',
    phone: '+84 (912) 345-678',
    password: strongPassword,
  });

  assert.equal(result.phone, '+84912345678');
});

test('registration rejects weak passwords, multiple identifiers, and privilege fields', () => {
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
      email: 'user@example.com',
      phone: '+84912345678',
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

test('login validates an email or phone identifier and defaults rememberMe to false', () => {
  const emailLogin = loginSchema.parse({
    identifier: 'USER@example.com',
    password: strongPassword,
  });
  const phoneLogin = loginSchema.safeParse({
    identifier: '+84 912-345-678',
    password: strongPassword,
  });

  assert.equal(emailLogin.rememberMe, false);
  assert.equal(phoneLogin.success, true);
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

test('changing the login identifier requires the current password and accepts email or phone', () => {
  assert.equal(
    profileSchema.safeParse({
      loginIdentifier: 'new@example.com',
      currentPassword: strongPassword,
    }).success,
    true
  );
  assert.equal(
    profileSchema.safeParse({
      loginIdentifier: '+84 (912) 345-678',
      currentPassword: strongPassword,
    }).success,
    true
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

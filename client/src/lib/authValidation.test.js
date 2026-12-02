import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getIdentifierError,
  getPasswordRequirements,
  validateLogin,
  validateRegistration,
} from './authValidation.js';

const validRegistration = {
  fullName: 'Minh Anh',
  identifier: 'minh@example.com',
  password: 'StrongPassphrase#2026',
  confirmPassword: 'StrongPassphrase#2026',
  agreeTerms: true,
};

test('identifier validation accepts email and formatted international phones', () => {
  assert.equal(getIdentifierError(' user@example.com '), '');
  assert.equal(getIdentifierError('+84 (912) 345-678'), '');
  assert.notEqual(getIdentifierError('not-an-email'), '');
  assert.notEqual(getIdentifierError('+84 123'), '');
});

test('registration validates name, password, confirmation, and terms', () => {
  assert.deepEqual(validateRegistration(validRegistration), {});
  assert.deepEqual(
    validateRegistration({
      ...validRegistration,
      fullName: ' ',
      password: 'weak',
      confirmPassword: 'different',
      agreeTerms: false,
    }),
    {
      fullName: 'Vui lòng nhập họ và tên.',
      password: 'Mật khẩu chưa đáp ứng đầy đủ yêu cầu.',
      confirmPassword: 'Mật khẩu xác nhận không khớp.',
      agreeTerms: 'Bạn cần đồng ý với điều khoản để tiếp tục.',
    }
  );
  assert.equal(
    validateRegistration({ ...validRegistration, fullName: `A${'\u0001'}B` }).fullName,
    'Họ và tên chứa ký tự không hợp lệ.'
  );
});

test('password requirements cover length, character classes, and whitespace', () => {
  const requirements = getPasswordRequirements('short password');
  assert.equal(requirements.find(({ id }) => id === 'length')?.valid, true);
  assert.equal(requirements.find(({ id }) => id === 'uppercase')?.valid, false);
  assert.equal(requirements.find(({ id }) => id === 'symbol')?.valid, false);
  assert.equal(requirements.find(({ id }) => id === 'whitespace')?.valid, false);
});

test('login validates identifier and password without rejecting legacy password formats', () => {
  assert.deepEqual(validateLogin({ identifier: 'user@example.com', password: 'legacy' }), {});
  assert.equal(validateLogin({ identifier: 'bad', password: '' }).identifier.length > 0, true);
  assert.equal(validateLogin({ identifier: 'user@example.com', password: '' }).password, 'Vui lòng nhập mật khẩu.');
  assert.equal(validateLogin({ identifier: 'user@example.com', password: 'x'.repeat(129) }).password, 'Mật khẩu không được vượt quá 128 ký tự.');
});

const emailPattern = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const hasControlCharacters = (value) =>
  [...value].some((character) => {
    const code = character.charCodeAt(0);
    return code <= 0x1f || code === 0x7f;
  });

export function getIdentifierError(value) {
  const identifier = value.trim();
  if (!identifier) return 'Vui lòng nhập email hoặc số điện thoại.';
  if (identifier.length > 254) return 'Email hoặc số điện thoại quá dài.';

  if (identifier.includes('@')) {
    const [localPart] = identifier.split('@');
    return localPart.length <= 64 && emailPattern.test(identifier)
      ? ''
      : 'Vui lòng nhập địa chỉ email hợp lệ.';
  }

  const normalizedPhone = identifier.replace(/[().\s-]/g, '');
  return /^\+?\d{7,15}$/.test(normalizedPhone)
    ? ''
    : 'Vui lòng nhập số điện thoại hợp lệ (7–15 chữ số).';
}

export function getPasswordRequirements(password) {
  return [
    { id: 'length', label: 'Từ 12 đến 128 ký tự', valid: password.length >= 12 && password.length <= 128 },
    { id: 'lowercase', label: 'Có ít nhất một chữ thường', valid: /[a-z]/.test(password) },
    { id: 'uppercase', label: 'Có ít nhất một chữ hoa', valid: /[A-Z]/.test(password) },
    { id: 'number', label: 'Có ít nhất một chữ số', valid: /[0-9]/.test(password) },
    { id: 'symbol', label: 'Có ít nhất một ký tự đặc biệt', valid: /[^A-Za-z0-9\s]/.test(password) },
    { id: 'whitespace', label: 'Không chứa khoảng trắng', valid: /^\S*$/.test(password) },
  ];
}

export function validateRegistration({ fullName, identifier, password, confirmPassword, agreeTerms }) {
  const errors = {};
  const trimmedName = fullName.trim();

  if (!trimmedName) {
    errors.fullName = 'Vui lòng nhập họ và tên.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Họ và tên phải có ít nhất 2 ký tự.';
  } else if (trimmedName.length > 80) {
    errors.fullName = 'Họ và tên không được vượt quá 80 ký tự.';
  } else if (hasControlCharacters(trimmedName)) {
    errors.fullName = 'Họ và tên chứa ký tự không hợp lệ.';
  }

  const identifierError = getIdentifierError(identifier);
  if (identifierError) errors.identifier = identifierError;

  if (!getPasswordRequirements(password).every((requirement) => requirement.valid)) {
    errors.password = 'Mật khẩu chưa đáp ứng đầy đủ yêu cầu.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Vui lòng xác nhận mật khẩu.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  }

  if (!agreeTerms) errors.agreeTerms = 'Bạn cần đồng ý với điều khoản để tiếp tục.';
  return errors;
}

export function validateLogin({ identifier, password }) {
  const errors = {};
  const identifierError = getIdentifierError(identifier);

  if (identifierError) errors.identifier = identifierError;
  if (!password) {
    errors.password = 'Vui lòng nhập mật khẩu.';
  } else if (password.length > 128) {
    errors.password = 'Mật khẩu không được vượt quá 128 ký tự.';
  }
  return errors;
}

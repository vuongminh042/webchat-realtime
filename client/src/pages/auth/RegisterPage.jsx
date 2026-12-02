import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useApp } from '../../context/AppContext';
import { getPasswordRequirements, validateRegistration } from '../../lib/authValidation';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useApp();

  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverIdentifierError, setServerIdentifierError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationErrors = validateRegistration({
    fullName,
    identifier,
    password,
    confirmPassword,
    agreeTerms,
  });
  const passwordRequirements = getPasswordRequirements(password);
  const showPasswordRequirements = touched.password || submitted;
  const getFieldError = (field) => {
    if (field === 'identifier' && serverIdentifierError) return serverIdentifierError;
    return touched[field] || submitted ? validationErrors[field] : '';
  };
  const termsError = getFieldError('agreeTerms');
  const inputClass = (invalid, trailingPadding = 'pr-4') =>
    `w-full pl-10 ${trailingPadding} py-2.5 rounded-xl border ${
      invalid
        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20'
    } bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:ring-2 outline-none transition`;
  const touchField = (field) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setSubmitted(true);
    setServerError('');

    if (Object.keys(validateRegistration({ fullName, identifier, password, confirmPassword, agreeTerms })).length) {
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedIdentifier = identifier.trim();
    const isEmail = trimmedIdentifier.includes('@');
    setIsSubmitting(true);
    let result;
    try {
      result = await register({
        fullName: trimmedName,
        ...(isEmail ? { email: trimmedIdentifier } : { phone: trimmedIdentifier }),
        password,
      });
    } finally {
      setIsSubmitting(false);
    }

    if (result.success) {
      navigate('/login', { replace: true });
      return;
    }

    if (result.error?.status === 409) {
      setServerIdentifierError('Email hoặc số điện thoại này đã được sử dụng hoặc không thể đăng ký.');
      setTouched((current) => ({ ...current, identifier: true }));
    } else if (result.error?.status === 429) {
      setServerError('Bạn đã thử đăng ký quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.');
    } else {
      setServerError('Không thể tạo tài khoản lúc này. Vui lòng kiểm tra thông tin và thử lại.');
    }
  };

  return (
    <AuthLayout
      title="Tạo tài khoản mới"
      subtitle="Điền thông tin bên dưới để bắt đầu trò chuyện trên PulseChat."
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="register-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Họ và tên
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                setServerError('');
              }}
              onBlur={() => touchField('fullName')}
              placeholder="VD: Nguyễn Minh Anh"
              aria-invalid={Boolean(getFieldError('fullName'))}
              aria-describedby={getFieldError('fullName') ? 'register-name-error' : undefined}
              className={inputClass(Boolean(getFieldError('fullName')))}
            />
          </div>
          {getFieldError('fullName') && (
            <p id="register-name-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {getFieldError('fullName')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-identifier" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Email hoặc số điện thoại
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="register-identifier"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setServerIdentifierError('');
                setServerError('');
              }}
              onBlur={() => touchField('identifier')}
              placeholder="ban@domain.com hoặc +84912345678"
              aria-invalid={Boolean(getFieldError('identifier'))}
              aria-describedby={getFieldError('identifier') ? 'register-identifier-error' : undefined}
              className={inputClass(Boolean(getFieldError('identifier')))}
            />
          </div>
          {getFieldError('identifier') && (
            <p id="register-identifier-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {getFieldError('identifier')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setServerError('');
              }}
              onBlur={() => touchField('password')}
              placeholder="12+ ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt"
              aria-invalid={Boolean(getFieldError('password'))}
              aria-describedby={showPasswordRequirements ? 'register-password-rules' : undefined}
              className={inputClass(Boolean(getFieldError('password')), 'pr-11')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {showPasswordRequirements && (
            <ul id="register-password-rules" aria-live="polite" className="mt-2 grid grid-cols-1 gap-1">
              {passwordRequirements.map(({ id, label, valid }) => (
                <li
                  key={id}
                  className={`flex items-center gap-1.5 text-[11px] ${
                    valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {valid ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label htmlFor="register-confirm-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Xác nhận mật khẩu
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setServerError('');
              }}
              onBlur={() => touchField('confirmPassword')}
              placeholder="Nhập lại mật khẩu"
              aria-invalid={Boolean(getFieldError('confirmPassword'))}
              aria-describedby={getFieldError('confirmPassword') ? 'register-confirm-password-error' : undefined}
              className={inputClass(Boolean(getFieldError('confirmPassword')))}
            />
          </div>
          {getFieldError('confirmPassword') && (
            <p id="register-confirm-password-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {getFieldError('confirmPassword')}
            </p>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(event) => {
              setAgreeTerms(event.target.checked);
              setServerError('');
            }}
            onBlur={() => touchField('agreeTerms')}
            aria-invalid={Boolean(termsError)}
            aria-describedby={!agreeTerms ? 'register-terms-error' : undefined}
            className={`mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 ${
              termsError ? 'border-rose-500 ring-rose-500' : 'border-slate-300'
            }`}
          />
          <span>
            Tôi đồng ý với{' '}
            <Link
              to="/terms"
              className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              onClick={(event) => event.stopPropagation()}
            >
              Điều khoản dịch vụ
            </Link>{' '}
            và{' '}
            <Link
              to="/privacy-policy"
              className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              onClick={(event) => event.stopPropagation()}
            >
              Chính sách bảo mật
            </Link>{' '}
            của PulseChat.
          </span>
        </label>

        {!agreeTerms && (
          <p
            id="register-terms-error"
            role={termsError ? 'alert' : undefined}
            className={`text-xs ${
              termsError ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {termsError || 'Đồng ý với điều khoản để mở nút tạo tài khoản.'}
          </p>
        )}

        {serverError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-300">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !agreeTerms}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition ${
            isSubmitting
              ? 'bg-indigo-600 text-white opacity-60 cursor-wait'
              : agreeTerms
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/25 cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </AuthLayout>
  );
}

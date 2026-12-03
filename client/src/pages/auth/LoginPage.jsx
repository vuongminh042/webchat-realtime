import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import AuthLayout from '../../components/auth/AuthLayout';
import { useApp } from '../../context/AppContext';
import { validateLogin } from '../../lib/authValidation';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const validationErrors = validateLogin({ identifier, password });
  const getFieldError = (field) =>
    touched[field] || submitted ? validationErrors[field] : '';
  const inputClass = (invalid, trailingPadding = 'pr-4') =>
    `w-full pl-10 ${trailingPadding} py-2.5 rounded-xl border ${
      invalid
        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20'
    } bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:ring-2 outline-none transition`;
  const touchField = (field) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isGoogleSubmitting) return;
    setSubmitted(true);
    setServerError('');

    if (Object.keys(validateLogin({ identifier, password })).length) return;

    setIsSubmitting(true);
    let result;
    try {
      result = await login({ identifier: identifier.trim(), password, rememberMe });
    } finally {
      setIsSubmitting(false);
    }

    if (result.user) {
      navigate(result.user.role === 'admin' ? '/admin/dashboard' : '/chats', { replace: true });
    } else if (result.error?.status === 401) {
      setServerError('Email hoặc mật khẩu không chính xác.');
    } else if (result.error?.status === 429) {
      setServerError('Bạn đã thử đăng nhập quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.');
    } else {
      setServerError('Không thể đăng nhập lúc này. Vui lòng thử lại sau.');
    }
  };

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) {
      setServerError('Google không trả về thông tin đăng nhập hợp lệ. Vui lòng thử lại.');
      return;
    }
    if (isGoogleSubmitting || isSubmitting) return;

    setServerError('');
    setIsGoogleSubmitting(true);
    try {
      const result = await loginWithGoogle(credential, rememberMe);
      if (result.user) {
        navigate(result.user.role === 'admin' ? '/admin/dashboard' : '/chats', { replace: true });
        return;
      }

      const status = result.error?.status;
      setServerError(
        status === 409
          ? 'Email Google này đã có tài khoản. Hãy đăng nhập bằng email và mật khẩu.'
          : status === 403
            ? 'Tài khoản này không thể đăng nhập bằng Google.'
            : status === 429
              ? 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng đợi rồi thử lại.'
              : status === 503
                ? 'Đăng nhập Google chưa được cấu hình đầy đủ trên máy chủ.'
                : 'Không thể xác minh tài khoản Google. Vui lòng thử lại.'
      );
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Chào mừng bạn trở lại 👋"
      subtitle="Đăng nhập để tiếp tục trò chuyện trên PulseChat."
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-identifier" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-identifier"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck="false"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setServerError('');
              }}
              onBlur={() => touchField('identifier')}
              placeholder="ban@domain.com"
              aria-invalid={Boolean(getFieldError('identifier'))}
              aria-describedby={getFieldError('identifier') ? 'login-identifier-error' : undefined}
              className={inputClass(Boolean(getFieldError('identifier')))}
            />
          </div>
          {getFieldError('identifier') && (
            <p id="login-identifier-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {getFieldError('identifier')}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mật khẩu
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setServerError('');
              }}
              onBlur={() => touchField('password')}
              placeholder="Nhập mật khẩu"
              aria-invalid={Boolean(getFieldError('password'))}
              aria-describedby={getFieldError('password') ? 'login-password-error' : undefined}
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
          {getFieldError('password') && (
            <p id="login-password-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
              {getFieldError('password')}
            </p>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Duy trì phiên đăng nhập trên trình duyệt này
        </label>

        {serverError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-300">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || isGoogleSubmitting}
          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-wait text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/25 transition cursor-pointer"
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="my-5 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        <span className="text-xs text-slate-400">hoặc</span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>
      {googleClientId ? (
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm dark:border-slate-700 dark:from-slate-800/70 dark:to-slate-900">
          <div className="mb-3 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Đăng nhập nhanh và an toàn
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tiếp tục bằng tài khoản Google của bạn
            </p>
          </div>
          <div className="flex justify-center">
            <GoogleOAuthProvider clientId={googleClientId}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setServerError('Không thể kết nối với Google. Vui lòng thử lại.')}
                text="continue_with"
                shape="pill"
                theme="outline"
                size="large"
                logo_alignment="left"
                width="300"
              />
            </GoogleOAuthProvider>
          </div>
          {isGoogleSubmitting && (
            <p aria-live="polite" className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              Đang xác minh tài khoản Google...
            </p>
          )}
        </div>
      ) : (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Đăng nhập Google chưa được cấu hình cho môi trường này.
        </p>
      )}

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
        Chưa có tài khoản PulseChat?{' '}
        <Link
          to="/register"
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Đăng ký miễn phí
        </Link>
      </p>
    </AuthLayout>
  );
}

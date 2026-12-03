import { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import OtpInput from '../../components/auth/OtpInput';
import { useApp } from '../../context/AppContext';
import { getIdentifierError } from '../../lib/authValidation';

export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyRegistration, resendRegistrationCode } = useApp();
  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();

  const handleVerify = async (event) => {
    event.preventDefault();
    setError('');
    if (getIdentifierError(email)) {
      setError(getIdentifierError(email));
      return;
    }
    if (code.length !== 6) {
      setError('Nhập mã OTP gồm 6 chữ số.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await verifyRegistration({ email: normalizedEmail, code });
      if (!result.success) {
        setError(result.error.message);
        return;
      }
      navigate('/login', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    if (getIdentifierError(email)) {
      setError(getIdentifierError(email));
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await resendRegistrationCode(normalizedEmail);
      if (!result.success) {
        setError(result.error.message);
        return;
      }
      setNotice('Mã xác minh mới đã được gửi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Xác minh email"
      subtitle="Nhập mã 6 chữ số đã được gửi tới email của bạn."
    >
      <form noValidate onSubmit={handleVerify} className="space-y-4">
        <div>
          <label htmlFor="verify-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="verify-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck="false"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ban@domain.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Mã OTP
          </label>
          <OtpInput value={code} onChange={setCode} />
        </div>
        {notice && <p aria-live="polite" className="text-xs text-emerald-600 dark:text-emerald-400">{notice}</p>}
        {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? 'Đang xác minh...' : 'Xác minh email'}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleResend}
          className="w-full text-xs font-semibold text-indigo-600 hover:underline disabled:opacity-60 dark:text-indigo-400"
        >
          Gửi lại mã
        </button>
        <Link
          to="/register"
          className="inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:underline dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại đăng ký
        </Link>
      </form>
    </AuthLayout>
  );
}

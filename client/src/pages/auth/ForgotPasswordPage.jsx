import { useState } from 'react';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import OtpInput from '../../components/auth/OtpInput';
import { useApp } from '../../context/AppContext';
import { getIdentifierError, getPasswordRequirements } from '../../lib/authValidation';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { requestPasswordReset, resetPasswordWithCode } = useApp();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState('request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordRequirements = getPasswordRequirements(newPassword);

  const handleRequestCode = async (event) => {
    event.preventDefault();
    setError('');
    const emailError = getIdentifierError(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset(email.trim().toLowerCase());
      if (!result.success) {
        setError(result.error.message);
        return;
      }
      setMessage(result.message);
      setStep('reset');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');
    if (code.length !== 6) {
      setError('Nhập mã OTP gồm 6 chữ số.');
      return;
    }
    if (!passwordRequirements.every(({ valid }) => valid)) {
      setError('Mật khẩu mới chưa đáp ứng đầy đủ yêu cầu.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await resetPasswordWithCode({
        email: email.trim().toLowerCase(),
        code,
        newPassword,
      });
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
    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset(email.trim().toLowerCase());
      if (!result.success) {
        setError(result.error.message);
        return;
      }
      setMessage(result.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={step === 'request' ? 'Khôi phục mật khẩu' : 'Đặt mật khẩu mới'}
      subtitle={
        step === 'request'
          ? 'Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.'
          : `Nhập mã được gửi tới ${email}.`
      }
    >
      {step === 'request' ? (
        <form noValidate onSubmit={handleRequestCode} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="forgot-email"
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
          {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Đang gửi mã...' : 'Gửi mã đặt lại'}
          </button>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại đăng nhập
          </Link>
        </form>
      ) : (
        <form noValidate onSubmit={handleResetPassword} className="space-y-4">
          <p aria-live="polite" className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-800 dark:border-indigo-900/70 dark:bg-indigo-950/30 dark:text-indigo-200">
            {message}
          </p>
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mã OTP
            </label>
            <OtpInput value={code} onChange={setCode} />
          </div>
          <div>
            <label htmlFor="reset-new-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mật khẩu mới
            </label>
            <input
              id="reset-new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Từ 12 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt; không có khoảng trắng.
            </p>
          </div>
          <div>
            <label htmlFor="reset-confirm-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Xác nhận mật khẩu mới
            </label>
            <input
              id="reset-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>
          {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {isSubmitting ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleResend}
            className="w-full text-xs font-semibold text-indigo-600 hover:underline disabled:opacity-60 dark:text-indigo-400"
          >
            Gửi lại mã
          </button>
          <button
            type="button"
            onClick={() => {
              setStep('request');
              setCode('');
              setError('');
              setMessage('');
            }}
            className="inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:underline dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Đổi email
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

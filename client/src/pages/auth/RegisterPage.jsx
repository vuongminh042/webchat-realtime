import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useApp } from '../../context/AppContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createUsername(displayName) {
  return (
    displayName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '') || 'pulsechat.user'
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, addToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedIdentifier = identifier.trim();
    const isEmail = EMAIL_PATTERN.test(trimmedIdentifier);
    const phoneDigits = trimmedIdentifier.replace(/\D/g, '');
    const isPhone = /^\+?[\d\s().-]+$/.test(trimmedIdentifier) && phoneDigits.length >= 9 && phoneDigits.length <= 15;

    if (!trimmedName) {
      addToast('Vui lòng nhập họ và tên.', 'error');
      return;
    }
    if (!isEmail && !isPhone) {
      addToast('Vui lòng nhập email hoặc số điện thoại hợp lệ.', 'error');
      return;
    }
    if (password.length < 6) {
      addToast('Mật khẩu cần tối thiểu 6 ký tự.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      addToast('Mật khẩu xác nhận không khớp.', 'error');
      return;
    }
    if (!agreeTerms) {
      addToast('Bạn cần đồng ý Điều khoản sử dụng để tiếp tục.', 'error');
      return;
    }

    register({
      displayName: trimmedName,
      username: createUsername(trimmedName),
      email: isEmail ? trimmedIdentifier : '',
      phone: isPhone ? trimmedIdentifier : '',
    });
    navigate('/chats');
  };

  return (
    <AuthLayout
      title="Tạo tài khoản mới"
      subtitle="Điền thông tin bên dưới để bắt đầu trò chuyện trên PulseChat."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              maxLength={50}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
            />
          </div>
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
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="ban@domain.com hoặc 0912 345 678"
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
            />
          </div>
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
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              minLength={6}
              required
              className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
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
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu"
              minLength={6}
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
            />
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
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

        <button
          type="submit"
          disabled={!agreeTerms}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition ${
            agreeTerms
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/25 cursor-pointer'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Tạo tài khoản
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

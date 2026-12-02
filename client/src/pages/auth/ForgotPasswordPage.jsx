import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, Phone } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import OtpInput from '../../components/auth/OtpInput';
import { useApp } from '../../context/AppContext';

export default function ForgotPasswordPage() {
  const { addToast } = useApp();
  const [step, setStep] = useState(1); // 1: target -> 2: OTP -> 3: new pass -> 4: done
  const [channel, setChannel] = useState('email');
  const [target, setTarget] = useState('minhanh.dev@pulsechat.vn');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const strength = (() => {
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    return score;
  })();

  const handleSendResetOtp = (e) => {
    e.preventDefault();
    if (!target.trim()) {
      addToast('Vui lòng nhập Email hoặc Số điện thoại khôi phục.', 'error');
      return;
    }
    setStep(2);
    setCountdown(60);
    addToast(`Đã gửi mã OTP khôi phục tới ${target}.`, 'info');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      addToast('Vui lòng nhập đủ 6 chữ số OTP.', 'error');
      return;
    }
    setStep(3);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      addToast('Mật khẩu mới cần tối thiểu 6 ký tự.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Mật khẩu xác nhận không khớp.', 'error');
      return;
    }
    addToast('Đặt lại mật khẩu thành công!', 'success');
    setStep(4);
  };

  return (
    <AuthLayout
      title="Khôi phục mật khẩu"
      subtitle="Xác minh danh tính qua Email hoặc SĐT + OTP để đặt lại mật khẩu mới."
    >
      {step === 1 && (
        <form onSubmit={handleSendResetOtp} className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setChannel('email');
                setTarget('minhanh.dev@pulsechat.vn');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                channel === 'email'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Qua Email
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel('phone');
                setTarget('0912 345 678');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                channel === 'phone'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              Qua SĐT
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {channel === 'email' ? 'Email đã đăng ký' : 'Số điện thoại đã đăng ký'}
            </label>
            <div className="relative">
              {channel === 'email' ? (
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              ) : (
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              )}
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder={channel === 'email' ? 'ban@domain.com' : '0912 345 678'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            Gửi mã OTP khôi phục
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 text-xs text-indigo-700 dark:text-indigo-300">
            Mã xác nhận 6 số đã được gửi tới <strong>{target}</strong>.
          </div>

          <OtpInput value={otp} onChange={setOtp} />

          <div className="flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Đổi phương thức
            </button>
            {countdown > 0 ? (
              <span>Gửi lại sau {countdown}s</span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCountdown(60);
                  addToast('Đã gửi lại mã OTP.', 'info');
                }}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                Gửi lại mã
              </button>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            Xác minh OTP
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mật khẩu mới
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ít nhất 8 ký tự gồm chữ hoa, số, ký tự đặc biệt"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Bar */}
            <div className="mt-2 space-y-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-1.5 rounded-full transition ${
                      strength >= lvl
                        ? strength <= 1
                          ? 'bg-rose-500'
                          : strength <= 2
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                Độ mạnh:{' '}
                {strength <= 1
                  ? 'Yếu'
                  : strength === 2
                  ? 'Trung bình'
                  : strength === 3
                  ? 'Khá tốt'
                  : 'Rất mạnh'}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition cursor-pointer"
          >
            Lưu mật khẩu mới
          </button>
        </form>
      )}

      {step === 4 && (
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Đặt lại mật khẩu thành công!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Bạn có thể đăng nhập bằng mật khẩu mới trên cả Web và Mobile App ngay bây giờ.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition"
          >
            Quay lại trang Đăng nhập
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {step < 4 && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
          Nhớ mật khẩu rồi?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}

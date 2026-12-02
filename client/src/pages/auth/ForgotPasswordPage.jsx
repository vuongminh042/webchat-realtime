import { ArrowLeft, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Khôi phục mật khẩu"
      subtitle="Đặt lại mật khẩu cần xác minh quyền sở hữu email hoặc số điện thoại."
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Tính năng gửi mã xác minh chưa được cấu hình. Chưa có mã khôi phục nào được gửi và
            mật khẩu chưa bị thay đổi.
          </p>
        </div>
        <Link
          to="/login"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại đăng nhập
        </Link>
      </div>
    </AuthLayout>
  );
}

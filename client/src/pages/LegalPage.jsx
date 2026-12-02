import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const LEGAL_CONTENT = {
  terms: {
    title: 'Điều khoản dịch vụ',
    description: 'Các nguyên tắc cơ bản khi sử dụng PulseChat.',
    icon: FileText,
    sections: [
      {
        title: 'Sử dụng dịch vụ',
        body: 'Bạn cần cung cấp thông tin chính xác, bảo vệ thông tin đăng nhập và chỉ sử dụng PulseChat cho mục đích hợp pháp. Không gửi nội dung đe dọa, quấy rối, lừa đảo hoặc xâm phạm quyền của người khác.',
      },
      {
        title: 'Tài khoản và nội dung',
        body: 'Bạn chịu trách nhiệm với hoạt động diễn ra trên tài khoản của mình và nội dung bạn gửi. Hãy cân nhắc trước khi chia sẻ thông tin cá nhân hoặc nội dung nhạy cảm trong cuộc trò chuyện.',
      },
      {
        title: 'Tính sẵn sàng của dịch vụ',
        body: 'Các tính năng có thể được cập nhật, tạm ngừng hoặc thay đổi để duy trì và cải thiện dịch vụ. Đăng ký, đăng nhập và quản lý tài khoản được xử lý qua máy chủ; các chức năng trò chuyện và liên hệ vẫn đang được hoàn thiện.',
      },
      {
        title: 'Tài khoản',
        body: 'Mỗi người dùng chỉ được đăng ký bằng email hoặc số điện thoại của mình. Không chia sẻ thông tin đăng nhập và hãy liên hệ quản trị viên nếu phát hiện hoạt động bất thường.',
      },
    ],
  },
  privacy: {
    title: 'Chính sách bảo mật',
    description: 'Thông tin về dữ liệu được xử lý trong PulseChat.',
    icon: ShieldCheck,
    sections: [
      {
        title: 'Thông tin tài khoản',
        body: 'Khi đăng ký, máy chủ lưu tên, email hoặc số điện thoại, thông tin hồ sơ và mật khẩu đã được băm. Mật khẩu dạng rõ không được lưu trong cơ sở dữ liệu.',
      },
      {
        title: 'Lưu trữ trên trình duyệt',
        body: 'Phiên đăng nhập được quản lý bằng cookie HttpOnly do máy chủ cấp. Tùy chọn giao diện sáng/tối được lưu trên trình duyệt hiện tại.',
      },
      {
        title: 'Chức năng đang hoàn thiện',
        body: 'Dữ liệu danh bạ, tin nhắn và lịch sử cuộc gọi chưa được đồng bộ lên máy chủ. Tính năng khôi phục mật khẩu qua email/SMS cũng chưa hoạt động vì chưa cấu hình dịch vụ gửi mã xác minh.',
      },
      {
        title: 'Quản lý tài khoản',
        body: 'Bạn có thể đăng xuất hoặc đổi mật khẩu trong phần cài đặt. Đổi mật khẩu sẽ thu hồi các phiên đăng nhập hiện có.',
      },
    ],
  },
};

export default function LegalPage({ type }) {
  const content = LEGAL_CONTENT[type];
  const Icon = content.icon;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-10 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <Link
          to="/register"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại đăng ký
        </Link>

        <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Icon className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">PulseChat</p>
          <h1 className="mt-1 text-2xl font-bold font-display text-slate-900 dark:text-white sm:text-3xl">
            {content.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{content.description}</p>
        </header>

        <div className="space-y-4">
          {content.sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}

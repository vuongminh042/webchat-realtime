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
        body: 'Các tính năng có thể được cập nhật, tạm ngừng hoặc thay đổi để duy trì và cải thiện dịch vụ. Một số chức năng trong bản giao diện hiện tại chỉ là mô phỏng và chưa thực hiện giao tiếp với máy chủ.',
      },
      {
        title: 'Bản demo',
        body: 'PulseChat trong bản này là giao diện minh họa. Nội dung điều khoản này chưa phải văn bản pháp lý chính thức; cần được rà soát và thay thế trước khi phát hành dịch vụ thực tế.',
      },
    ],
  },
  privacy: {
    title: 'Chính sách bảo mật',
    description: 'Thông tin minh bạch về dữ liệu trong bản demo PulseChat.',
    icon: ShieldCheck,
    sections: [
      {
        title: 'Dữ liệu trong bản demo',
        body: 'Ứng dụng khởi tạo hồ sơ, danh bạ, tin nhắn và lịch sử cuộc gọi bằng dữ liệu mẫu trong trình duyệt. Bản demo không kết nối máy chủ để đăng ký, gửi OTP, đăng nhập Google hoặc đồng bộ tin nhắn thực.',
      },
      {
        title: 'Lưu trữ trên trình duyệt',
        body: 'Giao diện lưu lựa chọn giao diện sáng/tối và trạng thái đăng nhập demo trong bộ nhớ trình duyệt (localStorage hoặc sessionStorage). Dữ liệu phiên làm việc khác được quản lý trong bộ nhớ ứng dụng và có thể mất khi tải lại trang.',
      },
      {
        title: 'Quyền riêng tư trong ứng dụng',
        body: 'Các tùy chọn như trạng thái đã xem, lần hoạt động cuối, thông báo và danh sách chặn chỉ minh họa cách cấu hình trong giao diện; chúng chưa điều khiển việc xử lý dữ liệu trên máy chủ.',
      },
      {
        title: 'Trước khi phát hành',
        body: 'Khi triển khai dịch vụ thật, cần công bố rõ dữ liệu được thu thập, mục đích và thời hạn lưu trữ, bên được chia sẻ, cách bảo vệ dữ liệu cũng như cách người dùng thực hiện các quyền của mình. Nội dung trang này là bản minh họa, không thay thế tư vấn pháp lý.',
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

import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME, SUPPORT_EMAIL } from '@/lib/site';

const TITLE = 'Chính sách quyền riêng tư';
const DESCRIPTION = `${SITE_NAME} thu thập dữ liệu gì, dùng vào việc gì và cách yêu cầu xóa dữ liệu.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/privacy' },
  // A page's `openGraph` replaces the layout's whole object, image included.
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/privacy',
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: '/opengraph-image',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: '/opengraph-image' },
};

const UPDATED_AT = '01/12/2026';

// Keep in step with what the app and the backend really store and send out.
const SECTIONS: { id?: string; title: string; intro?: string; items: string[] }[] = [
  {
    title: 'Dữ liệu chúng tôi thu thập',
    items: [
      'Tài khoản: tên, email và mật khẩu (chỉ lưu dạng đã băm). Nếu đăng nhập bằng Google, chúng tôi nhận tên, email và mã định danh tài khoản Google của bạn.',
      'Nội dung học: các từ, nghĩa, câu ví dụ, bộ từ, chuỗi lập luận bạn tạo; câu ngữ cảnh, tiêu đề và địa chỉ nguồn nếu bạn lưu từ khi đang đọc tài liệu hay trang web.',
      'Tiến độ: lịch sử ôn tập, kết quả bài tập, chuỗi ngày học, XP, điểm xếp hạng, kết quả các trận đấu và cài đặt của bạn.',
      'Thông báo đẩy: địa chỉ đăng ký thông báo do trình duyệt cấp, nếu bạn bật thông báo.',
      'Nguồn đăng ký: nếu bạn đến từ một liên kết của chúng tôi, mã của liên kết đó được lưu cùng tài khoản khi bạn đăng ký.',
      'Nhật ký kỹ thuật: đường dẫn được gọi, mã trạng thái, thời gian xử lý, mã tài khoản và lỗi phát sinh, không gồm nội dung bạn gửi. Nhật ký được xóa sau 14 ngày.',
    ],
  },
  {
    title: 'Chúng tôi dùng dữ liệu để làm gì',
    items: [
      'Cung cấp tính năng học, xếp lịch ôn tập và đồng bộ giữa các thiết bị.',
      'Gửi thông báo nhắc ôn tập khi bạn cho phép.',
      'Sửa lỗi, bảo vệ hệ thống và cải thiện sản phẩm.',
      'Chúng tôi không bán dữ liệu cá nhân của bạn.',
    ],
  },
  {
    title: 'Người khác thấy được gì',
    items: ['Tên của bạn và điểm số hiển thị cho người dùng khác trên bảng xếp hạng và trong các trận đấu.'],
  },
  {
    title: 'Dịch vụ bên thứ ba',
    items: [
      'OpenAI: khi bạn dùng tính năng AI (tạo nội dung từ, giải thích đoạn văn, chấm phát âm hoặc bài nói), phần văn bản hoặc bản ghi âm liên quan được gửi đến OpenAI để xử lý. Máy chủ của chúng tôi không lưu bản ghi âm.',
      'Google: đăng nhập bằng Google, và Google Analytics để đo lượt truy cập và việc sử dụng tính năng. Chúng tôi không gửi tên, email hay từ bạn nhập vào Google Analytics.',
      'Các dịch vụ từ điển công khai (Datamuse, Free Dictionary API) để gợi ý và tra từ.',
      'Dịch vụ thông báo đẩy của trình duyệt để chuyển thông báo đến thiết bị của bạn.',
    ],
  },
  {
    title: 'Lưu trữ trên thiết bị',
    items: [
      'Ứng dụng dùng bộ nhớ cục bộ của trình duyệt để giữ phiên đăng nhập, cài đặt và tiến độ học. Một cookie nhớ mã liên kết bạn đã bấm và một cookie nhớ các từ bạn học thử khi chưa có tài khoản, mỗi cookie giữ 30 ngày. Google Analytics có thể đặt cookie. Bạn có thể xóa trong cài đặt trình duyệt.',
    ],
  },
  {
    id: 'xoa-du-lieu',
    title: 'Xóa dữ liệu và quyền của bạn',
    intro: 'Dữ liệu được lưu trong thời gian tài khoản còn tồn tại.',
    items: [
      `Để xem, sửa hoặc xóa tài khoản và dữ liệu, gửi email đến ${SUPPORT_EMAIL} từ chính địa chỉ bạn dùng để đăng ký. Chúng tôi sẽ phản hồi trong vòng 30 ngày.`,
      'Bạn có thể tắt thông báo bất cứ lúc nào trong cài đặt của ứng dụng hoặc trình duyệt.',
    ],
  },
  {
    title: 'Trang Facebook của chúng tôi',
    items: [
      `${SITE_NAME} dùng một ứng dụng Meta nội bộ để đăng nội dung lên Trang Facebook của chính mình. Ứng dụng này không thu thập dữ liệu cá nhân của người xem hay người dùng Facebook khác.`,
    ],
  },
  {
    title: 'Thay đổi và liên hệ',
    items: [
      'Khi chính sách thay đổi, chúng tôi cập nhật trang này và ngày bên trên.',
      `Mọi câu hỏi xin gửi về ${SUPPORT_EMAIL}.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <div aria-hidden className="glass-scene fixed inset-0 -z-10" />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/" className="text-sm font-semibold text-blue-600 hover:underline">
          ← {SITE_NAME}
        </Link>

        <article className="glass rounded-3xl p-6 md:p-8 mt-4">
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mb-2">Chính sách quyền riêng tư</h1>
          <p className="text-sm text-slate-600 mb-8">Cập nhật ngày {UPDATED_AT}</p>

          {SECTIONS.map(({ id, title, intro, items }) => (
            <section key={title} id={id} className="mb-8 last:mb-0">
              <h2 className="font-display font-bold text-xl text-slate-900 mb-3">{title}</h2>
              {intro && <p className="text-slate-600 mb-2">{intro}</p>}
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      </main>
    </>
  );
}

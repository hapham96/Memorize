import Link from 'next/link';
import { SocialLinks, SupportContacts } from '@/components/common/ContactLinks';
import { PublicPage } from '@/components/common/PublicPage';
import { pageMetadata } from '@/lib/page-metadata';
import { SITE_NAME } from '@/lib/site';

export const metadata = pageMetadata(
  '/lien-he',
  'Liên hệ',
  `Liên hệ ${SITE_NAME} để được hỗ trợ hoặc góp ý qua email, điện thoại, Facebook và TikTok.`
);

export default function ContactPage() {
  return (
    <PublicPage title="Liên hệ">
      <p className="mb-4">Cần hỗ trợ hoặc góp ý, bạn liên hệ qua:</p>
      <SupportContacts className="mb-4" />
      <SocialLinks className="mb-6" />
      <p>
        Muốn xóa tài khoản và dữ liệu: xem{' '}
        <Link href="/privacy#xoa-du-lieu" className="underline hover:text-blue-600">
          Chính sách quyền riêng tư
        </Link>
        .
      </p>
    </PublicPage>
  );
}

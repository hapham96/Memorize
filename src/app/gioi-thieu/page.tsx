import Link from 'next/link';
import { PublicPage } from '@/components/common/PublicPage';
import { pageMetadata } from '@/lib/page-metadata';
import { SITE_NAME } from '@/lib/site';

export const metadata = pageMetadata(
  '/gioi-thieu',
  'Giới thiệu',
  `Ai làm ${SITE_NAME} và app giúp bạn nhớ từ vựng tiếng Anh bằng cách nào.`
);

const HEADING = 'font-display font-bold text-xl text-slate-900 mt-8 mb-3';

export default function AboutPage() {
  return (
    <PublicPage title={`Giới thiệu ${SITE_NAME}`}>
      <p>
        {SITE_NAME} là ứng dụng miễn phí giúp người Việt{' '}
        <Link href="/" className="underline hover:text-blue-600">
          học từ vựng tiếng Anh
        </Link>{' '}
        và nhớ lâu, do một nhóm tại Việt Nam phát triển từ năm 2026. Người phụ trách:{' '}
        <strong>Cao Đăng Khoa</strong>.
      </p>

      <h2 className={HEADING}>{SITE_NAME} giúp bạn nhớ từ thế nào?</h2>
      <p>
        App xếp lịch ôn bằng phương pháp lặp lại ngắt quãng (thuật toán SM-2): từ khó gặp lại sớm, từ đã thuộc giãn
        dần. Đến hạn, bạn nhận được nhắc nhở và luyện qua flashcard, trắc nghiệm, điền từ, gõ từ và nghe.
      </p>

      <h2 className={HEADING}>Bạn học được gì?</h2>
      <p>
        Bạn tự xây bộ từ của mình, gõ từng từ hoặc nhập từ file Excel / CSV: IELTS, TOEIC, giao tiếp hay chuyên
        ngành.
      </p>
    </PublicPage>
  );
}

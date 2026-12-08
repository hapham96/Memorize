import Link from 'next/link';
import { PublicPage } from '@/components/common/PublicPage';
import { ARTICLES, formatArticleDate } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';
import { SITE_NAME } from '@/lib/site';

export const metadata = pageMetadata(
  '/bai-viet',
  'Bài viết',
  `Bài viết của ${SITE_NAME} về cách học từ vựng tiếng Anh nhớ lâu: lặp lại ngắt quãng, flashcard, từ vựng IELTS và TOEIC.`
);

export default function ArticlesPage() {
  const newestFirst = [...ARTICLES].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <PublicPage title="Bài viết">
      <p className="mb-6">Cách học từ vựng tiếng Anh nhớ lâu, viết từ kinh nghiệm làm {SITE_NAME}.</p>
      <ul className="space-y-5">
        {newestFirst.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/bai-viet/${a.slug}`}
              className="font-display font-bold text-lg text-slate-900 hover:text-blue-600"
            >
              {a.title}
            </Link>
            <p className="text-sm mt-1">{a.description}</p>
            <p className="text-xs text-slate-500 mt-1">
              <time dateTime={a.published}>{formatArticleDate(a.published)}</time>
            </p>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}

import { APP_URL } from '@/lib/site';

/**
 * The articles under `/bai-viet`. Each one's body is its own page at
 * `src/app/bai-viet/<slug>/page.tsx`; this list feeds the index, the sitemap
 * and each article's metadata, so a new article is added here first.
 */
export type Article = {
  slug: string;
  title: string;
  description: string;
  /** Day first published, `YYYY-MM-DD`. */
  published: string;
  /** Day the content last changed, `YYYY-MM-DD`; also the sitemap's `lastModified`. */
  modified: string;
};

export const ARTICLE_AUTHOR = 'Nhóm Memoraise';

export const ARTICLES: Article[] = [
  {
    slug: 'lap-lai-ngat-quang-la-gi',
    title: 'Lặp lại ngắt quãng (spaced repetition) là gì? Cách dùng để học từ vựng',
    description:
      'Lặp lại ngắt quãng là ôn một từ đúng lúc bạn sắp quên, mỗi lần cách xa hơn lần trước. Cách nó hoạt động và lịch ôn cụ thể khi học từ vựng tiếng Anh.',
    published: '2026-12-08',
    modified: '2026-12-08',
  },
  {
    slug: 'cach-hoc-tu-vung-ielts',
    title: 'Cách học từ vựng IELTS hiệu quả cho người mới bắt đầu',
    description:
      'Người mới học IELTS không cần thuộc danh sách vài nghìn từ. Bắt đầu từ chủ đề hay gặp, học theo cụm, ôn đúng lúc và dùng từ ngay. Kèm lịch 4 tuần đầu.',
    published: '2026-12-08',
    modified: '2026-12-08',
  },
  {
    slug: 'moi-ngay-hoc-bao-nhieu-tu-vung',
    title: 'Mỗi ngày nên học bao nhiêu từ vựng tiếng Anh? Cách tính cho người bận',
    description:
      'Mỗi ngày học 5–10 từ mới là đủ với đa số người đi làm, miễn là ôn đều. Cách tính số từ theo thời gian bạn có, ví dụ cụ thể với từ vựng TOEIC.',
    published: '2026-12-09',
    modified: '2026-12-09',
  },
  {
    slug: 'hoc-tu-vung-bang-flashcard',
    title: 'Học từ vựng bằng flashcard có hiệu quả không? So với chép từ vựng',
    description:
      'Flashcard hiệu quả khi bạn tự nhớ ra đáp án trước khi lật thẻ. Chép từ vựng chỉ có ích khi chép lại từ trí nhớ. So sánh hai cách và cách kết hợp.',
    published: '2026-12-09',
    modified: '2026-12-09',
  },
  {
    slug: 'duong-cong-quen-lang-ebbinghaus',
    title: 'Đường cong quên lãng Ebbinghaus là gì? Cách học từ vựng nhớ lâu',
    description:
      'Đường cong quên lãng cho thấy ta quên nhanh nhất trong vài giờ đầu rồi chậm dần. Nó thật sự đo gì, hiểu lầm hay gặp, và 5 cách học từ vựng nhớ lâu.',
    published: '2026-12-09',
    modified: '2026-12-09',
  },
];

export function getArticle(slug: string): Article {
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) throw new Error(`Unknown article: ${slug}`);
  return article;
}

/**
 * Where an article's "try the app" links lead. `src=blog` is the Signup Source
 * every article shares, so sign-ups from all articles are counted together.
 */
export const ARTICLE_APP_URL = `${APP_URL}?src=blog`;

/** `2026-12-08` → `8/12/2026`, the way the articles show dates. */
export function formatArticleDate(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d}/${m}/${y}`;
}

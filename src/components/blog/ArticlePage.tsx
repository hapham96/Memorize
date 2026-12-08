import Link from 'next/link';
import { ARTICLE_APP_URL, ARTICLE_AUTHOR, formatArticleDate, type Article } from '@/lib/articles';
import { SITE_NAME, SITE_URL } from '@/lib/site';

/** Heading and figure styles shared by every article body. */
export const ARTICLE_H2 = 'font-display font-bold text-xl text-slate-900 mt-8 mb-3';
export const ARTICLE_LINK = 'underline hover:text-blue-600';

/** The frame of one article: breadcrumb, title, byline, body, a closing call to the app, and its structured data. */
export function ArticlePage({ article, children }: { article: Article; children: React.ReactNode }) {
  const url = `${SITE_URL}/bai-viet/${article.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.description,
        datePublished: article.published,
        dateModified: article.modified,
        inLanguage: 'vi',
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: ARTICLE_AUTHOR, url: `${SITE_URL}/gioi-thieu` },
        publisher: { '@id': `${SITE_URL}/#org` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Bài viết', item: `${SITE_URL}/bai-viet` },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div aria-hidden className="glass-scene fixed inset-0 -z-10" />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="text-sm font-semibold text-blue-600">
          <Link href="/" className="hover:underline">
            {SITE_NAME}
          </Link>
          <span className="text-slate-400"> / </span>
          <Link href="/bai-viet" className="hover:underline">
            Bài viết
          </Link>
        </nav>

        <article className="glass rounded-3xl p-6 md:p-8 mt-4 text-slate-600 leading-relaxed">
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mb-2">{article.title}</h1>
          <p className="text-sm text-slate-500 mb-6">
            <Link href="/gioi-thieu" className={ARTICLE_LINK}>
              {ARTICLE_AUTHOR}
            </Link>{' '}
            · <time dateTime={article.published}>{formatArticleDate(article.published)}</time>
          </p>

          {children}

          <aside className="mt-10 rounded-2xl bg-blue-600/10 p-5 text-center">
            <p className="font-display font-bold text-slate-900 mb-3">
              Để {SITE_NAME} tự xếp lịch ôn cho từ vựng của bạn
            </p>
            <a
              href={ARTICLE_APP_URL}
              className="inline-block rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5"
            >
              Dùng miễn phí
            </a>
          </aside>
        </article>
      </main>
    </>
  );
}

/** A captioned image inside an article. Width and height keep the layout still while it loads. */
export function ArticleFigure({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <figure className="my-6">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" className="w-full h-auto rounded-2xl" />
      {caption && <figcaption className="text-xs text-slate-500 mt-2 text-center">{caption}</figcaption>}
    </figure>
  );
}

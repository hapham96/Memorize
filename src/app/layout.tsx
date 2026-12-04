import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Open_Sans } from 'next/font/google';
import './globals.css';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/site';
import { GA_BOOTSTRAP_SCRIPT, isAnalyticsEnabled } from '@/lib/analytics';
import { Analytics } from '@/components/analytics/Analytics';
import { THEME_BOOTSTRAP_SCRIPT } from '@/lib/accent';
import { SIGNUP_SOURCE_BOOTSTRAP_SCRIPT } from '@/lib/signup-source';
import { PASSWORD_RESET_BOOTSTRAP_SCRIPT } from '@/lib/password-reset';
import { UNSUBSCRIBE_BOOTSTRAP_SCRIPT } from '@/lib/unsubscribe';

// Open Sans is engdaily.study's body face; Be Vietnam Pro is an SF-like
// display face for headings, in keeping with the iOS glass look.
//
// Both MUST carry the `vietnamese` subset — the UI copy is Vietnamese and
// characters like ọ / ợ / ệ live only in that subset; a face without it falls
// back to a system font mid-word.
// Open Sans is variable (no `weight` needed); Be Vietnam Pro is not, so its
// weights are listed.
const display = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const body = Open_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-body',
  display: 'swap',
});

// `metadataBase` turns every relative URL below (canonical, OG image) into an
// absolute production URL. Child routes override `title` through the template.
// No canonical or `og:url` here: every route would inherit it, the 404 included.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        {/* Applies the saved accent / dark mode before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        {/* Remembers which link brought the visitor. */}
        <script dangerouslySetInnerHTML={{ __html: SIGNUP_SOURCE_BOOTSTRAP_SCRIPT }} />
        {/* Takes mailed-link tokens out of the URL before analytics sees them. */}
        <script dangerouslySetInnerHTML={{ __html: PASSWORD_RESET_BOOTSTRAP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: UNSUBSCRIBE_BOOTSTRAP_SCRIPT }} />
        {/* Runs before hydration so events fired on mount queue behind `config`. */}
        {isAnalyticsEnabled && <script dangerouslySetInnerHTML={{ __html: GA_BOOTSTRAP_SCRIPT }} />}
      </head>
      <body className="antialiased font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  );
}

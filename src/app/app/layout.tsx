import type { Metadata, Viewport } from 'next';
import { APP_CANONICAL_URL } from '@/lib/site';

// The app itself is a sign-in wall followed by per-account data — nothing a
// search engine can rank. Keep it out of the index (links are still followed)
// so the landing page at `/` is the one result Google shows.
export const metadata: Metadata = {
  title: 'Ứng dụng',
  // Absolute: `metadataBase` is the root domain, which does not serve the app.
  alternates: { canonical: APP_CANONICAL_URL },
  robots: { index: false, follow: true },
};

// Zoom is locked in the app only: without it iOS zooms in on every focused
// input smaller than 16px. The public pages stay zoomable.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return children;
}

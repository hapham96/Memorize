import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

/**
 * Metadata of a public page below the landing page. A page's `openGraph` replaces
 * the layout's whole object, image included, so every field is written out here.
 */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const images = '/opengraph-image';
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'vi_VN', url: path, siteName: SITE_NAME, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Public, indexable pages only. Add each new landing / content page here.
// `lastModified` is the day the page's content last changed, edited by hand.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: '2026-12-01',
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/gioi-thieu`,
      lastModified: '2026-12-01',
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/lien-he`,
      lastModified: '2026-12-01',
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: '2026-12-01',
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}

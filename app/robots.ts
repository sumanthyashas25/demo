import type { MetadataRoute } from 'next';
import { VENUE } from '@/lib/venue-data';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.APP_URL || VENUE.website).replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/staff'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

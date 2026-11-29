import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://taqtix.id';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/events', '/event/', '/eo/', '/about', '/contact', '/help'],
        disallow: ['/api/', '/checkout/', '/e-ticket/', '/dashboard/', '/partner/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

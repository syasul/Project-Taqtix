import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://taqtix.id';
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.taqtix.id/v1';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/events`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/help`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`${API_BASE}/events?limit=100`, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return staticRoutes;

    const json = await res.json();
    const events: any[] = json?.data?.events || json?.data || json?.events || [];

    if (!Array.isArray(events)) return staticRoutes;

    const eventRoutes: MetadataRoute.Sitemap = events
      .filter((ev) => ev?.slug)
      .map((ev) => ({
        url: `${SITE_URL}/event/${ev.slug}`,
        lastModified: ev.updatedAt ? new Date(ev.updatedAt) : new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
      }));

    const organizerSlugs = new Set<string>();
    const organizerRoutes: MetadataRoute.Sitemap = [];
    for (const ev of events) {
      const orgSlug = ev?.organizer?.slug;
      if (orgSlug && !organizerSlugs.has(orgSlug)) {
        organizerSlugs.add(orgSlug);
        organizerRoutes.push({
          url: `${SITE_URL}/eo/${orgSlug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    }

    return [...staticRoutes, ...eventRoutes, ...organizerRoutes];
  } catch {
    return staticRoutes;
  }
}

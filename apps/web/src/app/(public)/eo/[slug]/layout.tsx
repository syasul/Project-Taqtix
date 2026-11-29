import type { Metadata } from 'next';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.taqtix.id/v1';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://taqtix.id';

function resolveAbsoluteImage(url?: string | null): string {
  if (!url) return `${SITE_URL}/logo.png`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const apiOrigin = API_BASE.replace(/\/v1\/?$/, '');
  return `${apiOrigin}${url.startsWith('/') ? url : `/${url}`}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`${API_BASE}/organizers/public/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        title: 'Profil Organizer',
        description: 'Ikuti penyelenggara event resmi di TAQtix.',
      };
    }

    const json = await res.json();
    const data = json?.data || json;
    const org = data?.organizer || data;

    if (!org?.name) {
      return {
        title: 'Profil Organizer',
        description: 'Ikuti penyelenggara event resmi di TAQtix.',
      };
    }

    const metaDesc = (
      org.bio ||
      `Lihat daftar acara terbaru, kabar resmi, dan beli tiket dari ${org.name} di TAQtix.`
    )
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 160);

    const ogImage = resolveAbsoluteImage(org.bannerUrl || org.logoUrl);
    const canonicalUrl = `${SITE_URL}/eo/${org.slug || slug}`;

    return {
      title: `${org.name} (@${org.slug || slug})`,
      description: metaDesc,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: 'profile',
        locale: 'id_ID',
        url: canonicalUrl,
        siteName: 'TAQtix',
        title: `${org.name} — Event Organizer | TAQtix`,
        description: metaDesc,
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: org.name,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${org.name} — Event Organizer | TAQtix`,
        description: metaDesc,
        images: [ogImage],
      },
    };
  } catch {
    return {
      title: 'Profil Organizer',
      description: 'Ikuti penyelenggara event resmi di TAQtix.',
    };
  }
}

export default function OrganizerPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

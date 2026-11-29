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

    const res = await fetch(`${API_BASE}/events/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        title: 'Detail Event',
        description: 'Beli tiket event resmi dan terpercaya di TAQtix.',
      };
    }

    const json = await res.json();
    const event = json?.data || json;

    if (!event?.title) {
      return {
        title: 'Detail Event',
        description: 'Beli tiket event resmi dan terpercaya di TAQtix.',
      };
    }

    const categories: any[] = Array.isArray(event.ticketCategories) ? event.ticketCategories : [];
    const prices = categories.map((c) => Number(c.price)).filter((p) => !Number.isNaN(p));
    const minPrice = prices.length > 0 ? Math.min(...prices) : null;

    const priceText =
      minPrice === null
        ? ''
        : minPrice === 0
          ? 'Tiket Gratis'
          : `Mulai dari Rp ${minPrice.toLocaleString('id-ID')}`;

    const dateText = event.isDateTba
      ? 'Jadwal segera diumumkan'
      : event.startDate
        ? new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }).format(new Date(event.startDate))
        : '';

    const cleanDesc = (event.description || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const metaDesc = [dateText, event.location, priceText, cleanDesc]
      .filter(Boolean)
      .join(' • ')
      .slice(0, 160);

    const ogImage = resolveAbsoluteImage(event.bannerUrl);
    const canonicalUrl = `${SITE_URL}/event/${event.slug || slug}`;

    return {
      title: event.title,
      description: metaDesc || `Beli tiket resmi ${event.title} di TAQtix.`,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: 'website',
        locale: 'id_ID',
        url: canonicalUrl,
        siteName: 'TAQtix',
        title: `${event.title} | TAQtix`,
        description: metaDesc || `Beli tiket resmi ${event.title} di TAQtix.`,
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: event.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${event.title} | TAQtix`,
        description: metaDesc || `Beli tiket resmi ${event.title} di TAQtix.`,
        images: [ogImage],
      },
    };
  } catch {
    return {
      title: 'Detail Event',
      description: 'Beli tiket event resmi dan terpercaya di TAQtix.',
    };
  }
}

export default function EventDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

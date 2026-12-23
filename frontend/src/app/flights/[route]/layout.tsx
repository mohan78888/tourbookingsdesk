import type { Metadata } from 'next';

interface RouteLayoutProps {
  children: React.ReactNode;
  params: Promise<{ route: string }>;
}

function parseRouteCodes(route: string): { origin: string; destination: string; slug: string } {
  const safeRoute = route.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const [rawOrigin = '', rawDestination = ''] = safeRoute.split('-to-');
  return {
    origin: rawOrigin.toUpperCase(),
    destination: rawDestination.toUpperCase(),
    slug: safeRoute,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ route: string }>;
}): Promise<Metadata> {
  const { route } = await params;
  const { origin, destination, slug } = parseRouteCodes(route || '');

  const hasPair = Boolean(origin && destination);
  const title = hasPair
    ? `Cheap Flights from ${origin} to ${destination}`
    : 'Flight Route Deals';
  const description = hasPair
    ? `Compare live airfares from ${origin} to ${destination} on TourBookingsDesk. Call +1 (888) 791-8007 for unpublished offline phone deals and 24/7 booking support.`
    : 'Compare domestic and international flight routes on TourBookingsDesk with 24/7 travel concierge support.';
  const canonicalUrl = `https://tourbookingsdesk.com/flights/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | TourBookingsDesk`,
      description,
      url: canonicalUrl,
      siteName: 'TourBookingsDesk',
      type: 'website',
      images: [
        {
          url: '/flight%20hero/flight-hero-wing.jpg',
          width: 2000,
          height: 1333,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | TourBookingsDesk`,
      description,
      images: ['/flight%20hero/flight-hero-wing.jpg'],
    },
  };
}

export default function FlightRouteLayout({ children }: RouteLayoutProps) {
  return <>{children}</>;
}

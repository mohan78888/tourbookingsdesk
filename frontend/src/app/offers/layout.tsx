import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Exclusive Flight Offers & Promo Codes',
  description: 'Discover international, domestic, and seasonal flight offers and promo codes on TourBookingsDesk. Call +1 (888) 791-8007 for unpublished phone-only fares.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/offers',
  },
  openGraph: {
    title: 'Exclusive Flight Offers & Promo Codes | TourBookingsDesk',
    description: 'Save on domestic and international airfare with limited-seat flight offers and promo codes.',
    url: 'https://tourbookingsdesk.com/offers',
    siteName: 'TourBookingsDesk',
    type: 'website',
    images: [
      {
        url: '/flight%20hero/flight-hero-wing.jpg',
        width: 2000,
        height: 1333,
        alt: 'TourBookingsDesk Exclusive Flight Offers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Flight Offers & Promo Codes | TourBookingsDesk',
    description: 'Exclusive international and domestic flight promo codes on TourBookingsDesk.',
    images: ['/flight%20hero/flight-hero-wing.jpg'],
  },
};

export default function OffersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

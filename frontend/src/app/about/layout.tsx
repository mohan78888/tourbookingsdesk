import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn how TourBookingsDesk helps travelers compare domestic and international flights, daily flight deals, and promo offers with 24/7 travel support.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/about',
  },
  openGraph: {
    title: 'About Us | TourBookingsDesk',
    description: 'Discover how TourBookingsDesk simplifies flight booking and travel planning with 24/7 concierge assistance.',
    url: 'https://tourbookingsdesk.com/about',
    siteName: 'TourBookingsDesk',
    type: 'website',
    images: [
      {
        url: '/flight%20hero/flight-hero-wing.jpg',
        width: 2000,
        height: 1333,
        alt: 'About TourBookingsDesk',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | TourBookingsDesk',
    description: 'Search flights and daily deals with 24/7 support on TourBookingsDesk.',
    images: ['/flight%20hero/flight-hero-wing.jpg'],
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

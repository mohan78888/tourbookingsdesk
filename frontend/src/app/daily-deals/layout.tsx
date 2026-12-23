import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Deals & Unpublished Airline Ticket Deals',
  description: 'Book cheap domestic and international flights starting from $49. Compare 500+ airlines, unlock secret unpublished offline deals, and get 24/7 ticket support at +1 (888) 791-8007.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/daily-deals',
  },
  openGraph: {
    title: 'Daily Deals & Unpublished Airline Ticket Deals | Tour Bookings Desk',
    description: 'Save up to 40% on domestic & international flights with 24/7 travel concierge phone assistance.',
    url: 'https://tourbookingsdesk.com/daily-deals',
    siteName: 'Tour Bookings Desk',
    type: 'website',
    images: [
      {
        url: '/daily-deals/daily-deals-hero.jpg',
        width: 2000,
        height: 1143,
        alt: 'TourBookingsDesk Daily Flight Deals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daily Deals & Unpublished Airline Deals | Tour Bookings Desk',
    description: 'Compare 500+ airlines with instant 24/7 ticket concierge phone assistance.',
    images: ['/daily-deals/daily-deals-hero.jpg'],
  },
};

export default function DailyDealsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

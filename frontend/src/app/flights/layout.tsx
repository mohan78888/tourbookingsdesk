import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Airline Tickets & Domestic Flight Deals',
  description: 'Search, compare, and book domestic and international flights across 500+ airlines. Fast e-ticketing and 24/7 travel desk phone support at +1 (888) 791-8007.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/flights',
  },
  openGraph: {
    title: 'Airline Tickets & Domestic Flight Deals | Tour Bookings Desk',
    description: 'Compare live fares across 500+ global airlines with 24/7 travel concierge phone assistance.',
    url: 'https://tourbookingsdesk.com/flights',
    siteName: 'Tour Bookings Desk',
    type: 'website',
    images: [
      {
        url: '/flight%20hero/flight-hero-wing.jpg',
        width: 2000,
        height: 1333,
        alt: 'TourBookingsDesk Airline Tickets & Flight Deals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Flight Deals | Tour Bookings Desk',
    description: 'Book cheap domestic and international flights with instant 24/7 phone support.',
    images: ['/flight%20hero/flight-hero-wing.jpg'],
  },
};

export default function FlightsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

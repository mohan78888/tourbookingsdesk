import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '24/7 Customer Service & Booking Support Desk',
  description: 'Reach TourBookingsDesk 24/7 Customer Service Desk. Call toll-free at +1 (888) 791-8007 or email care@tourbookingsdesk.com for flight modifications, cancellations, and offline booking deals.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/customer-service',
  },
  openGraph: {
    title: '24/7 Customer Service & Booking Support Desk | Tour Bookings Desk',
    description: 'Round-the-clock live phone and email support for flight and travel bookings.',
    url: 'https://tourbookingsdesk.com/customer-service',
    siteName: 'Tour Bookings Desk',
    type: 'website',
  },
};

export default function CustomerServiceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

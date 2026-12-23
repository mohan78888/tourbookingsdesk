import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Understand how TourBookingsDesk uses essential, functional, performance, and analytics cookies to deliver a safe, personalized flight and travel booking experience.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/cookie-policy',
  },
  openGraph: {
    title: 'Cookie Policy | Tour Bookings Desk',
    description: 'Learn about our cookie usage, data privacy practices, and how to manage your cookie preferences.',
    url: 'https://tourbookingsdesk.com/cookie-policy',
    siteName: 'Tour Bookings Desk',
    type: 'website',
  },
};

export default function CookiePolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact TourBookingsDesk 24/7 at +1 (888) 791-8007 or email care@tourbookingsdesk.com for flight inquiries, unpublished phone fares, and booking support.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/contact',
  },
  openGraph: {
    title: 'Contact Us | TourBookingsDesk',
    description: 'Reach our 24/7 travel desk via phone or email care@tourbookingsdesk.com for flight assistance.',
    url: 'https://tourbookingsdesk.com/contact',
    siteName: 'TourBookingsDesk',
    type: 'website',
    images: [
      {
        url: '/flight%20hero/flight-hero-wing.jpg',
        width: 2000,
        height: 1333,
        alt: 'Contact TourBookingsDesk',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | TourBookingsDesk',
    description: 'Call +1 (888) 791-8007 or email care@tourbookingsdesk.com for 24/7 flight support.',
    images: ['/flight%20hero/flight-hero-wing.jpg'],
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

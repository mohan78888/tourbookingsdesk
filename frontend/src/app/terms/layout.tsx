import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Review the Terms & Conditions for booking domestic and international flights with TourBookingsDesk.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/terms',
  },
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

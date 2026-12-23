import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Read the Terms of Use governing access to TourBookingsDesk.com, operated by tourhelpdeskinc. Questions can be sent to care@tourbookingsdesk.com.',
  alternates: {
    canonical: 'https://tourbookingsdesk.com/terms-of-use',
  },
};

export default function TermsOfUseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

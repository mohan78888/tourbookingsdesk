export const CONTACT_INFO = {
  HOTLINE_NUMBER: '1888 791 8007',
  HOTLINE_TEL: 'tel:18887918007',
  HOTLINE_DISPLAY: '1888 791 8007',
  SUPPORT_EMAIL: 'care@tourbookingsdesk.com',
  LEGAL_EMAIL: 'legal@tourbookingsdesk.com',
  AVAILABILITY: '24/7 Booking Desk',
} as const;

export const SITE_CONFIG = {
  NAME: 'Tour Bookings Desk',
  TAGLINE: 'Cheap Flights & Travel Packages',
  DESCRIPTION: 'Find cheap unpublished offline flights and exclusive daily deals. Call our booking desk for special offline discounts.',
} as const;

export interface NavItem {
  label: string;
  href: string;
  viewKey: string;
  iconName?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Flights', href: '/', viewKey: 'home' },
  { label: 'Offers', href: '/offers', viewKey: 'offers' },
  { label: 'Daily Deals', href: '/daily-deals', viewKey: 'daily-deals' },
  { label: 'Customer Support', href: '/customer-service', viewKey: 'customer-service' },
  { label: 'About Us', href: '/about', viewKey: 'about' },
];

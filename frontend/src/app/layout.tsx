import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "../context/ThemeContext";
import { ToastProvider } from "../context/ToastContext";
import { CookieConsentProvider } from "../context/CookieConsentContext";
import CookieConsentBanner from "../components/common/CookieConsentBanner";
import CookiePreferencesModal from "../components/common/CookiePreferencesModal";
import GoogleAuthProvider from "./providers/GoogleAuthProvider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://tourbookingsdesk.com'),
  alternates: {
    canonical: './',
  },
  title: {
    default: "TourBookingsDesk — Flights & Daily Deals",
    template: "%s | TourBookingsDesk",
  },
  description: "TourBookingsDesk helps you search and book domestic & international flights and daily flight deals with 24/7 travel support and exclusive offline phone fares.",
  keywords: [
    "tourbookingsdesk",
    "tour bookings desk",
    "flight booking",
    "daily flight deals",
    "cheap flights",
    "travel deals",
    "airline tickets",
    "last minute flights",
    "unpublished airfares"
  ],
  authors: [{ name: "TourBookingsDesk", url: "https://tourbookingsdesk.com" }],
  creator: "TourBookingsDesk",
  publisher: "TourBookingsDesk",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "TourBookingsDesk — Flights & Daily Deals",
    description: "Compare live fares across 500+ airlines on TourBookingsDesk. Fast, secure booking requests with 24/7 travel concierge.",
    url: "https://tourbookingsdesk.com",
    siteName: "TourBookingsDesk",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/flight%20hero/flight-hero-wing.jpg",
        width: 2000,
        height: 1333,
        alt: "TourBookingsDesk — Flights, Daily Deals & 24/7 Travel Support",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TourBookingsDesk — Flights & Daily Deals",
    description: "Compare and book cheap flights with 24/7 assistance on TourBookingsDesk.",
    images: ["/flight%20hero/flight-hero-wing.jpg"],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '64x64', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["TravelAgency", "Organization"],
        "@id": "https://tourbookingsdesk.com/#organization",
        "name": "TourBookingsDesk",
        "alternateName": ["Tour Bookings Desk", "Tour Bookings Desk Inc"],
        "url": "https://tourbookingsdesk.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://tourbookingsdesk.com/tourbookingsdesk.png",
          "caption": "TourBookingsDesk"
        },
        "image": "https://tourbookingsdesk.com/tourbookingsdesk.png",
        "description": "TourBookingsDesk is an online travel booking platform and 24/7 travel concierge providing flight comparisons, unpublished offline airline fares, and promo offers.",
        "telephone": "+1-888-791-8007",
        "email": "care@tourbookingsdesk.com",
        "priceRange": "$$",
        "currenciesAccepted": "USD, CAD, INR, EUR, GBP, AED",
        "paymentAccepted": "Credit Card, Debit Card, Net Banking, UPI",
        "contactPoint": [
          {
            "@type": "ContactPoint",
            "telephone": "+1-888-791-8007",
            "contactType": "customer service",
            "contactOption": "TollFree",
            "areaServed": ["US", "CA", "IN", "GB", "AE"],
            "availableLanguage": ["English", "Hindi"],
            "hoursAvailable": {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday"
              ],
              "opens": "00:00",
              "closes": "23:59"
            }
          }
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://tourbookingsdesk.com/#website",
        "url": "https://tourbookingsdesk.com",
        "name": "TourBookingsDesk",
        "alternateName": "Tour Bookings Desk",
        "publisher": {
          "@id": "https://tourbookingsdesk.com/#organization"
        }
      }
    ]
  };

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${plusJakartaSans.className} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
      </head>
      <body className={`${plusJakartaSans.className} min-h-full flex flex-col`}>
        <ThemeProvider>
          <ToastProvider>
            <CookieConsentProvider>
              <GoogleAuthProvider>
                {children}
                <CookieConsentBanner />
                <CookiePreferencesModal />
              </GoogleAuthProvider>
            </CookieConsentProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

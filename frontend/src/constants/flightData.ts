export interface FlightOffer {
  id: string;
  category: 'International' | 'Domestic' | 'Business' | 'Student';
  badgeLabel: string;
  code: string;
  title: string;
  validity: string;
  bgClass: string;
}

export const FLIGHT_OFFERS: FlightOffer[] = [
  {
    id: "f1",
    category: "International",
    badgeLabel: "International Flight",
    code: "FLYHIGH",
    title: "Save up to $250 on transatlantic flights",
    validity: "Valid till 31 Aug",
    bgClass: "bg-gradient-to-br from-[#FEE2E2] via-[#FECACA] to-[#FEF3C7]",
  },
  {
    id: "f2",
    category: "Business",
    badgeLabel: "Business Class",
    code: "BIZLUX",
    title: "Flat $500 Off on Business Class seats",
    validity: "Valid till 15 Aug",
    bgClass: "bg-gradient-to-br from-[#FEF08A] via-[#FACC15] to-[#EAB308]",
  },
  {
    id: "f3",
    category: "Domestic",
    badgeLabel: "Domestic Flight",
    code: "FLYUS50",
    title: "Save $50 on US domestic round trips",
    validity: "Valid till 31 Jul",
    bgClass: "bg-gradient-to-br from-[#DCFCE7] via-[#BBF7D0] to-[#FEF08A]",
  },
  {
    id: "f4",
    category: "Student",
    badgeLabel: "Student Special",
    code: "STUDENTX",
    title: "Extra 15% Off + 1 Free Extra Baggage",
    validity: "Valid till 30 Sep",
    bgClass: "bg-gradient-to-br from-[#FEE2E2] via-[#FCE7F3] to-[#FFEDD5]",
  },
  {
    id: "f5",
    category: "International",
    badgeLabel: "Europe Special",
    code: "EUROFLY",
    title: "Up to $300 Instant Discount to Europe",
    validity: "Valid till 31 Aug",
    bgClass: "bg-gradient-to-br from-[#FCE7F3] via-[#FECACA] to-[#FDE68A]",
  }
];

export interface DestinationDeal {
  id: string;
  name: string;
  dates: string;
  price: string;
  img: string;
}

export const TOP_DESTINATIONS: DestinationDeal[] = [
  {
    id: '1',
    name: 'London',
    dates: '25AUG26-18SEP26',
    price: '$474',
    img: '/Images/Flight/London Retun Fare.webp',
  },
  {
    id: '2',
    name: 'Hong kong',
    dates: '25FEB27-04MAR27',
    price: '$577',
    img: '/Images/Flight/Dubai Retun Fare.webp',
  },
  {
    id: '3',
    name: 'Cape town',
    dates: '05SEP26-17OCT26',
    price: '$469',
    img: '/Images/Flight/Capetown Retun Fare.webp',
  },
  {
    id: '4',
    name: 'Singapore',
    dates: '04SEP26-30SEP26',
    price: '$557',
    img: '/Images/Flight/Singapore Retun Fare.webp',
  },
  {
    id: '5',
    name: 'Sint Maarteen',
    dates: '24JAN27-01FEB27',
    price: '$508',
    img: '/Images/Flight/Cancun Retun Fare.webp',
  },
  {
    id: '6',
    name: 'Sydney',
    dates: '16SEP26-30SEP26',
    price: '$463',
    img: '/Images/Flight/Sydney Retun Fare.webp',
  },
  {
    id: '7',
    name: 'Dubai',
    dates: '19DEC26-15JAN27',
    price: '$405',
    img: '/Images/Flight/Tokyo Retun Fare.webp',
  },
  {
    id: '8',
    name: 'Seoul',
    dates: '06SEP26-20SEP26',
    price: '$565',
    img: '/Images/Flight/Beijing Retun Fare.webp',
  },
  {
    id: '9',
    name: 'Paris',
    dates: '04AUG26-31AUG26',
    price: '$368',
    img: '/Images/Flight/paris return fare.webp',
  },
];

export interface CheapFlightFaq {
  q: string;
  a: string;
}

export const CHEAP_FLIGHT_FAQS: CheapFlightFaq[] = [
  {
    q: "How do I find lower flight fares on TourBookingsDesk?",
    a: "Enter your departure city, destination, and travel dates in the search box to compare available options side by side. If your route looks pricey online, call +1 (888) 791-8007 and our booking desk can check offline phone-only inventory for you."
  },
  {
    q: "Why are certain discounted airfares only shared over the phone?",
    a: "Some airline partners restrict contracted or consolidated fares from being displayed publicly on websites. Speaking directly with a TourBookingsDesk agent lets you check those unpublished rates before you decide."
  },
  {
    q: "What happens after I submit a flight booking request?",
    a: "Once you submit your traveler and route details, our desk reviews current seat availability and the latest airline fare before finalizing your reservation. You receive a follow-up update by email or phone so nothing is guessed or silently changed."
  },
  {
    q: "How do flight changes, cancellations, and refunds work?",
    a: "Every ticket follows the specific airline's fare rules for date changes, rebooking, and cancellations. Reach out to our team at +1 (888) 791-8007 or email care@tourbookingsdesk.com and we will walk you through eligible options and airline terms."
  },
  {
    q: "Do quoted flight prices include taxes and carrier fees?",
    a: "Yes. Any mandatory government taxes and applicable carrier charges are clearly reviewed before you confirm a booking, so you know the full fare breakdown upfront without surprise checkout add-ons."
  },
  {
    q: "When is a good time to compare flights for lower prices?",
    a: "Booking earlier and staying flexible by a day or two often opens up better fare buckets, especially on busy domestic and international routes. For urgent or last-minute travel, calling our desk helps you quickly spot remaining seats."
  },
  {
    q: "How can I reach TourBookingsDesk customer support?",
    a: "You can call our toll-free 24/7 booking desk at +1 (888) 791-8007 or send your inquiry to care@tourbookingsdesk.com. Include your travel dates or booking request reference so our team can assist faster."
  }
];

export const WHY_CHOOSE_US_ITEMS = [
  {
    title: "Wide Airline Comparison",
    desc: "Compare routes, stops, and fare options across major domestic and international carriers in one search."
  },
  {
    title: "Global Route Coverage",
    desc: "Plan one-way or round-trip journeys between popular hubs and regional airports worldwide."
  },
  {
    title: "Guided Booking Requests",
    desc: "Submit your itinerary safely online while our team confirms live availability and fare rules with you before issuance."
  },
  {
    title: "24/7 Phone & Email Desk",
    desc: "Reach real agents at +1 (888) 791-8007 or care@tourbookingsdesk.com for new trips, route changes, and cancellation questions."
  },
  {
    title: "Offline & Seasonal Savings",
    desc: "Ask about unpublished phone-only fares and limited-seat promotions alongside live online results."
  },
  {
    title: "Clear Upfront Fare Details",
    desc: "See applicable taxes, stops, and travel details clearly before confirming so you can travel with confidence."
  }
];

export const TOP_AIRLINE_ROUTES = [
  "American Airlines to Chicago",
  "Aero Mexico to Cancun",
  "Air Canada to Nassau",
  "Air New Zealand to Auckland",
  "Air Portugal to Lisbon",
  "Alaska Airlines to Anchorage",
  "British Airways to London",
  "Cathay Pacific to Hong Kong",
  "Delta Air Lines to Atlanta",
  "Emirates Air to Dubai",
  "Etihad Airways to Abu Dhabi",
  "Frontier Airlines to Miami",
];

export const GLOBAL_FLIGHTS = [
  "Hawaiian Airlines to Honolulu",
  "Iberia to Madrid",
  "Japan Airlines to Tokyo",
  "Korean Air to Seoul",
  "JetBlue Airways to Boston",
  "KLM to Paris",
  "Lufthansa to Berlin",
  "Qantas Airways to Sydney",
  "Singapore Airlines to Singapore",
  "Southwest Airlines to Los Angeles",
  "Spirit Airline to Austin",
  "United Airlines to Sint Maarten",
];


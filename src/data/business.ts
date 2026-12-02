export const BASE_URL = 'https://www.pt7.nl';

/** Public return-policy URL for equipment. Google Merchant Center uses this link. */
export const EQUIPMENT_RETURN_POLICY_PATH = '/equipment-return-policy/';
export const EQUIPMENT_RETURN_POLICY_URL = `${BASE_URL}${EQUIPMENT_RETURN_POLICY_PATH}`;

/** PT7 Academy Terms & Conditions (English only). */
export const ACADEMY_TERMS_PATH = '/academy/terms/';

export const SCHEMA_IDS = {
  organization: `${BASE_URL}/#organization`,
  localBusiness: `${BASE_URL}/#localbusiness`,
  founder: `${BASE_URL}/#founder`,
  website: `${BASE_URL}/#website`,
} as const;

/** Social profiles linked in the footer; also part of schema `sameAs`. */
export const socialProfiles = [
  { name: 'Instagram', url: 'https://www.instagram.com/pt7amsterdam' },
  { name: 'Facebook', url: 'https://www.facebook.com/ptstudio7' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/pt7' },
] as const;

export const business = {
  name: 'PT7 Pilates',
  alternateName: [
    'PT7',
    'PT Studio 7',
    'PT7 - Pilates & Strength Training Amsterdam Zuid',
  ],
  url: BASE_URL,
  logo: `${BASE_URL}/assets/images/pt7logo.webp`,
  description:
    "Boutique Reformer Pilates studio at Amsterdam Museumplein offering small group classes (max 5), private sessions, TRX, and strength training with 15+ years of expertise.",
  foundingDate: '2009',
  /** Founded in Türkiye; the Amsterdam studio opened in 2023. */
  foundingLocation: 'Türkiye',
  telephone: '+31685162693',
  email: 'info@pt7.nl',
  priceRange: '€€',
  paymentAccepted: 'Credit Card, Cash, Bank Transfer',
  currenciesAccepted: 'EUR',
  availableLanguage: ['English', 'Dutch', 'Turkish'],
  areaServed: 'Amsterdam',
  hasMap: 'https://maps.app.goo.gl/wrhyzYbov9eiGQJw5',

  images: [
    `${BASE_URL}/assets/images/studio.webp`,
    `${BASE_URL}/assets/images/reformer_1.webp`,
    `${BASE_URL}/assets/images/tower_reformer_1.webp`,
  ],

  address: {
    streetAddress: 'Van Baerlestraat 76C',
    addressLocality: 'Amsterdam',
    postalCode: '1071 BB',
    addressRegion: 'Noord-Holland',
    addressCountry: 'NL',
  },

  geo: {
    latitude: 52.3573109,
    longitude: 4.8788535,
  },

  openingHours: [
    { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '20:00' },
    { dayOfWeek: ['Saturday', 'Sunday'], opens: '09:00', closes: '13:00' },
  ],

  sameAs: [
    ...socialProfiles.map((profile) => profile.url),
    'https://classpass.com/studios/pt7-amsterdam',
    'https://www.google.com/maps?cid=16450626326549634329',
    'https://www.mindbodyonline.com/explore/locations/pt-studio-7',
  ],

  knowsAbout: [
    'Pilates',
    'Reformer Pilates',
    'Tower Reformer',
    'Cadillac Pilates',
    'One-on-one Training',
    'TRX',
    'Strength Training',
    'Small Group Training',
  ],

  rating: {
    value: '4.8',
    count: '38',
    best: '5',
    worst: '1',
  },

  founder: {
    name: 'Elif Arzu Ogan',
    givenName: 'Elif',
    familyName: 'Ogan',
    jobTitle: 'Owner & Master Instructor',
    description:
      'Certified Pilates instructor with 15+ years of experience, specializing in Reformer Pilates, functional training, and pregnancy Pilates.',
    image: `${BASE_URL}/assets/images/elif.webp`,
    url: `${BASE_URL}/trainer/elif/`,
    knowsAbout: [
      'Reformer Pilates',
      'Polestar Pilates',
      'Strength Training',
      'Pregnancy Pilates',
      'Postnatal Fitness',
    ],
  },
} as const;

/** Current studio address for visible copy; changing `business.address` updates every page that uses these. */
export const studioStreet = business.address.streetAddress;
export const studioAddressLine = `${business.address.streetAddress}, ${business.address.postalCode} ${business.address.addressLocality}`;

type OpeningDay = (typeof business.openingHours)[number]['dayOfWeek'][number];

export function studioHoursFor(day: OpeningDay) {
  const slot = business.openingHours.find((entry) =>
    (entry.dayOfWeek as readonly string[]).includes(day),
  );
  if (!slot) {
    throw new Error(`Missing opening hours for ${day}`);
  }
  return slot;
}

export function formatOpeningClock(slot: { readonly opens: string; readonly closes: string }) {
  return `${slot.opens}–${slot.closes}`;
}

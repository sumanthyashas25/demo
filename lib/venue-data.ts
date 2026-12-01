export const VENUE = {
  name: 'Barrel House Bar & Kitchen',
  shortName: 'Barrel House',
  category: 'Restaurant, Pub & Restobar',
  tagline: 'Good Food. Great Spirits. Better Company.',
  address:
    '53/A, Bannerghatta Road, Near Royal Meenakshi Mall, Pai Layout, Kalena Agrahara, Bengaluru, Karnataka – 560076, India',
  shortAddress: '53/A, Bannerghatta Road, Near Royal Meenakshi Mall, Bengaluru 560076',
  phone: '+91 99450 20497',
  phoneHref: 'tel:+919945020497',
  altPhone: '+91 80 4110 7787',
  altPhoneHref: 'tel:+918041107787',
  website: 'https://barrelhousebng.com/',
  instagramHandle: '@barrelhouseblr.in',
  instagramUrl: 'https://www.instagram.com/barrelhouseblr.in/',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Barrel+House+Bar+and+Kitchen+Bannerghatta+Road+Bengaluru',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=Barrel+House+Bar+%26+Kitchen,+53/A,+Bannerghatta+Road,+Near+Royal+Meenakshi+Mall,+Bengaluru+560076&output=embed',
  workingDays: 'Monday to Sunday',
  hoursNote: '12:00 PM – 11:30 PM (Daily · Subject to local excise regulations)',
  cuisines: ['North Indian', 'Chinese', 'Continental', 'South Indian', 'Multi-Cuisine'],
  seo: {
    title: 'Barrel House Bar & Kitchen | Restaurant & Restobar in Bannerghatta Road, Bangalore',
    description:
      'Experience multi-cuisine dining, refreshing beverages, entertainment and memorable celebrations at Barrel House Bar & Kitchen near Royal Meenakshi Mall, Bangalore.',
    keywords: [
      'Barrel House Bangalore',
      'Barrel House Bar and Kitchen',
      'Bannerghatta Road restaurants',
      'South Bangalore pubs',
      'restobar near Meenakshi Mall',
      'multi-cuisine restaurant',
      'birthday party venues Bangalore',
      'corporate party venues Bannerghatta Road',
    ],
  },
} as const;

export const VENUE_IMAGES = {
  logo: '/assets/aistudio/logo_813e5bf9.jpg',
  logoWhite: '/assets/barrel-house-logo-white.png',
  goldenFeatureWall: '/assets/aistudio/Barrel_House_Golden_Feature_Wall_3c93422c.png',
  barCounter: '/assets/aistudio/unnamed_4d71a2d8.webp',
  muralCourtyard: '/assets/aistudio/unnamed__1__e001fea2.webp',
  exterior: '/assets/aistudio/unnamed__1__d5116d5a.jpg',
  goldWallPortrait: '/assets/aistudio/unnamed_02da487d.jpg',
  goldWallSquare:
    '/assets/aistudio/barrel-house-bannerghatta-road-bangalore-fine-dining-restaurants-rs-1000-to-rs-2000--z70feu6jde-250_0e7c3db8.webp',
  sportsScreen: '/assets/aistudio/unnamed__3__6f7688d7.webp',
  mezzanine: '/assets/aistudio/unnamed__2__a8ad018d.webp',
  barrel: '/assets/barrel-pyramid-cutout.png',
  barrelOriginal: '/assets/aistudio/images__1__c8640d6a.jpg',
  barrelLegacy: '/assets/aistudio/natural-oak-wooden-barrel_244b5893.jpg',
} as const;

export const GALLERY_ITEMS = [
  {
    id: 'golden-feature-wall',
    src: VENUE_IMAGES.goldenFeatureWall,
    title: 'The Antique Gold Emblem Wall',
    category: 'Interiors',
    caption: 'Signature slatted black architectural backdrop with glowing antique gold emblem.',
  },
  {
    id: 'bar-counter',
    src: VENUE_IMAGES.barCounter,
    title: 'The Illuminated Bar Counter',
    category: 'Beverages & Bar',
    caption: 'Backlit bottle wall, ribbed timber bar front, and handcrafted pours.',
  },
  {
    id: 'mural-courtyard',
    src: VENUE_IMAGES.muralCourtyard,
    title: 'Cosmic Mural & Central Courtyard',
    category: 'Interiors',
    caption: 'Skylit double-height hall anchored by bespoke street art and lush greens.',
  },
  {
    id: 'mezzanine-seating',
    src: VENUE_IMAGES.mezzanine,
    title: 'Mezzanine & Fountain Lounge',
    category: 'Ambience',
    caption: 'Upper-deck dining overlooking the glowing central water feature.',
  },
  {
    id: 'sports-screening',
    src: VENUE_IMAGES.sportsScreen,
    title: 'Match-Day Screening Zone',
    category: 'Sports & Events',
    caption: 'Big-screen live cricket and football screenings with plush armchair seating.',
  },
  {
    id: 'gold-emblem-wall',
    src: VENUE_IMAGES.goldWallSquare,
    title: 'The Copper & Gold Emblem Corner',
    category: 'Ambience',
    caption: 'Warm fluted timber backdrop designed for evening catch-ups and celebrations.',
  },
  {
    id: 'evening-lounge',
    src: VENUE_IMAGES.goldWallPortrait,
    title: 'Intimate Booth Seating',
    category: 'Interiors',
    caption: 'Low-lit booths crafted for relaxed conversations and late-evening cocktails.',
  },
  {
    id: 'bannerghatta-facade',
    src: VENUE_IMAGES.exterior,
    title: 'Bannerghatta Road Entrance',
    category: 'Outdoor & Facade',
    caption: 'Situated steps away from Royal Meenakshi Mall in Kalena Agrahara.',
  },
] as const;

export const EXPERIENCES_LIST = [
  {
    number: '01',
    title: 'Live Music & Entertainment',
    description:
      'Acoustic sets, curated weekend playlists, and high-energy evening sessions that turn dinner into a night out.',
  },
  {
    number: '02',
    title: 'Sports Screening',
    description:
      'Catch live cricket, Premier League football, and major tournaments on our oversized courtyard projection screen.',
  },
  {
    number: '03',
    title: 'Outdoor & Courtyard Dining',
    description:
      'Breezy skylit courtyard seating surrounded by indoor greenery and warm pendant light.',
  },
  {
    number: '04',
    title: 'Family Dining',
    description:
      'Spacious mezzanine and lounge tables welcoming families for relaxed afternoon lunches and Sunday feasts.',
  },
  {
    number: '05',
    title: 'After-Work & Weekend Gatherings',
    description:
      'Unwind after work with crisp draught pours, bar bites, and lively company along Bannerghatta Road.',
  },
  {
    number: '06',
    title: 'Celebrations & Private Events',
    description:
      'Tailored group menus and dedicated zones for birthdays, anniversaries, corporate mixers, and team outings.',
  },
] as const;

export const CELEBRATION_TYPES = [
  'Birthday Parties',
  'Corporate Events',
  'Anniversary Celebrations',
  'Private Gatherings',
  'Friends & Family Reunions',
  'Team Outings',
  'Weekend Celebrations',
] as const;

import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { PageTransition } from '@/components/PageTransition';
import { AmbientBars } from '@/components/AmbientBars';
import { ReserveTransitionProvider } from '@/components/ReserveTableTransition';
import { BarrelLoader } from '@/components/BarrelLoader';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const siteUrl = process.env.APP_URL || VENUE.website;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0a09',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: VENUE.seo.title,
    template: '%s | Barrel House Bar & Kitchen',
  },
  description: VENUE.seo.description,
  keywords: [...VENUE.seo.keywords],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: VENUE.name,
    title: VENUE.seo.title,
    description: VENUE.seo.description,
    images: [
      {
        url: VENUE_IMAGES.goldenFeatureWall,
        width: 1200,
        height: 675,
        alt: 'Barrel House Bar & Kitchen golden emblem wall on Bannerghatta Road',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: VENUE.seo.title,
    description: VENUE.seo.description,
    images: [VENUE_IMAGES.goldenFeatureWall],
  },
  icons: {
    icon: '/assets/test-crest-32.png',
    apple: '/assets/test-crest-512.png',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const restaurantJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BarOrPub',
  name: VENUE.name,
  description: VENUE.seo.description,
  url: siteUrl,
  telephone: VENUE.phone,
  servesCuisine: VENUE.cuisines,
  priceRange: '₹₹',
  image: [
    VENUE_IMAGES.goldenFeatureWall,
    VENUE_IMAGES.barCounter,
    VENUE_IMAGES.muralCourtyard,
    VENUE_IMAGES.exterior,
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress:
      '53/A, Bannerghatta Road, Near Royal Meenakshi Mall, Pai Layout, Kalena Agrahara',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560076',
    addressCountry: 'IN',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '12:00',
      closes: '23:30',
    },
  ],
  sameAs: [VENUE.website, VENUE.instagramUrl],
  acceptsReservations: 'True',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#0b0a09] text-[#f4efe6] font-sans"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }}
        />
        <ErrorBoundary>
          <FirebaseProvider>
            <BarrelLoader />
            <ReserveTransitionProvider>
              <SiteHeader />
              <main className="flex-1 overflow-x-clip">
                <PageTransition>{children}</PageTransition>
              </main>
              <SiteFooter />
              <AmbientBars />
            </ReserveTransitionProvider>
          </FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}

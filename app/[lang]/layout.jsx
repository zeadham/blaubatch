import '../globals.css'
import { notFound } from 'next/navigation'
import { LOCALES, isRTL } from '@/lib/i18n'
import { LocaleProvider } from '@/components/LocaleProvider'
import { AR_DICT } from '@/lib/ar'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import WhatsApp from '@/components/WhatsApp'
import CookieConsent from '@/components/CookieConsent'
import ContactClickTracker from '@/components/ContactClickTracker'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import MetaPixel from '@/components/MetaPixel'
import LinkedInInsightTag from '@/components/LinkedInInsightTag'
import AfroplastStrip from '@/components/AfroplastStrip'
import { isAfroplastStripActive } from '@/lib/afroplast'

const BASE_URL = 'https://blaubatch.com'

// Share image for social previews. Must be PNG/JPG: LinkedIn rejects SVG.
const DEFAULT_OG = { url: '/og/blaubatch-default.png', width: 1200, height: 630, alt: 'Blau Batch: Filler Masterbatch made in Egypt, plus the full Coraplast range' }

const baseMetadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Blau Batch | Masterbatch Manufacturer & Distributor — Egypt & MENA',
    template: '%s | Blau Batch',
  },
  description: 'Blau Batch manufactures Filler Masterbatch (FMPE & FMPP) and distributes the complete Coraplast range — White, Black, Colour, and Additive Masterbatch — across MENA and Europe.',
  keywords: [
    'masterbatch', 'filler masterbatch', 'FMPE', 'FMPP', 'calcium carbonate masterbatch',
    'white masterbatch', 'black masterbatch', 'colour masterbatch', 'additive masterbatch',
    'Coraplast distributor', 'masterbatch Egypt', 'masterbatch MENA', 'CaCO3 masterbatch',
    'plastic additives Egypt', 'masterbatch manufacturer Egypt',
  ],
  authors: [{ name: 'Blau Batch Trading & Distribution Co.' }],
  creator: 'Blau Batch',
  publisher: 'Blau Batch',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: BASE_URL,
    languages: { en: BASE_URL, ar: `${BASE_URL}/ar`, 'x-default': BASE_URL },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'Blau Batch',
    title: 'Blau Batch | Masterbatch Manufacturer & Distributor — Egypt & MENA',
    description: 'Blau Batch manufactures Filler Masterbatch and distributes the complete Coraplast range across MENA and Europe. Quote within 24 hours.',
    images: [DEFAULT_OG],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blau Batch | Masterbatch Manufacturer & Distributor — Egypt & MENA',
    description: 'Blau Batch manufactures Filler Masterbatch and distributes the complete Coraplast range across MENA and Europe.',
    images: [DEFAULT_OG.url],
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/icon.png',
    apple: '/apple-icon.png',
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: 'Blau Batch Trading & Distribution Co.',
      alternateName: 'Blau Batch',
      url: BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/logo-mark-navy.png`,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+20-10-2222-7723',
        contactType: 'sales',
        email: 'info@blaubatch.com',
        areaServed: ['EG', 'SA', 'AE', 'JO', 'LY', 'EU'],
        availableLanguage: ['English', 'Arabic'],
      },
      sameAs: [
        'https://linkedin.com/company/blaubatch',
        'https://www.facebook.com/profile.php?id=61553290265555',
        'https://www.instagram.com/blaubatch/',
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${BASE_URL}/#localbusiness`,
      name: 'Blau Batch Trading & Distribution Co.',
      description: 'Manufacturer of Filler Masterbatch and authorised distributor of the Coraplast masterbatch range across MENA and Europe.',
      url: BASE_URL,
      telephone: '+20-10-2222-7723',
      email: 'info@blaubatch.com',
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Arkan Plaza, Building 4, 4th Floor',
        addressLocality: 'Sheikh Zayed City, Giza',
        addressCountry: 'EG',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 30.0131,
        longitude: 30.9638,
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '09:00',
        closes: '17:00',
      },
    },
  ],
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

const AR_TITLE = 'بلاو باتش | مصنّع وموزّع الماستر باتش — مصر والشرق الأوسط وشمال أفريقيا'
const AR_DESC = 'تصنّع بلاو باتش فيلر ماستر باتش (FMPE وFMPP) وتوزّع مجموعة كورابلاست الشاملة — الأبيض والأسود والملوّن والإضافات — في منطقة الشرق الأوسط وشمال أفريقيا وأوروبا.'

export async function generateMetadata({ params }) {
  const { lang } = await params
  if (lang !== 'ar') return baseMetadata
  return {
    ...baseMetadata,
    title: { default: AR_TITLE, template: '%s | بلاو باتش' },
    description: AR_DESC,
    authors: [{ name: 'بلاو باتش' }],
    creator: 'بلاو باتش',
    publisher: 'بلاو باتش',
    alternates: { canonical: `${BASE_URL}/ar`, languages: { en: BASE_URL, ar: `${BASE_URL}/ar` } },
    openGraph: { ...baseMetadata.openGraph, siteName: 'بلاو باتش', locale: 'ar_EG', url: `${BASE_URL}/ar`, title: AR_TITLE, description: AR_DESC },
    twitter: { ...baseMetadata.twitter, title: AR_TITLE, description: AR_DESC },
  }
}

export default async function RootLayout({ children, params }) {
  const { lang } = await params
  if (!LOCALES.includes(lang)) notFound()
  const isAr = lang === 'ar'

  return (
    <html lang={lang} dir={isRTL(lang) ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        {isAr && (
          <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <LocaleProvider lang={lang} dict={isAr ? AR_DICT : null}>
          <a href="#main-content" className="skip-link">{isAr ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
          <AfroplastStrip initiallyVisible={isAfroplastStripActive()} />
          <Navbar />
          <main id="main-content">
          {children}
          </main>
          <WhatsApp />
          <Footer />

          <CookieConsent />
          <ContactClickTracker />
        </LocaleProvider>

        <GoogleAnalytics />
        <MetaPixel />
        <LinkedInInsightTag />
      </body>
    </html>
  )
}

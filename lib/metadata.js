import { AR_META } from '@/lib/ar/meta'

const BASE = 'https://blaubatch.com'
// Default share image (PNG: LinkedIn rejects SVG previews).
const OG_IMAGE = { url: '/og/blaubatch-default.png', width: 1200, height: 630, alt: 'Blau Batch' }

// Builds generateMetadata for a page that exists in English and Arabic.
// `en` is the page's existing English { title, description }; Arabic comes from lib/ar/meta.js.
export function pageMetadata(path, en) {
  return async function generateMetadata({ params }) {
    const { lang } = await params
    const isAr = lang === 'ar'
    const loc = isAr ? AR_META[path] || en : en
    const brand = isAr ? 'بلاو باتش' : 'Blau Batch'
    const url = BASE + (isAr ? '/ar' + (path === '/' ? '' : path) : path)
    return {
      title: loc.title,
      description: loc.description,
      metadataBase: new URL(BASE),
      alternates: {
        canonical: url,
        languages: { en: BASE + path, ar: BASE + '/ar' + (path === '/' ? '' : path), 'x-default': BASE + path },
      },
      // The layout's title template adds the brand to <title> but not to Open Graph, so add it here.
      openGraph: { title: `${loc.title} | ${brand}`, description: loc.description, url, siteName: brand, locale: isAr ? 'ar_EG' : 'en_US', images: [OG_IMAGE] },
      // Without this every page shares the layout's homepage Twitter card text.
      twitter: { card: 'summary_large_image', title: `${loc.title} | ${brand}`, description: loc.description, images: [OG_IMAGE.url] },
    }
  }
}

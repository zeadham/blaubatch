import { notFound } from 'next/navigation'
import { getArticleBySlug, ARTICLES } from '@/lib/blog-articles'
import BlogArticle from '@/components/pages/BlogArticle'
import { AR_META } from '@/lib/ar/meta'

export async function generateStaticParams() {
  return ARTICLES.map(a => ({ slug: a.slug }))
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return {}
  const isAr = lang === 'ar'
  const loc = isAr ? AR_META[`/blog/${slug}`] : null
  const title = loc?.title || article.title
  const description = loc?.description || article.desc
  const url = `https://blaubatch.com${isAr ? '/ar' : ''}/blog/${article.slug}`
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `https://blaubatch.com/blog/${article.slug}`,
        ar: `https://blaubatch.com/ar/blog/${article.slug}`,
        'x-default': `https://blaubatch.com/blog/${article.slug}`,
      },
    },
    openGraph: {
      title, description, url, siteName: isAr ? 'بلاو باتش' : 'Blau Batch', type: 'article', publishedTime: article.dateISO, locale: isAr ? 'ar_EG' : 'en_US',
      images: [{ url: `/og/blog-${article.slug}.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`/og/blog-${article.slug}.png`] },
  }
}

function buildArticleJsonLd(article) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.desc,
    url: `https://blaubatch.com/blog/${article.slug}`,
    datePublished: article.dateISO,
    author: {
      '@type': 'Organization',
      name: 'Blau Batch',
      url: 'https://blaubatch.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Blau Batch',
      url: 'https://blaubatch.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://blaubatch.com/logo-mark-navy.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://blaubatch.com/blog/${article.slug}`,
    },
  }
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) notFound()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildArticleJsonLd(article)) }}
      />
      <BlogArticle article={article} />
    </>
  )
}

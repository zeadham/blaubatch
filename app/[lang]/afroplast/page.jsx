import { pageMetadata } from '@/lib/metadata'
import { afroplastPhase } from '@/lib/afroplast'
import Afroplast from '@/components/pages/Afroplast'

// Rendered per request so the page switches to its after-show version on 13 Jan without a redeploy.
export const dynamic = 'force-dynamic'

const baseMetadata = pageMetadata('/afroplast', {
  title: 'Meet Blau Batch at AFROPLAST 2027, Hall 1',
  description: 'Book a meeting with Blau Batch at AFROPLAST 2027, 9–12 January, Egypt International Exhibition Center, Hall 1, Stand 1C3. Filler Masterbatch and the Coraplast range.',
})

// This is the image WhatsApp, LinkedIn and Facebook show when someone shares the link.
const SHARE_IMAGE = { url: '/og/afroplast-2027.png', width: 1200, height: 630, alt: 'Meet Blau Batch at AFROPLAST 2027, Hall 1' }

export async function generateMetadata(props) {
  const meta = await baseMetadata(props)
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [SHARE_IMAGE] },
    twitter: { ...meta.twitter, images: [SHARE_IMAGE.url] },
  }
}

export default function Page() {
  return <Afroplast phase={afroplastPhase()} />
}

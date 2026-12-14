'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Script from 'next/script'
import { CONSENT_EVENT, getConsent } from '@/lib/consent'

// The Pixel (dataset) ID from Meta Events Manager. NEXT_PUBLIC_ values are inlined at build time,
// so changing it needs a redeploy. With no ID the Pixel stays off.
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || ''
// Only the live site reports to Meta, so local and preview builds don't pollute the data.
const PIXEL_HOSTS = ['blaubatch.com', 'www.blaubatch.com']

// _fbp is the Pixel's browser ID; _fbc holds the ad click ID when a visitor arrives from a Meta ad.
function removePixelCookies() {
  document.cookie.split(';')
    .map(c => c.split('=')[0].trim())
    .filter(name => name === '_fbp' || name === '_fbc')
    .forEach(name => {
      for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname.replace(/^www\./, '')}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`
      }
    })
}

function subscribeToConsent(onChange) {
  window.addEventListener(CONSENT_EVENT, onChange)
  return () => window.removeEventListener(CONSENT_EVENT, onChange)
}

const canLoadPixel = () => PIXEL_HOSTS.includes(window.location.hostname) && getConsent() === 'accepted'
const neverOnServer = () => false

// Loads the Meta Pixel only after the visitor accepts cookies, and stops it if they later decline.
// The Pixel records later client-side page changes as PageViews by itself.
export default function MetaPixel() {
  const enabled = useSyncExternalStore(subscribeToConsent, canLoadPixel, neverOnServer)

  useEffect(() => {
    // Once loaded, the script stays on the page, so a later choice goes through Meta's consent switch.
    const onConsent = (e) => {
      const accepted = e.detail === 'accepted'
      if (typeof window.fbq === 'function') window.fbq('consent', accepted ? 'grant' : 'revoke')
      if (!accepted) removePixelCookies()
    }
    return subscribeToConsent(onConsent)
  }, [])

  if (!PIXEL_ID || !enabled) return null

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
        document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('consent', 'grant');
        fbq('init', '${PIXEL_ID}');
        fbq('track', 'PageView');
      `}
    </Script>
  )
}

'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { CONSENT_EVENT, getConsent } from '@/lib/consent'

// Partner ID from Campaign Manager (account 518850709 → Signals manager → Insight Tag). It is public:
// it ships in every page that carries the tag. NEXT_PUBLIC_ values are inlined at build time, so
// changing it needs a redeploy. Falls back to the live ID so tracking never silently stops.
const PARTNER_ID = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || '9676313'
// Only the live site reports to LinkedIn, so local and preview builds don't pollute the data.
const TAG_HOSTS = ['blaubatch.com', 'www.blaubatch.com']

// First-party cookies the Insight Tag can set on our domain (click ID and browser IDs).
const LINKEDIN_COOKIES = ['li_fat_id', 'li_giant', 'ln_or', 'oribili_user_guid']

function removeLinkedInCookies() {
  document.cookie.split(';')
    .map(c => c.split('=')[0].trim())
    .filter(name => LINKEDIN_COOKIES.includes(name))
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

const canLoadTag = () => TAG_HOSTS.includes(window.location.hostname) && getConsent() === 'accepted'
const neverOnServer = () => false

// The tag records a page view only when its script first loads. Next.js changes pages without a
// full reload, so later pages in the same visit are sent by hand, or website audiences miss them.
function useTrackPageChanges(enabled) {
  const pathname = usePathname()
  const lastTracked = useRef(null)

  useEffect(() => {
    if (!enabled) return
    // The first page is recorded by the script itself when it loads.
    if (lastTracked.current === null) { lastTracked.current = pathname; return }
    if (lastTracked.current === pathname) return
    lastTracked.current = pathname
    if (typeof window.lintrk === 'function' && getConsent() === 'accepted') window.lintrk('track')
  }, [enabled, pathname])
}

// Loads the LinkedIn Insight Tag only after the visitor accepts cookies. The tag has no consent
// switch, so once loaded it stays on the page; if the visitor later declines we delete its cookies
// and trackLinkedInConversion() stops sending (it checks consent too). It is gone on the next page load.
export default function LinkedInInsightTag() {
  const enabled = useSyncExternalStore(subscribeToConsent, canLoadTag, neverOnServer)
  useTrackPageChanges(enabled)

  useEffect(() => subscribeToConsent((e) => {
    if (e.detail !== 'accepted') removeLinkedInCookies()
  }), [])

  if (!PARTNER_ID || !enabled) return null

  return (
    <Script id="linkedin-insight" strategy="afterInteractive">
      {`
        window._linkedin_partner_id = "${PARTNER_ID}";
        window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
        window._linkedin_data_partner_ids.push(window._linkedin_partner_id);
        (function(l) {
          if (!l) { window.lintrk = function(a, b) { window.lintrk.q.push([a, b]) }; window.lintrk.q = [] }
          var s = document.getElementsByTagName("script")[0];
          var b = document.createElement("script");
          b.type = "text/javascript"; b.async = true;
          b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
          s.parentNode.insertBefore(b, s);
        })(window.lintrk);
      `}
    </Script>
  )
}

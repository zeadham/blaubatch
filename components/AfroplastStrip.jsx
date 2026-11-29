'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale } from '@/components/LocaleProvider'
import { trackEvent } from '@/lib/analytics'
import { isAfroplastStripActive } from '@/lib/afroplast'

const DISMISS_KEY = 'bb_afroplast_strip_dismissed'
const DISMISS_FOR_MS = 7 * 24 * 60 * 60 * 1000

function dismissedRecently() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY))
    return at > 0 && Date.now() - at < DISMISS_FOR_MS
  } catch {
    return false
  }
}

// Thin navy strip above the header that points to the AFROPLAST page. The layout decides on the server
// whether the show window is still open; the browser then hides it if the visitor dismissed it.
// While it renders, globals.css sets --strip-h so the fixed header and the page move down to make room.
export default function AfroplastStrip({ initiallyVisible }) {
  const { t, l } = useLocale()
  const pathname = usePathname()
  const [visible, setVisible] = useState(initiallyVisible)

  useEffect(() => {
    // localStorage only exists in the browser, so this has to run after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (dismissedRecently() || !isAfroplastStripActive()) setVisible(false)
  }, [])

  const onAfroplastPage = /^\/(ar\/)?afroplast\/?$/.test(pathname || '')
  if (!visible || onAfroplastPage) return null

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch {}
    setVisible(false)
  }

  return (
    <div id="afroplast-strip" role="region" aria-label={t('AFROPLAST 2027', 'AFROPLAST 2027')}>
      <a id="afroplast-strip-link" href={l('/afroplast')} onClick={() => trackEvent('afroplast_strip_click')}>
        <span className="strip-long">
          {t('Meet ', 'قابلوا ')}<strong>{t('Blau Batch', 'بلاو باتش')}</strong>{t(' at ', ' في ')}<strong>AFROPLAST 2027</strong>
          <span className="strip-dot" aria-hidden="true">•</span>
          {t('Hall 1 · 9–12 Jan · EIEC, Cairo', 'صالة ١ · ٩–١٢ يناير · مركز مصر للمعارض الدولية')}
          <span className="strip-dot" aria-hidden="true">•</span>
        </span>
        <span className="strip-short">{t('AFROPLAST 2027 · Hall 1 · ', 'AFROPLAST 2027 · صالة ١ · ')}</span>
        <span className="strip-cta">{t('Book a meeting →', 'احجز موعدًا ←')}</span>
      </a>
      <button id="afroplast-strip-dismiss" type="button" onClick={dismiss} aria-label={t('Hide this message', 'إخفاء هذه الرسالة')}>✕</button>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useLocale } from '@/components/LocaleProvider'
import PageHero from '@/components/shared/PageHero'
import { trackEvent, trackLead } from '@/lib/analytics'
import { AFROPLAST_HOURS, MEETING_DAYS, MEETING_TIMES, MEETING_TOPICS } from '@/lib/afroplast'

const NAVY = '#141B3E'
const STEEL = '#23447A'
const SKY = '#2B8DD0'
const OFF_WHITE = '#F7F8FC'

const VENUE_MAP_URL = 'https://maps.google.com/?q=Egypt+International+Exhibition+Center,+New+Cairo'
const WHATSAPP_URL = 'https://wa.me/201022227723'
const WHATSAPP_LABEL = '+20 10 2222 7723'

const EMPTY_FORM = {
  day: '', time: '', topic: '', name: '', company: '', jobTitle: '',
  email: '', phone: '', country: '', message: '', website: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontSize: 12, fontWeight: 700, color: NAVY, marginBottom: 6 }}>
        {label}{required && <span style={{ color: SKY }}> *</span>}
      </label>
      {children}
      {error && <div id={`${id}-error`} role="alert" style={{ fontSize: 12, color: '#C2410C', marginTop: 5 }}>{error}</div>}
    </div>
  )
}

function inputStyle(hasError) {
  return {
    width: '100%', padding: '11px 13px', fontSize: 14, color: NAVY, background: '#fff',
    border: `1px solid ${hasError ? '#C2410C' : 'rgba(20,27,62,0.18)'}`, borderRadius: 8,
    fontFamily: 'inherit', outline: 'none',
  }
}

function BookingForm({ phase }) {
  const { isAr, t } = useLocale()
  const isPost = phase === 'post'
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, country: isAr ? 'مصر' : 'Egypt' }))
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState(false)
  const [done, setDone] = useState(false)
  const [utm, setUtm] = useState({})

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setUtm({
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
    })
  }, [])

  const required = ['topic', 'name', 'company', 'email', 'phone', 'country', ...(isPost ? [] : ['day', 'time'])]

  const validate = (key, value) => {
    if (required.includes(key) && !String(value).trim()) return t('Please fill this in.', 'يرجى ملء هذا الحقل.')
    if (key === 'email' && value && !EMAIL_RE.test(value)) return t('Please check this email address.', 'يرجى التأكد من البريد الإلكتروني.')
    return ''
  }

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }))
    // Clear an error as soon as it is fixed, but only show new ones on blur.
    if (errors[key] && !validate(key, value)) setErrors(e => ({ ...e, [key]: '' }))
  }

  const blur = (key) => {
    setTouched(tch => ({ ...tch, [key]: true }))
    setErrors(e => ({ ...e, [key]: validate(key, form[key]) }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const all = Object.fromEntries(Object.keys(EMPTY_FORM).map(k => [k, validate(k, form[k])]))
    setErrors(all)
    setTouched(Object.fromEntries(Object.keys(EMPTY_FORM).map(k => [k, true])))
    const firstError = Object.keys(all).find(k => all[k])
    if (firstError) {
      document.getElementById(`afroplast-${firstError}`)?.focus()
      return
    }
    setSending(true)
    setSendError(false)
    try {
      const res = await fetch('/api/send-afroplast-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          ...(isPost ? { day: '', time: '' } : {}),
          ...utm,
          source: 'afroplast-page',
          lang: isAr ? 'ar' : 'en',
        }),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    } catch {
      setSendError(true)
      setSending(false)
      return
    }
    trackLead('afroplast_meeting', { topic: form.topic, day: isPost ? undefined : form.day })
    setDone(true)
  }

  if (done) {
    return (
      <div role="status" style={{ background: '#fff', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 14, padding: '48px 32px', textAlign: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: NAVY, marginBottom: 10 }}>{t('Request received.', 'استلمنا طلبك.')}</div>
        <p style={{ fontSize: 15, color: 'rgba(20,27,62,0.65)', lineHeight: 1.7, maxWidth: 420, margin: '0 auto' }}>
          {isPost
            ? t("We'll get back to you by email or WhatsApp within 24 hours.", 'سنتواصل معك بالبريد الإلكتروني أو واتساب خلال ٢٤ ساعة.')
            : t("We'll confirm your meeting time by email or WhatsApp within 24 hours.", 'سنؤكد موعدك بالبريد الإلكتروني أو واتساب خلال ٢٤ ساعة.')}
        </p>
      </div>
    )
  }

  const fieldProps = (key) => ({
    id: `afroplast-${key}`,
    value: form[key],
    onChange: e => set(key, e.target.value),
    onBlur: () => blur(key),
    'aria-invalid': touched[key] && errors[key] ? true : undefined,
    'aria-describedby': touched[key] && errors[key] ? `afroplast-${key}-error` : undefined,
    style: inputStyle(touched[key] && errors[key]),
  })
  const err = (key) => (touched[key] ? errors[key] : '')
  const choose = t('Choose…', 'اختر…')

  return (
    <form onSubmit={submit} noValidate style={{ position: 'relative', background: '#fff', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 14, padding: 32, boxShadow: '0 4px 32px rgba(20,27,62,0.06)' }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: NAVY, marginBottom: 24 }}>
        {isPost ? t('Request a follow-up', 'اطلب متابعة') : t('Book a meeting at AFROPLAST', 'احجز موعدًا في AFROPLAST')}
      </h2>

      {/* Honeypot: hidden from people, filled in by bots. */}
      {/* Clipped in place rather than pushed off-screen: a large negative offset widens the page in RTL. */}
      <div aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>
        <label htmlFor="afroplast-website">Website</label>
        <input id="afroplast-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e => set('website', e.target.value)} />
      </div>

      <div className="afroplast-grid">
        {!isPost && (
          <>
            <Field id="afroplast-day" label={t('Preferred day', 'اليوم المفضّل')} required error={err('day')}>
              <select {...fieldProps('day')}>
                <option value="">{choose}</option>
                {MEETING_DAYS.map(o => <option key={o.value} value={o.value}>{isAr ? o.ar : o.value}</option>)}
              </select>
            </Field>
            <Field id="afroplast-time" label={t('Preferred time', 'الوقت المفضّل')} required error={err('time')}>
              <select {...fieldProps('time')}>
                <option value="">{choose}</option>
                {MEETING_TIMES.map(o => <option key={o.value} value={o.value}>{isAr ? o.ar : o.value}</option>)}
              </select>
            </Field>
          </>
        )}
        <div className="afroplast-full">
          <Field id="afroplast-topic" label={t('Topic', 'الموضوع')} required error={err('topic')}>
            <select {...fieldProps('topic')}>
              <option value="">{choose}</option>
              {MEETING_TOPICS.map(o => <option key={o.value} value={o.value}>{isAr ? o.ar : o.value}</option>)}
            </select>
          </Field>
        </div>
        <Field id="afroplast-name" label={t('Full name', 'الاسم')} required error={err('name')}>
          <input {...fieldProps('name')} autoComplete="name" />
        </Field>
        <Field id="afroplast-company" label={t('Company', 'الشركة')} required error={err('company')}>
          <input {...fieldProps('company')} autoComplete="organization" />
        </Field>
        <Field id="afroplast-jobTitle" label={t('Job title', 'المسمى الوظيفي')} error={err('jobTitle')}>
          <input {...fieldProps('jobTitle')} autoComplete="organization-title" />
        </Field>
        <Field id="afroplast-email" label={t('Email', 'البريد الإلكتروني')} required error={err('email')}>
          <input {...fieldProps('email')} type="email" autoComplete="email" dir="ltr" />
        </Field>
        <Field id="afroplast-phone" label={t('Phone / WhatsApp', 'الهاتف / واتساب')} required error={err('phone')}>
          <input {...fieldProps('phone')} type="tel" autoComplete="tel" dir="ltr" />
        </Field>
        <Field id="afroplast-country" label={t('Country', 'الدولة')} required error={err('country')}>
          <input {...fieldProps('country')} autoComplete="country-name" />
        </Field>
        <div className="afroplast-full">
          <Field id="afroplast-message" label={t('What would you like to discuss?', 'ما الذي تودّ مناقشته؟')} error={err('message')}>
            <textarea {...fieldProps('message')} rows={4} style={{ ...inputStyle(false), resize: 'vertical' }} />
          </Field>
        </div>
      </div>

      {sendError && (
        <p role="alert" style={{ fontSize: 13, color: '#C2410C', marginTop: 18 }}>
          {t('Could not send your request. Please email info@blaubatch.com directly.', 'تعذّر إرسال طلبك. يرجى مراسلتنا مباشرة على info@blaubatch.com.')}
        </p>
      )}

      <button id="afroplast-submit" type="submit" disabled={sending} style={{
        marginTop: 24, width: '100%', padding: '14px', background: SKY, color: '#fff', border: 'none', borderRadius: 8,
        fontSize: 15, fontWeight: 700, fontFamily: 'inherit', cursor: sending ? 'wait' : 'pointer', opacity: sending ? 0.7 : 1,
      }}>
        {sending
          ? t('Sending…', 'جارٍ الإرسال…')
          : isPost ? t('Request follow-up', 'أرسل الطلب') : t('Request meeting', 'أرسل طلب الموعد')}
      </button>
    </form>
  )
}

export default function AfroplastPage({ phase = 'pre' }) {
  const { t, l, isAr } = useLocale()
  const isPost = phase === 'post'

  useEffect(() => {
    const onClick = (e) => {
      if (e.target.closest?.('section[data-pagehero] a[href="#afroplast-booking"]')) trackEvent('afroplast_book_click')
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const offer = [
    {
      title: t('Filler Masterbatch, made in Egypt', 'فيلر ماستر باتش مصنّع في مصر'),
      body: t('The FMPE and FMPP series, 70–80% CaCO3 on PE and PP carriers.', 'سلسلة FMPE وFMPP، كربونات كالسيوم ٧٠–٨٠٪ بحامل PE وPP.'),
    },
    {
      title: t('The Coraplast range', 'مجموعة كورابلاست'),
      body: t('White, black, colour and additive masterbatch, supplied by Blau Batch.', 'ماستر باتش الأبيض والأسود والألوان والإضافات عبر بلاو باتش.'),
    },
    {
      title: t('Our technical team', 'فريقنا الفني'),
      body: t('Bring your product, resin and machine details for a grade recommendation.', 'أحضر بيانات منتجك والبوليمر والماكينة لنرشّح لك الدرجة المناسبة.'),
    },
    {
      title: t('Samples', 'العينات'),
      body: t('Ask on the stand, and we dispatch within 48 hours after the show.', 'اطلبها في الجناح، ونشحنها خلال ٤٨ ساعة بعد المعرض.'),
    },
  ]

  const details = [
    [t('Dates', 'التاريخ'), t('9–12 January 2027', '٩–١٢ يناير ٢٠٢٧')],
    [t('Venue', 'المكان'), (
      <a key="venue" id="afroplast-venue-map" href={VENUE_MAP_URL} target="_blank" rel="noopener noreferrer" style={{ color: NAVY, textDecoration: 'underline', textDecorationColor: SKY, textUnderlineOffset: 3 }}>
        {t('Egypt International Exhibition Center, New Cairo', 'مركز مصر للمعارض الدولية، القاهرة الجديدة')}
        <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: SKY, marginTop: 4, textDecoration: 'none' }}>
          {t('Open in Google Maps ↗', 'افتح في خرائط Google ↗')}
        </span>
      </a>
    )],
    [t('Hall', 'الصالة'), t('Hall 1', 'صالة ١')],
    [t('Stand', 'الجناح'), '1C3'],
    ...(AFROPLAST_HOURS ? [[t('Opening hours', 'مواعيد العمل'), isAr ? AFROPLAST_HOURS.ar : AFROPLAST_HOURS.en]] : []),
  ]

  return (
    <>
      {/* Same split hero as the other pages. The map is never mirrored in Arabic. */}
      <PageHero
        split
        bgImage="/images/heroes/afroplast-hero-africa.webp"
        mirrorInRtl={false}
        imagePosition="60% center"
        badgeColor={SKY}
        breadcrumb={{ current: 'AFROPLAST 2027' }}
        tag={t('AFROPLAST 2027 · 9–12 January · Hall 1, Stand 1C3', 'AFROPLAST 2027 · ٩–١٢ يناير · صالة ١، جناح 1C3')}
        title={isPost ? t('Thank you for visiting us', 'شكرًا لزيارتكم') : t('Meet us in', 'قابلنا في')}
        titleAccent={isPost ? t('in Hall 1.', 'في صالة ١.') : t('Hall 1, Stand\u00A01C3.', 'صالة ١، جناح\u00A01C3.')}
        sub={isPost
          ? t("Missed us? Request a sample or a call, and we'll follow up.", 'فاتتك الزيارة؟ اطلب عينة أو مكالمة وسنتواصل معك.')
          : t(
            'Blau Batch and Coraplast, together on one stand. See our Filler Masterbatch and the full Coraplast range, and talk to our technical team about your line.',
            'بلاو باتش وكورابلاست معًا في جناح واحد. شاهد فيلر ماستر باتش من مصنعنا ومجموعة كورابلاست الشاملة، وتحدّث مع فريقنا الفني عن خط إنتاجك.'
          )}
        cta={{ primary: { label: isPost ? t('Request a follow-up', 'اطلب متابعة') : t('Book a meeting', 'احجز موعدًا'), href: '#afroplast-booking' } }}
      />

      {/* What you'll find on the stand */}
      <section style={{ background: '#fff', padding: '72px 48px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 900, color: NAVY, marginBottom: 32 }}>
            {t("What you'll find on the stand", 'ماذا تجد في جناحنا')}
          </h2>
          <div className="afroplast-cards">
            {offer.map(item => (
              <div key={item.title} style={{ background: OFF_WHITE, borderRadius: 14, padding: 24, borderTop: `3px solid ${STEEL}` }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: NAVY, marginBottom: 8 }}>{item.title}</div>
                <p style={{ fontSize: 14, color: 'rgba(20,27,62,0.65)', lineHeight: 1.7, margin: 0 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Show details + booking form */}
      <section id="afroplast-booking" style={{ background: OFF_WHITE, padding: '72px 48px', scrollMarginTop: 140 }}>
        <div className="afroplast-booking" style={{ maxWidth: 1120, margin: '0 auto' }}>
          <div>
            <div className="afroplast-logo-card">
              <Image
                src="/images/afroplast/afroplast-logo.png"
                alt={t('AFROPLAST, the Pan African International Exhibition for plastic, rubber and non-woven', 'شعار معرض AFROPLAST الأفريقي الدولي للبلاستيك والمطاط والمنسوجات غير المنسوجة')}
                width={719} height={275}
                style={{ width: '100%', maxWidth: 300, height: 'auto' }}
              />
              <p style={{ fontSize: 13, color: 'rgba(20,27,62,0.6)', lineHeight: 1.6, margin: 0 }}>
                {t(
                  'Blau Batch is exhibiting at AFROPLAST 2027, the Pan African International Exhibition for plastic, rubber and non-woven.',
                  'بلاو باتش تشارك في AFROPLAST 2027، المعرض الأفريقي الدولي للبلاستيك والمطاط والمنسوجات غير المنسوجة.'
                )}
              </p>
            </div>
            <h2 style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 900, color: NAVY, marginBottom: 24 }}>
              {t('Show details', 'تفاصيل المعرض')}
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(20,27,62,0.08)' }}>
              <tbody>
                {details.map(([label, value]) => (
                  <tr key={label} style={{ borderBottom: '1px solid rgba(20,27,62,0.06)' }}>
                    <th scope="row" style={{ textAlign: 'start', padding: '14px 18px', fontSize: 13, fontWeight: 700, color: 'rgba(20,27,62,0.55)', width: '38%' }}>{label}</th>
                    <td style={{ padding: '14px 18px', fontSize: 14, fontWeight: 600, color: NAVY }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 32, padding: 24, background: NAVY, borderRadius: 14, color: '#fff' }}>
              <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 8 }}>{t("Can't make it to Cairo?", 'لن تتمكن من الحضور؟')}</div>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                {t('Talk to us any time: request a sample through our ', 'تواصل معنا في أي وقت: اطلب عينة من ')}
                <a id="afroplast-contact-link" href={l('/contact')} style={{ color: '#7CC4F0', fontWeight: 700 }}>{t('contact page', 'صفحة التواصل')}</a>
                {t(', or message us on WhatsApp at ', '، أو راسلنا على واتساب ')}
                <a id="afroplast-whatsapp-link" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#7CC4F0', fontWeight: 700 }}><bdi dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>{WHATSAPP_LABEL}</bdi></a>.
              </p>
            </div>
          </div>
          <BookingForm phase={phase} />
        </div>
      </section>

      <style>{`
        .afroplast-logo-card { display: flex; flex-direction: column; gap: 14px; background: #fff; border: 1px solid rgba(20,27,62,0.08); border-radius: 14px; padding: 24px; margin-bottom: 36px; }
        .afroplast-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .afroplast-booking { display: grid; grid-template-columns: 1fr 1.25fr; gap: 40px; align-items: start; }
        .afroplast-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .afroplast-full { grid-column: 1 / -1; }
        @media (max-width: 960px) {
          .afroplast-cards { grid-template-columns: 1fr 1fr; }
          .afroplast-booking { grid-template-columns: 1fr; }
        }
        @media (max-width: 720px) {
          section:has(> div > .afroplast-cards), #afroplast-booking { padding-left: 16px !important; padding-right: 16px !important; }
          .afroplast-cards, .afroplast-grid { grid-template-columns: 1fr; }
          #afroplast-booking form { padding: 22px !important; }
        }
      `}</style>
    </>
  )
}

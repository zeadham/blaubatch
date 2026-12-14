'use client'
import { T } from '@/components/LocaleProvider'



const SECTIONS = [
  {
    title: 'Information We Collect',
    body: [
      'When you submit a quote request, contact form, or enquiry on this website, we collect the information you provide: your name, company name, email address, phone number, and details about your product requirements.',
      'We may also collect standard server log data (IP address, browser type, pages visited) through our hosting provider (Vercel) for security and performance purposes.',
      'If you accept cookies, we use Google Analytics to collect usage data such as the pages you visit, your approximate location, your device type, and whether you sent a form or clicked a contact link, and Google Ads conversion tracking, the Meta Pixel and the LinkedIn Insight Tag to measure which of our ads lead to enquiries.',
    ],
  },
  {
    title: 'How We Use Your Information',
    body: [
      'To respond to your enquiry and provide the quote, samples, or technical information you requested.',
      'To communicate with you about your order, shipment, or ongoing supply relationship.',
      'To send relevant product updates or technical bulletins — only where you have indicated interest. You can opt out at any time.',
      'We do not sell, rent, or share your personal data with third parties for marketing purposes.',
    ],
  },
  {
    title: 'Data Storage & Security',
    body: [
      'Form submissions are processed via our website and transmitted to our internal team over encrypted connections (TLS). Our website is hosted on Vercel; data entered through contact forms is routed securely to our team and stored on our internal company systems.',
      'We retain enquiry and order data for up to 7 years for legal and accounting compliance, after which it is securely deleted.',
      'We implement reasonable technical and organisational measures to protect your data from unauthorised access, loss, or disclosure.',
    ],
  },
  {
    title: 'Cookies',
    body: [
      'Essential: the site remembers your cookie choice in your browser so it does not ask again. This is not used to identify you.',
      'Analytics and advertising (optional): only if you click Accept, Google Analytics sets cookies (such as _ga) to count visits and understand how the site is used, and Google Ads (such as _gcl_au), the Meta Pixel (such as _fbp) and the LinkedIn Insight Tag (such as li_fat_id) set cookies to measure enquiries from our ads. If you click Decline, none of them is loaded. You can change your choice at any time using the Cookie settings link at the bottom of every page.',
    ],
  },
  {
    title: 'Your Rights',
    body: [
      'You have the right to request access to the personal data we hold about you, to correct inaccurate data, or to request deletion of your data where we have no legal obligation to retain it.',
      'To exercise any of these rights, contact us at info@blaubatch.com. We will respond within 30 days.',
    ],
  },
  {
    title: 'Third-Party Services',
    body: [
      'Our website is hosted on Vercel. Vercel\'s privacy policy governs how they handle infrastructure-level data (vercel.com/legal/privacy-policy).',
      'We use WhatsApp (Meta) as an optional communication channel. If you initiate a WhatsApp conversation, Meta\'s terms and privacy policy apply to that communication.',
      'With your consent, we use Google Analytics and Google Ads, provided by Google. Google\'s privacy policy applies to the data it processes (policies.google.com/privacy). We also use the Meta Pixel, provided by Meta, to measure our Facebook and Instagram ads and to show them to people who visited the site. Meta\'s privacy policy applies to the data it processes (facebook.com/privacy/policy). We also use the LinkedIn Insight Tag, provided by LinkedIn, to measure our LinkedIn ads and to show them to people who visited the site. LinkedIn\'s privacy policy applies to the data it processes (linkedin.com/legal/privacy-policy).',
    ],
  },
  {
    title: 'Changes to This Policy',
    body: [
      'We may update this Privacy Policy from time to time. The date at the top of this page reflects the most recent revision. Continued use of the website after changes constitutes acceptance of the updated policy.',
    ],
  },
  {
    title: 'Contact',
    body: [
      'Blau Batch — Arkan Plaza, Building 4, 4th Floor, Sheikh Zayed City, Giza, Egypt.',
      'Email: info@blaubatch.com · Phone: +20 10 2222 7723',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <>
      <section style={{ background: '#F7F8FC', padding: '80px 48px 40px', borderBottom: '1px solid rgba(20,27,62,0.08)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#2B8DD0', border: '1px solid rgba(43,141,208,0.3)', borderRadius: 4, padding: '5px 14px', display: 'inline-block', marginBottom: 20 }}><T>Legal</T></div>
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 900, letterSpacing: '-0.02em', color: '#141B3E', marginBottom: 16, lineHeight: 1.1 }}><T>Privacy Policy</T></h1>
          <p style={{ fontSize: 14, color: 'rgba(20,27,62,0.5)', lineHeight: 1.8 }}><T>Last updated: December 2026 · Blau Batch Trading &amp; Distribution Co.</T></p>
        </div>
      </section>

      <section style={{ background: '#FFFFFF', padding: '40px 48px 96px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <p style={{ fontSize: 15, color: 'rgba(20,27,62,0.65)', lineHeight: 1.9, marginBottom: 48, borderInlineStart: '3px solid #2B8DD0', paddingInlineStart: 20 }}>
            <T>Blau Batch is committed to protecting your personal data. This policy explains what information we collect when you use our website, how we use it, and your rights in relation to it.</T>
          </p>

          {SECTIONS.map((s, i) => (
            <div key={s.title} style={{ marginBottom: 44, paddingBottom: 44, borderBottom: i < SECTIONS.length - 1 ? '1px solid rgba(20,27,62,0.08)' : 'none' }}>
              <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 800, color: '#141B3E', marginBottom: 16, letterSpacing: '-0.01em' }}>
                <span style={{ color: '#2B8DD0', marginInlineEnd: 10, fontWeight: 900 }}>{String(i + 1).padStart(2, '0')}</span><T>{s.title}</T>
              </h2>
              {s.body.map((para, j) => (
                <p key={j} style={{ fontSize: 14, color: 'rgba(20,27,62,0.6)', lineHeight: 1.85, marginBottom: j < s.body.length - 1 ? 14 : 0 }}><T>{para}</T></p>
              ))}
            </div>
          ))}
        </div>
      </section>


      <style>{`@media(max-width:768px){ section { padding-left: 20px !important; padding-right: 20px !important; } }`}</style>
    </>
  )
}

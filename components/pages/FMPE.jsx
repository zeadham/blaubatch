'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import Link from '@/components/LocalizedLink'
import { CheckCircle2, ChevronDown } from 'lucide-react'
import PageHero from '@/components/shared/PageHero'
import QuoteForm from '@/components/shared/QuoteForm'
import { T, useLocale } from '@/components/LocaleProvider'


const FMPE_PRODUCTS = [
  { name: 'FMPE-81070', sub: 'LLDPE · 70% CaCO₃', value: 'FMPE-81070 — 70% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-81075 ★', sub: 'LLDPE · 75% CaCO₃', value: 'FMPE-81075 — 75% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-81077', sub: 'LLDPE · 77% CaCO₃', value: 'FMPE-81077 — 77% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-81080', sub: 'LLDPE · 80% CaCO₃', value: 'FMPE-81080 — 80% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-82070', sub: 'LDPE · 70% CaCO₃', value: 'FMPE-82070 — 70% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-82075', sub: 'LDPE · 75% CaCO₃', value: 'FMPE-82075 — 75% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-82077', sub: 'LDPE · 77% CaCO₃', value: 'FMPE-82077 — 77% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-82080', sub: 'LDPE · 80% CaCO₃', value: 'FMPE-82080 — 80% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-83070', sub: 'PE · 70% CaCO₃', value: 'FMPE-83070 — 70% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-83075', sub: 'PE · 75% CaCO₃', value: 'FMPE-83075 — 75% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-83077', sub: 'PE · 77% CaCO₃', value: 'FMPE-83077 — 77% CaCO₃ PE Filler Masterbatch' },
  { name: 'FMPE-83080', sub: 'PE · 80% CaCO₃', value: 'FMPE-83080 — 80% CaCO₃ PE Filler Masterbatch' },
  { name: 'Not sure yet', sub: "We'll recommend the right grade", value: 'Not sure — need recommendation' },
]

const FMPE_APPLICATIONS = [
  'Blown Film', 'Cast Film', 'Injection Molding', 'Blow Molding',
  'Pipe & Profile Extrusion', 'Agricultural Film', 'Other',
]

const GRADES = [
  { code: 'FMPE-81070', carrier: 'LLDPE', loading: '70%' },
  { code: 'FMPE-81075', carrier: 'LLDPE', loading: '75%' },
  { code: 'FMPE-81077', carrier: 'LLDPE', loading: '77%' },
  { code: 'FMPE-81080', carrier: 'LLDPE', loading: '80%' },
  { code: 'FMPE-82070', carrier: 'LDPE', loading: '70%' },
  { code: 'FMPE-82075', carrier: 'LDPE', loading: '75%' },
  { code: 'FMPE-82077', carrier: 'LDPE', loading: '77%' },
  { code: 'FMPE-82080', carrier: 'LDPE', loading: '80%' },
  { code: 'FMPE-83070', carrier: 'PE', loading: '70%' },
  { code: 'FMPE-83075', carrier: 'PE', loading: '75%' },
  { code: 'FMPE-83077', carrier: 'PE', loading: '77%' },
  { code: 'FMPE-83080', carrier: 'PE', loading: '80%' },
]

const FEATURES = [
  'Consistent CaCO₃ dispersion — in-house milling and compounding',
  'Batch-level QC — MFI, ash content, colour and dispersion tested before dispatch',
  'Full traceability from raw material intake to finished goods',
  'Compatible with standard blown film, cast film, and extrusion lines',
  'Reduces raw material cost without compromising film mechanical properties',
  'Available in 25 kg PP bags and 500–1000 kg FIBC big bags',
]

const DOSAGE_GUIDE = [
  { app: 'Blown Film (standard)',    range: '10–30%' },
  { app: 'Blown Film (high output)', range: '15–40%' },
  { app: 'Cast Film',                range: '10–30%' },
  { app: 'Injection Moulding',       range: '5–20%' },
  { app: 'Agricultural Film',        range: '10–25%' },
]

const KEY_SPECS = ['Calcium Carbonate (CaCO₃)', 'LLDPE / LDPE / PE Carrier', '70–80% Loading', '2–4 g/10min MFI', 'Made in Egypt']

const FMPE_INDUSTRIES = [
  { image: '/images/industries cards/packaging.png',     name: 'Packaging & Flexible Film', href: '/industries/packaging',    desc: 'Blown film bags, FFS film, stretch wrap, and general PE packaging. FMPE reduces raw material cost while maintaining tensile strength and seal integrity.',                              tags: ['Blown Film', 'FFS Film', 'Stretch Wrap'] },
  { image: '/images/industries cards/agriculture.png',   name: 'Agriculture',               href: '/industries/agriculture',   desc: 'Greenhouse covers, mulch film, silage wrap, and irrigation tubes. FMPE combined with UV additive masterbatch gives optimal cost and outdoor performance.',              tags: ['Greenhouse Film', 'Mulch Film', 'Silage Wrap'] },
  { image: '/images/industries cards/construction.png',  name: 'Construction & Sheeting',   href: '/industries/construction',  desc: 'Construction barrier film, damp-proof membranes, and geomembrane sheets. High CaCO₃ loading improves stiffness.',                             tags: ['Barrier Film', 'DPM', 'Geomembrane'] },
  { image: '/images/industries cards/consumer_good.png',href: '/industries/consumer-goods', name: 'Consumer Goods',                                               desc: 'Household film products, carrier bags, and bin liners. FMPE delivers the cost reduction and opacity needed for high-volume commodity applications.',               tags: ['Carrier Bags', 'Bin Liners', 'Household Film'] },
]

export default function FMPEPage() {
  const { isAr, tr } = useLocale()
  const introRef = useRef(null)
  const introInView = useInView(introRef, { once: true, margin: '-60px' })
  const specsRef = useRef(null)
  const specsInView = useInView(specsRef, { once: true, margin: '-60px' })
  const [gradesOpen, setGradesOpen] = useState(false)
  useEffect(() => {
    const check = () => { if (window.location.hash === '#grades') setGradesOpen(true) }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])
  const indRef = useRef(null)
  const indInView = useInView(indRef, { once: true, margin: '-60px' })
  const formRef = useRef(null)
  const formInView = useInView(formRef, { once: true, margin: '-60px' })

  return (
    <>
      <PageHero
        breadcrumb={{ current: 'FMPE Series', parent: 'Products', parentHref: '/#products' }}
        badge="IN-HOUSE MANUFACTURED"
        badgeColor="#D4840A"
        title={isAr ? 'سلسلة FMPE — فيلر ماستر باتش بحامل PE' : 'PE Filler Masterbatch'}
        titleAccent={isAr ? undefined : 'FMPE Series'}
        sub="CaCO₃-based filler masterbatch on polyethylene carrier — produced at our 6th of October facility. Twelve grades for blown film, cast film, extrusion, and injection moulding."
        split
        bgImage="/images/heroes/FMPE.webp"
        cta={{
          primary: { label: 'Request a Quote', href: '#quote-form' },
          secondary: { label: 'View Grades', href: '#grades' },
        }}
      />

      {/* Intro */}
      <section style={{ background: '#fff', borderBottom: '1px solid rgba(20,27,62,0.07)', padding: '80px 48px' }}>
        <div ref={introRef} style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }} id="fmpe-intro-grid">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={introInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D4840A', border: '1px solid rgba(212,132,10,0.3)', borderRadius: 4, padding: '5px 14px', display: 'inline-block', marginBottom: 16 }}>
                <T>What Is PE Filler Masterbatch?</T>
              </div>
              <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(22px, 2.5vw, 34px)', fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: 20, color: '#141B3E' }}>
                <T>CaCO₃ Concentrate on PE Carrier</T>
              </h2>
              <p style={{ fontSize: 16, color: 'rgba(20,27,62,0.65)', lineHeight: 1.85, marginBottom: 18 }}>
                <T>PE filler masterbatch is a concentrated compound of calcium carbonate (CaCO₃) dispersed in a polyethylene carrier resin. It is blended into blown film, cast film, extrusion, and injection moulding lines to partially replace virgin polymer — reducing raw material cost while maintaining key mechanical properties.</T>
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                {KEY_SPECS.map(s => (
                  <span key={s} style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 5, background: 'rgba(212,132,10,0.07)', border: '1px solid rgba(212,132,10,0.2)', color: '#A86508' }}><T>{s}</T></span>
                ))}
              </div>
              <p style={{ fontSize: 16, color: 'rgba(20,27,62,0.65)', lineHeight: 1.85 }}>
                <T>CaCO₃ loadings of 70–80% allow flexible let-down ratios, giving processors direct control over film weight, opacity, and stiffness. All grades are manufactured at our in-house facility in the 6th of October industrial zone, Egypt.</T>
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={introInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: 'flex', flexDirection: 'column', gap: 24 }}
            >
              <div style={{ background: '#F7F8FC', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 14, padding: '28px 28px 24px' }}>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D4840A', marginBottom: 10 }}><T>In-House Production</T></div>
                <h3 style={{ fontFamily: 'Inter, sans-serif', fontSize: 17, fontWeight: 900, color: '#141B3E', letterSpacing: '-0.01em', lineHeight: 1.3, marginBottom: 12 }}><T>Quality at Every Batch</T></h3>
                <p style={{ fontSize: 15, color: 'rgba(20,27,62,0.6)', lineHeight: 1.8 }}>
                  <T>Each batch is tested for MFI, ash content, colour, and CaCO₃ dispersion before dispatch. Full traceability from raw mineral intake to finished goods — CoA and TDS provided on every shipment.</T>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
        <style>{`@media(max-width:900px){ #fmpe-intro-grid { grid-template-columns: 1fr !important; } }`}</style>
      </section>

      {/* Grades table */}
      <section id="grades" style={{ background: '#F7F8FC', padding: '80px 48px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            ref={specsRef}
            initial={{ opacity: 0, y: 24 }}
            animate={specsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              onClick={() => setGradesOpen(o => !o)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '18px 24px', background: '#FFFFFF', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 12, marginBottom: 4, transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(20,27,62,0.02)'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              <div>
                <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D4840A', border: '1px solid rgba(212,132,10,0.35)', borderRadius: 4, padding: '4px 12px', display: 'inline-block', marginBottom: 8 }}><T>Grade Reference</T></div>
                <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(18px, 2vw, 26px)', fontWeight: 900, letterSpacing: '-0.02em', margin: '0 0 6px', color: '#141B3E' }}><T>Our Filler Masterbatch Grades</T></h2>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'rgba(20,27,62,0.55)', margin: 0, fontWeight: 400 }}><T>Standard range shown — custom CaCO₃ loadings, carrier systems, and application-specific formulations available on request.</T></p>
              </div>
              <motion.div animate={{ rotate: gradesOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
                <ChevronDown size={22} color="#141B3E" />
              </motion.div>
            </div>

            <AnimatePresence initial={false}>
              {gradesOpen && (
                <motion.div
                  key="grades-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ paddingTop: 24 }}>
                    <p style={{ fontSize: 14, color: 'rgba(20,27,62,0.6)', lineHeight: 1.8, maxWidth: 620, marginBottom: 32 }}><T>The grades below represent our standard PE filler masterbatch range. Additional CaCO₃ loadings, custom carrier systems, and application-specific formulations are available on request. All grades supplied with TDS and CoA. </T><strong style={{ color: '#141B3E' }}><T>Contact us to discuss your specific requirement.</T></strong></p>

            <div style={{ background: '#FFFFFF', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 14, overflow: 'hidden', marginBottom: 40 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', background: 'rgba(20,27,62,0.03)', borderBottom: '1px solid rgba(20,27,62,0.08)', padding: '12px 20px' }}>
                {['Grade Code', 'Carrier', 'CaCO₃ Loading'].map(h => (
                  <div key={h} style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(20,27,62,0.35)' }}><T>{h}</T></div>
                ))}
              </div>
              {GRADES.map((g, i) => (
                <div key={g.code} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', padding: '14px 20px', borderBottom: i < GRADES.length - 1 ? '1px solid rgba(20,27,62,0.06)' : 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(20,27,62,0.03)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, color: '#141B3E' }}><T>{g.code}</T></div>
                  <div style={{ fontSize: 12, color: 'rgba(20,27,62,0.6)' }}><T>{g.carrier}</T></div>
                  <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 800, color: '#D4840A' }}><T>{g.loading}</T></div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {FEATURES.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 16px', background: '#FFFFFF', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 10 }}>
                  <CheckCircle2 size={15} color="#D4840A" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 13, color: 'rgba(20,27,62,0.6)', lineHeight: 1.5 }}><T>{f}</T></span>
                </div>
              ))}
            </div>

            {/* More grades note */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'rgba(212,132,10,0.05)', border: '1px solid rgba(212,132,10,0.2)', borderRadius: 10, marginBottom: 32 }}>
              <span style={{ fontSize: 18 }}>ℹ️</span>
              <p style={{ fontSize: 13, color: 'rgba(20,27,62,0.65)', lineHeight: 1.6 }}>
                <T>Custom CaCO₃ loadings, particle sizes, and carrier blends are available for specific processing requirements. </T><strong style={{ color: '#D4840A' }}><T>Contact us to discuss your application.</T></strong>
              </p>
            </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Industries */}
      <section style={{ background: '#F7F8FC', padding: '72px 48px 0', borderTop: '1px solid rgba(20,27,62,0.08)' }}>
        <div ref={indRef} style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={indInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55 }}
            style={{ marginBottom: 40 }}
          >
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#2B8DD0', border: '1px solid rgba(43,141,208,0.3)', borderRadius: 4, padding: '5px 14px', display: 'inline-block', marginBottom: 14 }}><T>Industries</T></div>
            <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(22px, 2.5vw, 34px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 10, color: '#141B3E' }}><T>Where FMPE Filler Masterbatch Is Used</T></h2>
            <p style={{ fontSize: 14, color: 'rgba(20,27,62,0.6)', lineHeight: 1.8, maxWidth: 520 }}><T>FMPE grades are used across the full range of PE film and extrusion applications — wherever CaCO₃ loading delivers cost and performance advantages.</T></p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {FMPE_INDUSTRIES.map((ind, i) => {
              const Tag = ind.href ? Link : 'div'
              return (
                <motion.div
                  key={ind.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={indInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.05 + i * 0.08 }}
                >
                <Tag href={ind.href} style={{ background: '#FFFFFF', border: '1px solid rgba(20,27,62,0.08)', borderRadius: 12, overflow: 'hidden', textDecoration: 'none', display: 'block', cursor: ind.href ? 'pointer' : 'default', transition: 'all 0.3s ease', boxShadow: '0 2px 8px rgba(20,27,62,0.04)' }}
                  className={ind.href ? 'ind-link' : undefined}
                >
                  <div style={{ height: 160, overflow: 'hidden' }}>
                    <img src={ind.image} alt={tr(ind.name)} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} />
                  </div>
                  <div style={{ padding: '18px 18px 20px' }}>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 800, marginBottom: 8, color: '#141B3E' }}><T>{ind.name}</T></div>
                    <div style={{ fontSize: 13, color: 'rgba(20,27,62,0.55)', lineHeight: 1.7 }}><T>{ind.desc}</T></div>
                    <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {ind.tags.map(t => <span key={t} style={{ fontSize: 10, padding: '2px 8px', background: 'rgba(43,141,208,0.12)', borderRadius: 4, color: '#2B8DD0', fontFamily: 'Inter, sans-serif', fontWeight: 700 }}><T>{t}</T></span>)}
                    </div>
                  </div>
                </Tag>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Quote form */}
      <section id="quote-form" ref={formRef} style={{ background: '#F7F8FC', padding: '0 48px 96px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={formInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55 }}
            style={{ marginBottom: 36, paddingTop: 72 }}
          >
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D4840A', border: '1px solid rgba(212,132,10,0.3)', borderRadius: 4, padding: '5px 14px', display: 'inline-block', marginBottom: 14 }}><T>Request a Quote</T></div>
            <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(22px, 2.5vw, 34px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 8, color: '#141B3E' }}><T>Get FMPE Series Pricing</T></h2>
            <p style={{ fontSize: 14, color: 'rgba(20,27,62,0.6)', lineHeight: 1.8, maxWidth: 520 }}><T>Tell us your grade, quantity, and application — we'll respond within 24 hours with pricing and samples if needed.</T></p>
          </motion.div>
          <QuoteForm
            products={FMPE_PRODUCTS}
            defaultProduct={FMPE_PRODUCTS[0].value}
            applications={FMPE_APPLICATIONS}
            step1Title="Which FMPE grade do you need?"
            step1Sub="Select a grade or tell us your application and we'll recommend one."
          />
        </div>
        <style>{`@media(max-width:900px){ section { padding-left: 20px !important; padding-right: 20px !important; } } .ind-link:hover { border-color: rgba(43,141,208,0.4) !important; } .ind-link:hover img { transform: scale(1.06); }`}</style>
      </section>
    </>
  )
}

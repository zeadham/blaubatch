import nodemailer from 'nodemailer'
import { rateLimit } from '@/lib/rate-limit'
import { headers } from 'next/headers'
import { afroplastPhase } from '@/lib/afroplast'

const RECIPIENTS = 'adham.zahran@blaubatch.com, zeadham@gmail.com'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Visitors type free text, so escape it before it goes into the email HTML.
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function row(label, value, bold = false) {
  if (!value) return ''
  return `
    <tr>
      <td style="padding:9px 14px;color:#666;font-size:13px;width:38%;vertical-align:top;">${label}</td>
      <td style="padding:9px 14px;color:#111;font-size:13px;${bold ? 'font-weight:700;' : ''}">${String(value).replace(/\n/g, '<br>')}</td>
    </tr>`
}

function sectionHeader(title) {
  return `
    <tr>
      <td colspan="2" style="padding:12px 14px 10px;font-family:Arial,sans-serif;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#2E7FD0;border-top:6px solid #f4f6fa;border-bottom:1px solid #e8ecf0;">
        ${title}
      </td>
    </tr>`
}

function buildHtml(raw, isFollowUp) {
  const d = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v ? escapeHtml(v) : '']))
  const whatsapp = raw.phone ? String(raw.phone).replace(/[^0-9]/g, '') : ''
  const utm = [d.utm_source, d.utm_medium, d.utm_campaign].filter(Boolean).join(' / ')

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6fa;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <tr>
          <td style="background:#141b3e;padding:28px 32px;border-radius:10px 10px 0 0;">
            <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#4AAAE0;margin-bottom:10px;">BLAU BATCH · AFROPLAST 2027</div>
            <div style="font-size:22px;font-weight:900;color:#fff;margin-bottom:4px;">${isFollowUp ? 'Follow-up Request' : 'Meeting Request'}</div>
            <div style="font-size:14px;color:rgba(255,255,255,0.55);">${d.company || d.name}${d.day ? ' · ' + d.day : ''}${d.time ? ' · ' + d.time : ''}</div>
          </td>
        </tr>

        <tr>
          <td style="background:#fff;border-radius:0 0 10px 10px;padding:8px 0 24px;">
            <table width="100%" cellpadding="0" cellspacing="0">

              ${sectionHeader(isFollowUp ? 'Request' : 'Meeting')}
              ${row('Preferred day', d.day, true)}
              ${row('Preferred time', d.time)}
              ${row('Topic', d.topic, true)}
              ${row('To discuss', d.message)}

              ${sectionHeader('Contact Information')}
              ${row('Name', d.name, true)}
              ${row('Company', d.company)}
              ${row('Job title', d.jobTitle)}
              ${row('Email', d.email ? `<a href="mailto:${d.email}" style="color:#2E7FD0;">${d.email}</a>` : '')}
              ${row('Phone / WhatsApp', d.phone ? `<a href="tel:${d.phone}" style="color:#2E7FD0;">${d.phone}</a>` : '')}
              ${row('Country', d.country)}

              ${sectionHeader('Source')}
              ${row('Form', d.source || 'afroplast-page')}
              ${row('Site language', raw.lang === 'ar' ? 'Arabic (/ar/afroplast)' : 'English (/afroplast)')}
              ${row('Campaign (UTM)', utm)}

            </table>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
              <tr>
                <td style="padding:0 20px;">
                  <div style="background:#f0f7ff;border-left:3px solid #2E7FD0;border-radius:0 6px 6px 0;padding:14px 16px;">
                    <p style="margin:0;font-size:12px;color:#555;">
                      Hit <strong>Reply</strong> to confirm the ${isFollowUp ? 'follow-up' : 'meeting time'} with
                      <strong>${d.name}</strong> at <a href="mailto:${d.email}" style="color:#2E7FD0;">${d.email}</a>.
                      We promised a reply within 24 hours.
                    </p>
                  </div>
                </td>
              </tr>
            </table>

            ${whatsapp ? `
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
              <tr>
                <td style="padding:0 20px;">
                  <a href="https://wa.me/${whatsapp}" style="display:inline-flex;align-items:center;background:#25D366;color:#fff;text-decoration:none;padding:10px 18px;border-radius:7px;font-size:13px;font-weight:700;">
                    WhatsApp ${d.name} →
                  </a>
                </td>
              </tr>
            </table>` : ''}

          </td>
        </tr>

        <tr>
          <td style="padding:20px 0;text-align:center;">
            <p style="margin:0;font-size:11px;color:#aaa;">
              Submitted via the <a href="https://blaubatch.com/afroplast" style="color:#aaa;">blaubatch.com/afroplast</a> booking form
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

export async function POST(request) {
  try {
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
    const { allowed } = rateLimit(`afroplast:${ip}`, 5, 60_000)
    if (!allowed) {
      return Response.json({ error: 'Too many requests. Please wait a minute and try again.' }, { status: 429 })
    }

    const d = await request.json()

    // Honeypot: real visitors never see this field, so a filled one is a bot. Pretend it worked.
    if (String(d.website ?? '').trim()) return Response.json({ success: true })

    const isFollowUp = afroplastPhase() === 'post'
    const required = ['topic', 'name', 'company', 'email', 'phone', 'country', ...(isFollowUp ? [] : ['day', 'time'])]
    if (required.some(field => !String(d[field] ?? '').trim())) {
      return Response.json({ error: 'Please fill in all required fields.' }, { status: 400 })
    }
    if (!EMAIL_RE.test(String(d.email).trim())) {
      return Response.json({ error: 'Please check your email address.' }, { status: 400 })
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      console.error('Missing GMAIL_USER or GMAIL_APP_PASSWORD env vars')
      return Response.json({ error: 'Email configuration missing' }, { status: 500 })
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    })

    const subject = isFollowUp
      ? `AfroPlast follow-up request — ${d.company}`
      : `AfroPlast meeting request — ${d.company} — ${d.day}`

    await transporter.sendMail({
      from: `"Blau Batch Website" <${process.env.GMAIL_USER}>`,
      to: RECIPIENTS,
      replyTo: d.email,
      subject,
      html: buildHtml(d, isFollowUp),
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('Email send error:', error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }
}

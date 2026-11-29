// AFROPLAST 2027 settings shared by the /afroplast page, its email route and the site-wide strip.
// Cairo is UTC+2 in January, so the cut-offs below are written in UTC.

// Show the site-wide strip until the end of the last show day (12 Jan 2027, 23:59 Cairo time).
export const AFROPLAST_STRIP_END = Date.UTC(2027, 0, 12, 21, 59, 59)

// From 13 Jan 2027 00:00 Cairo time the page switches to its after-show version.
export const AFROPLAST_POST_FROM = Date.UTC(2027, 0, 12, 22, 0, 0)

// Opening hours, e.g. { en: '10:00 – 18:00', ar: '١٠:٠٠ – ١٨:٠٠' }. The row stays hidden while this is null.
export const AFROPLAST_HOURS = { en: '10:00 am – 6:00 pm', ar: '١٠ صباحًا – ٦ مساءً' }

export function afroplastPhase(now = Date.now()) {
  return now >= AFROPLAST_POST_FROM ? 'post' : 'pre'
}

export function isAfroplastStripActive(now = Date.now()) {
  return now <= AFROPLAST_STRIP_END
}

// Submitted values stay in English so the inbox reads the same whichever language the visitor used.
export const MEETING_DAYS = [
  { value: 'Sat 9 Jan', ar: 'السبت ٩ يناير' },
  { value: 'Sun 10 Jan', ar: 'الأحد ١٠ يناير' },
  { value: 'Mon 11 Jan', ar: 'الاثنين ١١ يناير' },
  { value: 'Tue 12 Jan', ar: 'الثلاثاء ١٢ يناير' },
]

// Meetings run within the 10:00 – 18:00 show hours.
export const MEETING_TIMES = [
  { value: 'Morning (10am – 12pm)', ar: 'صباحًا (١٠ – ١٢)' },
  { value: 'Midday (12pm – 2pm)', ar: 'ظهرًا (١٢ – ٢)' },
  { value: 'Afternoon (2pm – 6pm)', ar: 'بعد الظهر (٢ – ٦)' },
]

export const MEETING_TOPICS = [
  { value: 'Filler Masterbatch', ar: 'فيلر ماستر باتش' },
  { value: 'White or black', ar: 'أبيض أو أسود' },
  { value: 'Colour', ar: 'ألوان' },
  { value: 'Additives', ar: 'إضافات' },
  { value: 'Several products', ar: 'أكثر من منتج' },
]

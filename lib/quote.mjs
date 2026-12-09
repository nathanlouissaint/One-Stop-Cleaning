const choices = { service: ['Residential Cleaning', 'Commercial Cleaning', 'Office Cleaning', 'Restroom Cleaning'] };
export function sanitizeQuote(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const clean = {};
  for (const key of ['name', 'email', 'phone', 'service', 'frequency', 'details', 'website']) { if (input[key] !== undefined && typeof input[key] !== 'string') return null; if (typeof input[key] === 'string') clean[key] = input[key].replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim(); }
  return clean;
}
export function validateQuote(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const text = (key, max) => typeof data[key] === 'string' && data[key].trim().length > 0 && data[key].length <= max;
  return text('name', 120) && !/[\r\n]/.test(data.name) && text('email', 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) && (data.phone === undefined || data.phone === '' || (text('phone', 40) && /^[+\d(). -]{7,40}$/.test(data.phone))) && choices.service.includes(data.service) && (data.frequency === undefined || data.frequency === '' || ['One time', 'Recurring', 'Not sure yet'].includes(data.frequency)) && (data.details === undefined || (typeof data.details === 'string' && data.details.length <= 4000)) && (data.website === undefined || typeof data.website === 'string');
}
export function createLimiter({ limit = 5, windowMs = 600000, now = Date.now } = {}) {
  const entries = new Map();
  return key => { const time = now(); for (const [k, v] of entries) if (v.until <= time) entries.delete(k); const item = entries.get(key) || { count: 0, until: time + windowMs }; item.count++; entries.set(key, item); return item.count <= limit; };
}
export async function handleQuote(request, response, { env = process.env, limiter, send = fetch } = {}) {
  const reply = (status, message) => { response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); response.end(JSON.stringify({ message })); };
  if (request.method !== 'POST') return reply(405, 'Method not allowed.');
  if (!limiter(request.socket.remoteAddress || 'unknown')) return reply(429, 'Too many requests. Please try again later.');
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) return reply(415, 'Expected JSON.');
  let body = ''; let bytes = 0;
  try { for await (const chunk of request) { bytes += chunk.length; if (bytes > 16384) return reply(413, 'Request too large.'); body += chunk.toString(); } } catch { return reply(400, 'Could not read request.'); }
  let data; try { data = JSON.parse(body); } catch { return reply(400, 'Invalid request.'); }
  data = sanitizeQuote(data);
  if (!validateQuote(data)) return reply(400, 'Please check your inquiry details.');
  if (data.website) return reply(400, 'Unable to submit request.');
  if (env.QUOTE_SUBMISSIONS_ENABLED !== 'true' || !env.RESEND_API_KEY || !env.QUOTE_FROM_EMAIL || !env.QUOTE_TO_EMAIL) return reply(503, 'Online submissions are not available. Please call or email us.');
  const text = ['name', 'email', 'phone', 'service', 'frequency', 'details'].map(key => `${key}: ${data[key] || ''}`).join('\n');
  try {
    const result = await send('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.QUOTE_FROM_EMAIL, to: [env.QUOTE_TO_EMAIL], subject: 'New cleaning inquiry', text, reply_to: data.email }) });
    if (!result.ok) throw new Error('Provider rejected request');
    return reply(200, 'Thank you for reaching out. We’ve received your request and look forward to discussing your cleaning needs.');
  } catch { return reply(502, 'Your request could not be sent. Please call or email us.'); }
}

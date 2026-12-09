export const EVENT_NAMES = Object.freeze(['quote_cta_clicked','quote_form_error','booking_cta_clicked','phone_link_clicked','consultation_cta_clicked','phone_clicked','email_clicked','quote_form_started','quote_form_validation_failed','quote_form_submitted','quote_form_submission_failed','scheduling_opened','consultation_booked','service_viewed','service_cta_clicked','review_source_clicked']);
const validServices = new Set(['residential-cleaning','commercial-cleaning','office-cleaning','restroom-cleaning']);
const safePaths = new Set(['/','/about','/reviews','/contact','/book-a-call', ...[...validServices].map(service => `/services/${service}`)]);
export function sanitizeAttribution(input = {}, approvedValues = {}) {
  const result = {};
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value = input[key];
    if (Array.isArray(approvedValues[key]) && approvedValues[key].includes(value) && typeof value === 'string' && value.length <= 80 && /^[a-zA-Z0-9 _.-]+$/.test(value) && !/\d{7,}/.test(value) && !/\b(email|phone|name)\b/i.test(value)) result[key] = value;
  }
  if (safePaths.has(input.landing_page)) result.landing_page = input.landing_page;
  if (Array.isArray(approvedValues.referring_source) && approvedValues.referring_source.includes(input.referring_source) && typeof input.referring_source === 'string' && input.referring_source.length <= 100 && /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(input.referring_source) && !/\d{7,}/.test(input.referring_source)) result.referring_source = input.referring_source.toLowerCase();
  return result;
}
export function createTracker({ consent = () => false, send = () => {} } = {}) {
  const seen = new Set();
  return (event, data = {}, id, verified = false) => {
    if (!consent() || !EVENT_NAMES.includes(event) || (event === 'consultation_booked' && !verified)) return false;
    if (id && seen.has(`${event}:${id}`)) return false;
    const safe = {}; if (safePaths.has(data.page)) safe.page = data.page; if (validServices.has(data.service)) safe.service = data.service;
    if (id) seen.add(`${event}:${id}`); send(event, safe); return true;
  };
}

import { business, services, reviews } from './data.js';
import { publicConfig } from './config.js';
import { createTracker, sanitizeAttribution } from './analytics.js';

const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
function closeMenu() { toggle?.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); }
toggle?.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') === 'true'; toggle.setAttribute('aria-expanded', String(!open)); document.body.classList.toggle('menu-open', !open); });
navigation?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });

const serviceList = document.querySelector('#service-list');
if (serviceList && !serviceList.children.length) services.forEach((service, index) => {
  const article = document.createElement('article');
  article.className = `service service-${index + 1}`;
  const img = document.createElement('img'); img.src = service.image; img.srcset = [480, 800, 1200, 1400].map(width => `${service.image.replace(/w=\d+/, `w=${width}`)} ${width}w`).join(', '); img.sizes = '(max-width: 767px) 90vw, 45vw'; img.width = 1400; img.height = 1000; img.alt = service.alt; img.loading = 'lazy'; img.decoding = 'async';
  const body = document.createElement('div'); body.className = 'service-copy';
  const number = document.createElement('span'); number.className = 'service-number'; number.textContent = `0${index + 1} / SERVICE`;
  const heading = document.createElement('h3'); heading.textContent = service.name;
  const description = document.createElement('p'); description.textContent = service.description;
  const link = document.createElement('a'); link.className = 'arrow-link'; link.href = service.path; link.textContent = 'Explore this service '; link.insertAdjacentHTML('beforeend', '<svg class="icon-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 12.5 12 4M5 4h7v7"/></svg>');
  body.append(number, heading, description, link); article.append(img, body); serviceList.append(article);
});
const reviewList = document.querySelector('#review-list');
if (reviewList && !reviewList.children.length) reviews.forEach(review => {
  const article = document.createElement('article'); article.className = 'review';
  const stars = document.createElement('div'); stars.className = 'stars'; stars.setAttribute('aria-label', '5 out of 5 stars'); stars.textContent = '★★★★★';
  const quote = document.createElement('blockquote'); quote.textContent = `“${review.quote}”`;
  const name = document.createElement('h3'); name.textContent = review.name;
  const meta = document.createElement('p'); meta.textContent = `${review.date} · Bark · Excerpt`;
  article.append(stars, quote, name, meta);
  if (review.service) { const service = document.createElement('p'); service.textContent = review.service; article.append(service); }
  if (review.verified) { const verified = document.createElement('p'); verified.className = 'verified'; verified.textContent = '✓ Verified on Bark'; article.append(verified); }
  reviewList.append(article);
});
document.querySelectorAll('[data-review-direction]').forEach(button => button.addEventListener('click', () => { const card = reviewList.querySelector('.review'); reviewList.scrollBy({ left: Number(button.dataset.reviewDirection) * (card.offsetWidth + 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
if (document.querySelector('#cal-booking')) import('./scheduling.js').then(({ initScheduling }) => initScheduling(publicConfig, (event, id, verified) => track(event, { page: location.pathname }, id || event, verified))).catch(() => { const status = document.querySelector('#booking-status'); if (status) status.textContent = 'The calendar could not load. Please call or email us.'; });
document.querySelectorAll('[data-phone]').forEach(link => { link.href = `tel:${business.phone}`; });
document.querySelectorAll('[data-email]').forEach(link => { link.href = `mailto:${business.email}`; });
let submissionCount = 0; let submitting = false;
const form = document.querySelector('#quote-form');
form?.querySelectorAll('input, select, textarea').forEach(field => { const error = field.parentElement.querySelector('.error'); if (error) { error.id = `${field.name}-error`; field.setAttribute('aria-describedby', error.id); } });
form?.addEventListener('submit', async event => {
  event.preventDefault(); if (submitting) return; let valid = true; document.querySelector('#form-success-call').hidden = true;
  form.querySelectorAll('input, select, textarea').forEach(field => {
    const error = field.parentElement.querySelector('.error');
    const invalid = !field.checkValidity(); field.setAttribute('aria-invalid', String(invalid));
    if (error) error.textContent = invalid ? (field.validity.valueMissing ? 'Please complete this field.' : 'Please enter a valid value.') : '';
    if (invalid) { if (valid) field.focus(); valid = false; }
  });
  const status = document.querySelector('#form-status');
  if (!valid) { track('quote_form_error', { page: location.pathname }); status.textContent = 'Please correct the fields above.'; return; }
  if (!business.quoteEndpoint) { status.textContent = 'This form is not connected yet. Please contact us through Bark using the link beside the form.'; return; }
  const submissionId = String(++submissionCount); submitting = true;
  const button = form.querySelector('button'); const buttonContents = button.innerHTML; button.disabled = true; button.textContent = 'Sending…'; status.textContent = 'Sending your request…';
  try {
    const response = await fetch(business.quoteEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Submission failed');
    form.reset(); track('quote_form_submitted', { page: location.pathname }, submissionId); status.textContent = 'Thank you for reaching out. We’ve received your request and look forward to discussing your cleaning needs.'; document.querySelector('#form-success-call').hidden = false;
  } catch (error) { track('quote_form_error', { page: location.pathname }, submissionId); status.textContent = error.message || 'Your request could not be sent. Please call or email us.'; }
  finally { submitting = false; button.disabled = false; button.innerHTML = buttonContents; }
});

// No tracker or storage runs until an approved consent manager explicitly grants consent.
let analyticsConsent = false; let analyticsLoaded = false;
const track = createTracker({ consent: () => analyticsConsent && !!publicConfig.analyticsId, send: (event, data) => { window.dataLayer = window.dataLayer || []; if (publicConfig.analyticsType === 'ga4' && window.gtag) window.gtag('event', event, data); else window.dataLayer.push({ event, ...data }); } });
function initializeAnalytics() {
  if (analyticsLoaded || !publicConfig.analyticsId || !['ga4', 'gtm'].includes(publicConfig.analyticsType)) return;
  analyticsLoaded = true; window.dataLayer = window.dataLayer || [];
  const script = document.createElement('script'); script.async = true;
  if (publicConfig.analyticsType === 'gtm') { window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(publicConfig.analyticsId)}`; }
  else { window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', publicConfig.analyticsId, { send_page_view: false, anonymize_ip: true, page_location: location.origin + location.pathname, page_referrer: '' }); script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(publicConfig.analyticsId)}`; }
  document.head.append(script);
  // Campaign values are retained only if explicitly allowlisted by a future consent integration.
  try { const prior = JSON.parse(sessionStorage.getItem('osc_attribution') || '{}'); const params = Object.fromEntries(new URLSearchParams(location.search)); const incoming = sanitizeAttribution({ ...params, landing_page: location.pathname, referring_source: document.referrer ? new URL(document.referrer).hostname : '' }); sessionStorage.setItem('osc_attribution', JSON.stringify(Object.keys(prior).length ? prior : incoming)); } catch { /* Storage is optional. */ }
  const service = location.pathname.match(/^\/services\/(.+)$/)?.[1]; if (service) track('service_viewed', { page: location.pathname, service }, location.pathname);
}
// Integrators must call this only after an affirmative, revocable consent decision.
window.oneStopAnalyticsConsent = granted => { analyticsConsent = granted === true; if (publicConfig.analyticsType === 'ga4' && publicConfig.analyticsId) window[`ga-disable-${publicConfig.analyticsId}`] = !analyticsConsent; if (analyticsConsent) initializeAnalytics(); else { try { sessionStorage.removeItem('osc_attribution'); } catch { /* Storage is optional. */ } } };
document.addEventListener('click', event => {
  const link = event.target.closest('a'); if (!link) return; const href = link.getAttribute('href') || ''; const label = link.textContent.toLowerCase(); const context = { page: location.pathname, service: location.pathname.match(/^\/services\/(.+)$/)?.[1] };
  if (href.startsWith('tel:')) track('phone_link_clicked', context);
  else if (href.startsWith('mailto:')) track('email_clicked', context);
  else if (link.id === 'booking-fallback' && publicConfig.schedulingUrl) track('scheduling_opened', context);
  else if (href.includes('bark.com')) track('review_source_clicked', context);
  else if (href.startsWith('/services/')) track('service_cta_clicked', { page: location.pathname, service: href.split('/').pop() });
  else if (href === '/book-a-call' || href === '#consultation') track('booking_cta_clicked', context);
  else if ((href === '/contact' || href === '#contact') && /quote/i.test(label)) track('quote_cta_clicked', context);
});
form?.addEventListener('focusin', () => track('quote_form_started', { page: location.pathname }, 'form-start'), { once: true });

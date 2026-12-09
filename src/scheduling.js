const namespace = 'free-cleaning-consultation';
let started = false;
export function confirmedBookingId(event) { const data = event?.detail?.data; return typeof data?.uid === 'string' && /^[a-zA-Z0-9_-]{6,128}$/.test(data.uid) && typeof data.status === 'string' && data.status.toLowerCase() === 'accepted' ? data.uid : null; }
export function initScheduling(config, track = () => {}) {
  const container = document.querySelector('#cal-booking');
  const status = document.querySelector('#booking-status');
  const fallback = document.querySelector('#booking-fallback');
  if (!container || !status || !fallback || started || !config.schedulingUrl) return;
  let url;
  try { url = new URL(config.schedulingUrl); if (url.protocol !== 'https:' || url.hostname !== 'cal.com' || url.search || url.hash || !/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)) throw new Error('Invalid Cal.com URL'); }
  catch { status.textContent = 'Online scheduling is unavailable. Please call or email us.'; return; }
  started = true; fallback.href = url.href; fallback.hidden = false;
  status.textContent = 'Loading the consultation calendar…';
  const fail = () => { status.textContent = 'The calendar could not load. Open the booking page or contact us directly.'; };
  const timer = setTimeout(fail, 20000);
  if (!window.Cal) {
    const push = (target, args) => target.q.push(args);
    window.Cal = function (...args) {
      const cal = window.Cal;
      if (!cal.loaded) {
        cal.ns = {}; cal.q = cal.q || [];
        const script = document.createElement('script'); script.src = 'https://app.cal.com/embed/embed.js'; script.async = true; script.onerror = () => { clearTimeout(timer); fail(); };
        document.head.append(script); cal.loaded = true;
      }
      if (args[0] === 'init') {
        const api = function (...values) { push(api, values); };
        api.q = api.q || [];
        const name = args[1];
        if (typeof name === 'string') {
          cal.ns[name] = cal.ns[name] || api;
          push(cal.ns[name], args); push(cal, ['initNamespace', name]);
        } else push(cal, args);
        return typeof name === 'string' ? cal.ns[name] : undefined;
      }
      push(cal, args);
    };
  }
  const cal = window.Cal;
  cal('init', namespace, { origin: 'https://app.cal.com' });
  const api = cal.ns[namespace];
  if (!api) { clearTimeout(timer); fail(); return; }
  cal.config = cal.config || {}; cal.config.forwardQueryParams = false;
  api('on', { action: 'linkReady', callback: () => { clearTimeout(timer); status.textContent = ''; track('scheduling_opened'); } });
  api('on', { action: 'linkFailed', callback: () => { clearTimeout(timer); fail(); } });
  api('inline', { elementOrSelector: '#cal-booking', calLink: url.pathname.replace(/^\/+|\/+$/g, ''), config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'light' } });
  api('ui', { theme: 'light', cssVarsPerTheme: { light: { 'cal-brand': '#142D23' }, dark: { 'cal-brand': '#F8F7F3' } }, hideEventTypeDetails: true, layout: 'month_view' });
  // Cal.com documents this event as potentially pending: accept only an explicitly accepted booking.
  api('on', { action: 'bookingSuccessfulV2', callback: event => { const id = confirmedBookingId(event); if (id) track('consultation_booked', id, true); } });
}

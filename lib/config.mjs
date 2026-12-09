import { business } from '../src/data.js';

export function validatePublicConfig(env = {}) {
  const schedulingUrl = env.PUBLIC_SCHEDULING_URL || business.schedulingUrl;
  if (schedulingUrl) { let url; try { url = new URL(schedulingUrl); } catch { throw new Error('Invalid scheduling URL'); } if (url.protocol !== 'https:' || url.hostname !== 'cal.com' || url.username || url.password || url.search || url.hash || !/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)) throw new Error('Scheduling URL must be a valid Cal.com event URL without query parameters'); }
  const analyticsType = env.PUBLIC_ANALYTICS_TYPE || '';
  const analyticsId = env.PUBLIC_ANALYTICS_ID || '';
  if (analyticsType && !['ga4','gtm'].includes(analyticsType)) throw new Error('Invalid analytics type');
  if (analyticsType === 'ga4' && !/^G-[A-Z0-9]+$/.test(analyticsId)) throw new Error('Invalid GA4 ID');
  if (analyticsType === 'gtm' && !/^GTM-[A-Z0-9]+$/.test(analyticsId)) throw new Error('Invalid GTM ID');
  if (!analyticsType && analyticsId) throw new Error('Analytics type required');
  return { schedulingUrl, analyticsType, analyticsId };
}

export function validatePrivateConfig(env = {}) {
  if (env.QUOTE_SUBMISSIONS_ENABLED !== 'true') return { enabled: false };
  for (const key of ['RESEND_API_KEY', 'QUOTE_FROM_EMAIL', 'QUOTE_TO_EMAIL']) if (!env[key]) throw new Error(`${key} required when submissions are enabled`);
  for (const key of ['QUOTE_FROM_EMAIL', 'QUOTE_TO_EMAIL']) if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(env[key])) throw new Error(`${key} must be an email address`);
  return { enabled: true };
}

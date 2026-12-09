import { business } from './data.js';

// Values are injected at build time; the public booking link is also available in development.
export const publicConfig = typeof __PUBLIC_CONFIG__ === 'undefined' ? { schedulingUrl: business.schedulingUrl, analyticsType: '', analyticsId: '' } : __PUBLIC_CONFIG__;

// Values are injected at build time; the development default is deliberately inactive.
export const publicConfig = typeof __PUBLIC_CONFIG__ === 'undefined' ? { schedulingUrl: '', analyticsType: '', analyticsId: '' } : __PUBLIC_CONFIG__;

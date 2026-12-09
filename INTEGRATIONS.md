# Integrations

**Inquiry:** `/api/quote` validates required fields and choice values, strips control characters and unexpected fields, limits body size, uses a honeypot and a per-process rate limiter, and sends through Resend only when explicitly enabled and all server-only configuration is present. Mock transports are used in automated tests. The endpoint returns success only when the provider accepts the request; this is not proof of final email delivery. It does not log form content. Production needs a shared limiter, abuse monitoring, HTTPS, verified sender, approved destination, and secret management. Do not set `QUOTE_SUBMISSIONS_ENABLED=true` before owner approval. No test email should be sent without authorization.

**Scheduling:** The existing public Cal.com event is the default in local development and static builds. `PUBLIC_SCHEDULING_URL` may override it at build time with a valid Cal.com event URL. The booking page embeds the calendar and includes a direct booking link as a fallback. No private Cal.com credentials are included in the site.

**Analytics:** See ANALYTICS.md. No provider, measurement ID, GTM container, or consent mechanism is configured.

The widget loads `https://app.cal.com/embed/embed.js` and a frame from `https://app.cal.com`; direct fallback is `https://cal.com`. A production CSP must permit these in `script-src` and `frame-src` only after security review, as well as the website's existing approved origins. Do not grant wildcard origins. Cal.com may use additional resources within its cross-origin frame, which are governed by the provider's policy; verify the provider's current requirements before launch.

Cal.com documents `bookingSuccessfulV2` as potentially unconfirmed. The integration listens only for that provider callback with an explicit accepted status and valid booking identifier, deduplicates locally, and sends no booking identifier or personal data to analytics. Tracking remains consent-gated and is inactive by default. This is client-side provider signaling, not a tamper-resistant server verification; require a validated server-side confirmation/webhook for authoritative production conversion reporting.

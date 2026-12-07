# Integrations

**Inquiry:** `/api/quote` validates required fields and choice values, strips control characters and unexpected fields, limits body size, uses a honeypot and a per-process rate limiter, and sends through Resend only when explicitly enabled and all server-only configuration is present. Mock transports are used in automated tests. The endpoint returns success only when the provider accepts the request; this is not proof of final email delivery. It does not log form content. Production needs a shared limiter, abuse monitoring, HTTPS, verified sender, approved destination, and secret management. Do not set `QUOTE_SUBMISSIONS_ENABLED=true` before owner approval. No test email should be sent without authorization.

**Scheduling:** `PUBLIC_SCHEDULING_URL` is a public build-time setting, validated as HTTPS without credentials or fragments. With no URL, the site presents phone and email alternatives; a configured URL opens the provider as an external link. The site does not query availability, embed a calendar, or infer bookings from a click. Provider confirmation and reliable booking event verification remain unimplemented.

**Analytics:** See ANALYTICS.md. No provider, measurement ID, GTM container, or consent mechanism is configured.

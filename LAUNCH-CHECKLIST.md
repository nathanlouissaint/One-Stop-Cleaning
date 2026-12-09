# Launch checklist

- Obtain owner approval for free estimates, one-time and recurring residential cleaning, the 24-hour satisfaction guarantee, and the proposed cleaning process.
- Confirm review publication permission and current Bark rating and count.
- Approve a submission destination and email provider, verify the sending domain, configure environment variables, and explicitly enable submissions. Never commit credentials.
- Use a shared rate-limit store and trusted proxy configuration before running multiple server instances. Add additional spam controls as needed.
- Verify image licenses, model/property releases, and responsive optimized image delivery (see IMAGE-INVENTORY.md).
- Set the production canonical domain, configure hosting to serve production robots and sitemap, and verify staging and preview remain noindex.
- Verify scheduling accessibility, all viewport sizes, and performance using browser tooling before launch.
- Approve and implement a consent manager before enabling analytics. Audit GA4/GTM tags for collection of personal data and withdrawal behavior; booking confirmation tracking is not implemented.
- Verify mobile and keyboard behavior on the configured scheduling provider.
- Deploy a real same-origin quote endpoint, shared rate limiter, secure secret storage, health checks, and operational monitoring. Static build output alone cannot process leads.
- Complete the production hosting requirements in DEPLOYMENT.md, including intentional indexing and canonical redirects.
- Review Cal.com privacy, consent, CSP, mobile accessibility, and authenticated webhook verification before production launch.

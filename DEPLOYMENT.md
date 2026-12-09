# Render static preview

The public pages, assets, and Cal.com embed are static. The quote form is not rendered and `/api/quote` is not included in the static output; restoring quote submissions later requires a separate backend and email configuration. Cal.com continues to handle its existing booking and SMS workflows.

For a Render Static Site, use repository root, build command `npm ci && BUILD_INDEXABLE=false npm run build`, and publish directory `dist`. Set `NODE_VERSION=22` for the build; no other environment variables or secrets are required. The existing public booking URL is built in. Do not set `QA_DEMO_BOOKING`.

Every route has its own generated `index.html`. No redirect or rewrite rules are needed; do not add a catch-all rewrite to the homepage. In Render's Headers settings, add path `/*`, header `X-Robots-Tag`, value `noindex, nofollow`. The preview build also adds a robots noindex meta tag to each page; robots.txt allows crawlers to read it. These directives request that search engines not index the preview, but do not make it private.

Render serves `dist` only. Never put private credentials in `PUBLIC_*` variables or static assets. External images and Cal.com require network access. Verify the hosted preview's direct route loading, images, booking calendar, and response headers after deployment is approved; static builds cannot be verified against Render's CDN before deployment.

# Image inventory and launch checklist

All images currently use externally hosted Unsplash image URLs as provisional art direction. Confirm each image's source, applicable license, and commercial usage rights before launch; record attribution if required. Download approved assets, generate responsive optimized sizes, and host them locally or on an approved CDN. Confirm photography accurately represents the business and does not imply actual staff or premises.

- Hero: `photo-1600210492486-724fe5c67fb0` — architectural interior.
- Residential: `photo-1600566753086-00f18fb6b3ea` — residential interior.
- Commercial: `photo-1497366811353-6870744d04b2` — commercial office.
- Office: `photo-1497366754035-f200968a6e72` — office interior.
- Restroom: `photo-1620626011761-996317b8d101` — restroom.
- Company introduction: `photo-1581578731548-c64695cc6952` — professional cleaning.

No license verification or model/property release verification has been completed. Replace placeholders with commissioned or approved business photography where possible.

## Performance audit (local Lighthouse, mobile viewport)

The upstream original dimensions, source file sizes, and licenses are **unknown**; these numbers describe the resized images delivered by Unsplash in the measured browser, not original files. `auto=format` returned AVIF in this run. Transfers vary with browser, device pixel ratio, network, and CDN negotiation.

| Asset | Previous request width | Sample previous transfer | New strategy | Sample optimized transfer | Priority |
| --- | ---: | ---: | --- | ---: | --- |
| Hero | 2400 px | 367,739 bytes | 1000 px mobile / 1920 px desktop | 93,662 bytes | High, preloaded; not lazy |
| Residential | 1400 px | 107,574 bytes | srcset 480–1400 px | 48,675 bytes | Low, lazy on home; high on its service page |
| Commercial | 1400 px | 93,437 bytes | srcset 480–1400 px | 44,980 bytes | Low, lazy on home; high on its service page |
| Office | 1000 px | 42,144 bytes | srcset 480–1400 px | 32,640 bytes | Low, lazy on home; high on its service page |
| Restroom | 1000 px | 29,560 bytes | srcset 480–1400 px | 23,045 bytes | Low, lazy on home; high on its service page |
| Company introduction | 1400 px | 44,718 bytes | 1400 px, lazy on home; responsive on about page | Not requested in initial optimized mobile load | Low on home; high on about page |

The browser image audit records selected URLs and logical intrinsic dimensions in `qa/image-audit.json`; all page images loaded in that run. The hero is a CSS background and is not included in that DOM-image inventory. All six remain externally hosted provisional assets pending licensing and model/property-release review. No local copies or conversions were created.

## Replacement plan

Obtain owner-approved photography showing real cleaning work and representative residential and commercial spaces, with written usage rights and any necessary model and property releases. Record source, license scope, expiration, consent, original dimensions and file size for each replacement. Replace the six provisional external images only after approval. Generate locally hosted AVIF/WebP variants and responsive sizes, check cropping at each breakpoint, and repeat visual and performance audits. The current about image lacks a responsive `srcset` on the homepage; the CSS hero has two viewport widths rather than a complete image-element `srcset`.

## Phase 8 client presentation

All six existing photographs remain **provisional demonstration assets**, not approved production assets. No new photograph was acquired or represented as actual staff. For final photography, prioritize licensed cleaning activity and close detail images alongside residential interiors, offices and retail environments; confirm releases and business approval before publication.

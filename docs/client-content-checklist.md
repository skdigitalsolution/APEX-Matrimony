# Apex Matrimony — client content checklist

Phase 06 update: authorized AI-generated inspiration now supplies the hero, page imagery and six-image gallery. These are not client/customer photos. A provisional wordmark-derived favicon and sharing card are prepared. Official branding and final image art-direction review remain pending; see [visual assets](visual-assets.md) for sources, dimensions, measured sizes and current status. The table below preserves the client-supplied content requirements; illustrative assets do not satisfy requests for actual client photographs or customer permissions.

Status legend: **Available** = supplied/verified in the project; **Pending** = not supplied; **Requires approval** = draft exists but is not approved for new publication. An available technical implementation is not evidence of a real business offering. Audit: Phase 05, 22 December 2026.

| Item | Status | Current evidence / required delivery | Configuration / destination |
| --- | --- | --- | --- |
| Business name | Available | “Apex Matrimony”, supplied in project briefs | `src/config/client.ts` |
| Business logo | Pending | Approved logo in SVG plus suitable raster fallback; current text wordmark is not an official logo | `clientConfig.logo` |
| Business introduction | Requires approval | Existing homepage/About drafts and concise review alternatives | `src/data/home.ts`, `src/data/pages.ts`, `docs/content-drafts.md` |
| Hero headlines and CTA copy | Requires approval | Prior visible wording retained; alternative drafts are unpublished | Same sources; no new copy enabled |
| Philosophy and family-oriented approach | Requires approval | Proposed copy prepared; client must confirm it reflects the brand | Review pack, then About approval-gated blocks |
| Services offered | Pending | Exact titles, descriptions, benefits, enquiry messages and any applicable terms; do not assume packages/pricing | Shared `src/data/services.ts` |
| Consultation process | Requires approval | Three proposed steps from the brief; confirm actual order, channels and assistance | `homeContent.process` shared by Home and How It Works |
| Required information | Pending | Confirm actual enquiry/consultation information and any documents, if applicable | `pageContent.howItWorks.requirements` |
| Business differentiators | Pending | Verified strengths and acceptable wording; no numerical claims assumed | `homeContent.differentiators` |
| Contact number | Pending | Verified public number including country code | `clientConfig.phone` |
| WhatsApp number | Pending | Verified business WhatsApp number in international digits; submission stays disabled | `clientConfig.whatsapp` |
| Email address | Pending | Verified public enquiry email | `clientConfig.email` |
| Office address | Pending | Approved public postal address | `clientConfig.officeAddress` |
| Opening hours | Pending | Confirm days, times and any appointment requirements | `clientConfig.openingHours` |
| Google Maps link | Pending | Verified office location and Google Maps embed URL; no map is shown by default | `clientConfig.googleMapsEmbedUrl` |
| Social media links | Pending | Official account URLs and display labels | `clientConfig.socialLinks` |
| Genuine testimonials | Pending | Exact quote, approved attribution, client approval and contributor permission | `homeContent.testimonials.items` |
| Success stories | Pending | Approved couple names, photograph, story, optional wedding date, client approval and publishing consent | `homeContent.stories.items` |
| FAQ answers | Requires approval | Five proposals distinguish confirmed website behaviour from unconfirmed business processes | Review pack, then shared `src/data/faqs.ts` |
| Hero photographs | Pending — Phase 06 | Licensed/client-approved landscape photo and mobile crop with alt text and usage rights | Existing desktop/mobile hero image slots |
| About/contact/strengths imagery | Pending — Phase 06 | Approved portrait/cultural imagery with provenance, dimensions, credit and alt text | Existing page/home image slots |
| Service photographs | Pending — Phase 06 | Relevant, distinct approved photographs for confirmed services | Shared service items |
| Wedding gallery photographs | Pending — Phase 06 | Distinct landscape/portrait ceremony, couple, mandap and cultural-detail images; optional lightbox renditions | `homeContent.gallery.items` |
| Image permissions / credit | Pending | Source/license, photographer attribution where required, permission for identifiable couples; use common asset IDs for alternate crops | `HomeImage.provenance`, `credit`, `assetId` |
| Favicon | Pending | Approved favicon based on official branding | `public/favicon/` |

Required photo delivery details are in [homepage content handoff](homepage-content.md). Actual image integration is reserved for Phase 06 and has not started.

## Approval record

For every approved item, record the approver, exact wording/asset, date, evidence/reference and permitted uses. Do not infer approval from a successful build, a completed phase, a sample fixture or a draft in a brief. Customer material needs both client approval and contributor permission. Do not infer a date or names from a photograph.

No approved client services, strengths, customer stories, testimonials, factual FAQ answers or photographs were found in the workspace during this audit. No additional business document or image was added with the Phase 05 request. Do not enable those sections until the evidence is supplied. Existing neutral page layouts and visible review copy remain; newly prepared marketing drafts are unpublished.

## Phase 08 contact activation status

Phone, WhatsApp, email, office address, opening hours and social links remain pending verified client delivery. The directions link now uses `clientConfig.googleMapsUrl`; the optional approved embed remains `clientConfig.googleMapsEmbedUrl`. Approved services/consultation details remain pending. Enquiry implementation readiness does not activate these channels. Analytics approval/provider details are also pending; no tracking is installed. See [enquiry integration and activation checklist](enquiry-integration.md).

## Revised Phase 08 client confirmations

The actual handwritten form reference was not supplied. Confirm the proposed required/optional fields, conditional child/document questions, numeric/photo limits and final bilingual wording in [matrimonial form requirements](matrimonial-form-requirements.md). Documentation availability/certificates remain unrequested pending confirmation. Marathi is implemented as the proposed default. The official logo and all verified contact/business information listed above remain pending; no contact channel was invented or activated.

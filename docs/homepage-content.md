# Homepage content and asset handoff

Phase 04 note: internal pages now have their own layouts and accessible enquiry form; see [internal pages handoff](internal-pages.md). The Phase 03 homepage design is preserved. Services and FAQs now use shared catalogues consumed by both homepage and internal pages.

Historical Phase 03 scope: the homepage was implemented while internal pages were placeholders. Phase 04 completed their layouts and the frontend WhatsApp enquiry handoff. The current content/approval status is in the [Phase 05 audit](phase05-content-audit.md).

## Single source of content

`src/data/home.ts` owns homepage headings, paragraphs, CTA labels/destinations, metadata, image slots, collection contents and visibility/approval flags. `src/config/client.ts` continues to own business contact information. `vite.config.ts` uses the homepage metadata when generating the initial HTML; React updates metadata when the route is visited.

## Editorial copy awaiting client review

The following are drafts, not verified business facts or promises:

- Hero: the two headline/supporting lines suggested in the brief; “Rooted in tradition. Open to a beautiful tomorrow.”; “The beginning of something meaningful”.
- About: “Tradition, thoughtfully carried forward”; “Every new chapter begins with a meaningful connection.”; the paragraph beginning “Apex Matrimony brings a Maharashtrian perspective…”; the decorative “Tradition. Connection. Companionship.” text.
- Final CTA: the suggested “Begin Your Journey Together”; “A new chapter awaits”; “Take the first step towards your next chapter.”
- Headings, introductions and labels for every disabled section are proposed editorial framing. They do not approve the section or supply a business offering.
- The title and description are drafts describing the website and its Maharashtrian focus from the brief. No invented address, membership count, success rate, guarantee or verified-profile claim is included.

The neutral hero, introduction and final CTA are visible for review. Disable their `enabled` flags if needed. Approved service descriptions, process, differentiators, stories, reviews and FAQ answers are deliberately not drafted as public facts.

## Publication gates

| Section | Current visibility | Required before publication |
| --- | --- | --- |
| Hero | Visible, typographic fallback | Approved landscape/mobile wedding photos to replace fallback |
| About | Visible, typographic fallback | Client copy review and approved portrait |
| Services | Hidden | Approved service list/descriptions; optional service images |
| How it works | Hidden | Confirmation of all three proposed steps and their descriptions |
| Why Apex | Hidden | Verified differentiators and optional supporting image |
| Gallery | Hidden | Distinct approved/licensed images with alt text and provenance |
| Success stories | Hidden | Genuine stories, approved photos and permission to publish |
| Testimonials | Hidden | Genuine quotes/attribution and permission to publish |
| FAQ | Hidden | Client-supported answers; five unpublished proposals are in `docs/content-drafts.md` |
| Closing CTA | Visible | Client copy review; WhatsApp appears only after a valid verified number is configured |

Collection sections need `enabled: true`, `approved: true` and nonempty `items`. Stories/reviews also need `consent: true`. Images must have `approved: true`, local `src`, meaningful `alt`, positive width/height and a `provenance` reference. Flags are editorial safeguards, not a substitute for reviewing actual permissions. Do not publish by toggling flags alone.

## Image delivery requirements

No photographs were available in the workspace. No stock, generated, hotlinked or simulated wedding photography has been added. Both visible fallbacks are restrained typography and ornament; they are not representations of real couples. The gallery is hidden rather than filled with repeated placeholders.

| Slot | Suggested dimensions | Composition |
| --- | --- | --- |
| Hero landscape | 2400 × 1500 | Authentic Maharashtrian wedding moment; subjects toward the right, quiet space on the left for text |
| Hero mobile | 900 × 1200 | Alternate crop of the same moment, preserving faces beneath the text overlay |
| About portrait | 1000 × 1250 | Wedding portrait or cultural detail; subject framed away from edges |
| Each service image | 900 × 600 | Distinct image relevant to the confirmed service |
| Why Apex supporting image | 1200 × 900 | Contextual wedding detail or portrait |
| Gallery (at least four distinct images) | 1000px minimum width | Ceremony, bride/groom portrait, mandap and cultural detail; distinct source photos, not alternate crops of one image |

Supply optimized WebP or AVIF. Suggested budgets: desktop hero under 300KB, mobile hero under 180KB, below-fold photos under 150KB each where visual quality allows. Keep originals outside the shipped public folder. Confirm usage rights, consent for identifiable people, attribution requirements, and a meaningful alt description for each photo. Gallery framing explicitly identifies editorial/illustrative imagery rather than suggesting these are Apex client weddings.

Put optimized photos in `public/images/home/` and configure paths such as `images/home/hero-desktop.webp` (relative to `public/`, without the `public/` prefix). `assetUrl` automatically applies Vite's deployment base. Set each image's `position` (for example `70% center`) after reviewing its crop. The mobile image has its own source, dimensions and object positioning. Set `credit` wherever attribution is required; include photographer, source and license. Record the approval reference or license/source in `provenance`.

Hero uses eager/high-priority loading and a mobile `<picture>` source. All below-fold images load lazily. Explicit dimensions and fixed-ratio frames reserve layout space. No image request occurs for an empty or unapproved slot. Actual photographic crop, contrast and compression verification remains pending until approved files are supplied.

## Verification and review artifacts

Run `npx playwright test`. The suite covers the Phase 02 library and six homepage widths (360, 390, 768, 1024, 1440, 1920px), metadata, heading hierarchy, CTA destinations/touch targets, hidden sections, scroll targets, navigation, reduced motion, errors and broken asset responses. Separate checks verify publication gates. Homepage screenshots are written to `artifacts/homepage-{width}.png`; they use reduced motion to capture all content consistently.

`npm run build`, `npm run lint` and `npm run typecheck` must pass. Static output retains `.htaccess`. No deployment has been performed. Browser checks cover Chromium; actual photos, real-device testing and live Apache routing still need verification when available.

Phase 03 verification completed: all 15 browser tests passed, as did build, lint and TypeScript. A production Chromium smoke check confirmed the three visible sections, hidden unapproved content, CTA routing, initial HTML metadata, successful font/asset loading and exclusion of the development preview. The temporary production preview server was stopped after checking.

Files added: `src/data/home.ts`, `src/utils/assetUrl.ts`, `src/components/common/HomePhoto.tsx`, `src/components/sections/HomeHero.tsx`, `HomeIntroduction.tsx`, `HomeApprovedSections.tsx`, `HomeFinalCta.tsx`, `tests/home.spec.ts`, this handoff, and six homepage screenshots under `artifacts/`. Files updated: homepage page, global stylesheet, Vite configuration, TypeScript configuration, existing route test and README. Existing internal pages, client configuration and Hostinger rewrite rules were preserved.

# Phase 05 content audit and handoff

Phase 06 update: the inspiration gallery and imagery have now been integrated under the explicit Phase 06 authorization. This document records the earlier content-only phase. Current photographic sources, illustration disclosures and review status are in [visual-assets.md](visual-assets.md). Business claims and customer-material sections remain gated.

## Audit findings

Reviewed the homepage, all four internal pages, configuration, all shared catalogues, hidden section implementations, local assets, and the Phase 03/04 handoff documents. The workspace contains project code, open-source fonts/licenses and development screenshots. It contains no client-supplied business document, approved service catalogue, real customer material, logo or wedding photography. The Phase 05 brief supplies no new business facts beyond the existing project scope/name.

| Content area | Finding | Action |
| --- | --- | --- |
| Business identity | Name available; official logo/contact channels absent | Preserve text wordmark; retain empty contact values |
| Home/About editorial | Existing visible review copy; no documented final sign-off | Preserve layouts/copy; prepare concise alternatives separately |
| Philosophy/approach | Configurable hidden blocks, empty business content | Prepare review copy without asserting company policy |
| Services | Shared catalogue empty/unapproved | Keep shared source and existing layout/enquiry functionality; no invented offerings |
| Process | Three proposed steps, not confirmed | Keep hidden; retain optional reflection content on internal page |
| Differentiators | No verified strengths supplied | Keep hidden rather than convert aspirations into claims |
| Stories/testimonials | Empty and lacking contributor permissions | Add per-entry approval checks; keep production sections hidden |
| Gallery | Empty; previous grid lacked lightbox and natural aspect ratios | Add reusable mixed-orientation grid and accessible native dialog; no photography integrated |
| FAQ | Shared catalogue empty; four review questions duplicated in Home configuration | Consolidate five answer proposals in review pack; remove unused duplicate Home question list |
| CTA wording | Different labels distinguish contact navigation, enquiries and service exploration | Preserve intentional context; homepage service enquiry now carries the shared approved service ID |
| Handoff documents | Phase-specific statements can be mistaken for current state | Mark older statements as historical and link current audit/checklist |

There is no newly approved business content to integrate. The implementation work is complete; a fully populated public business site is blocked on client evidence/approvals. Existing visible Phase 03/04 editorial content is not treated as approval of new drafts. No new claim-dependent section has been enabled, and hidden sections return no wrapper/spacing.

## Content review materials

- [Content drafts](content-drafts.md): hero, introduction, About, philosophy, matrimonial-assistance framing, family-oriented approach, CTAs and five FAQ proposals. Explicitly unpublished; not imported by the application.
- [Client checklist](client-content-checklist.md): availability/approval status, required evidence and destination for every client item.
- [Internal pages handoff](internal-pages.md): existing shared catalogue, process, contact and approval configuration.

Approved services and FAQs continue to use one catalogue each. The existing workflow is shared across Home and How It Works. No fake plans, prices, family names, photos, ratings, verification checks, member counts, guarantees, dates or business history have been inserted.

## Stories and testimonials

Success story items now support `title`, `names: string[]`, `story`, approved `image`, optional ISO `weddingDate`, `approved` and `consent`. Both section and entry approval plus consent are required. At least two nonblank approved names, a nonblank title/description and an approved image are required to render. Optional invalid dates are omitted rather than guessed; valid dates use a semantic `<time>` element with an explicit UTC formatting context.

Testimonials require nonblank exact quote/attribution, entry approval and publishing consent, in addition to section-level visibility/approval. No rating field or invented contributor data is added. Existing development-only placeholder specimens remain confined to `/design-system`; production story/testimonial sections cannot render those specimen fallbacks through their publication gates.

## Gallery structure (no Phase 06 photography integration)

`WeddingGallery` accepts the existing approved image shape with optional `assetId` (same ID for alternate crops) and `fullSrc` (local optimized lightbox rendition). Source paths remain relative to `public/` and use the Vite base. Landscape and portrait frames use actual supplied dimensions. Thumbnails load lazily and reserve aspect-ratio space.

Images must pass the existing image approval/provenance gate. Duplicate normalized source paths and repeated asset IDs are removed. Use stable asset IDs to prevent alternate crops of the same photograph being mistaken for distinct gallery photos. Rights and provenance still require human review.

The native modal dialog provides focus containment; Escape, close button and backdrop close restore focus to the originating thumbnail. Arrow keys move between photos with wraparound; Home/End jump to first/last. Previous/next controls have accessible labels and touch targets. The caption, credit and current position are announced. Page scrolling is restored on close/unmount. A single image hides unnecessary navigation; an empty approved collection renders nothing. Reduced motion disables thumbnail zoom.

No external photo hotlinks, generated wedding graphics or new photo dependencies were added. Browser tests use intercepted geometric fixtures that are explicitly not wedding photos and are not copied to `public/` or the production build. Actual image selection/optimization/integration remains Phase 06 and needs explicit authorization.

## Verification and review artifacts

Run `npm run build`, `npm run lint`, `npm run typecheck` and `npx playwright test`. Existing Home/internal/design-system regressions remain intact. New tests exercise publication gates, permissions, optional dates, mixed orientations, duplicate removal, lightbox keyboard/focus/scroll behaviour and homepage service-specific enquiries.

Current page screenshots are refreshed by the regression suite under `artifacts/`. Gallery fixture screenshots use filenames containing `fixture` so they cannot be mistaken for integrated client imagery. The development preview is available after `npm run dev` at `http://127.0.0.1:5173/`. No live deployment is included; no backend or later phase has been started.

Final verification: production build, ESLint and TypeScript passed; all 56 Chromium tests passed across the requested widths. Production smoke checks passed for Home and all four internal routes, hidden unapproved sections, absence of an empty gallery/modal, fonts/assets, disabled unconfigured WhatsApp submission and the Apache artifact. Draft-pack phrases and browser fixture content were checked to be absent from production JavaScript. Temporary preview servers were stopped.

## Created and modified files

Added: `src/components/ui/WeddingGallery.tsx`, `src/utils/publication.ts`, `tests/content-gallery.spec.ts`, `docs/content-drafts.md`, `docs/client-content-checklist.md`, this audit, and gallery fixture screenshots at `artifacts/phase05-gallery-fixture-{390,1440}.png`.

Modified: `src/data/home.ts` (image/story/testimonial shapes and duplicate question removal), `src/components/ui/Cards.tsx` (approved names/date rendering), `src/components/sections/HomeApprovedSections.tsx` (lightbox, publication filters and service enquiry destinations), `src/styles/global.css` (gallery/customer layouts; obsolete grid removed), `tests/approved-components.spec.ts` (homepage enquiry context), README and both earlier content handoffs. Current Home/internal screenshots were regenerated. No dependency, contact value, actual service, customer record or photograph was added.

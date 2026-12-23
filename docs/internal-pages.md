# Phase 04: internal pages handoff

Phase 05 note: the shared catalogue and internal-page layouts remain in place. Current content review, stronger customer-material permission gates and gallery infrastructure are documented in the [Phase 05 audit](phase05-content-audit.md).

The About, Services, How It Works and Contact routes now have responsive editorial layouts using the existing burgundy/ivory/gold tokens. The homepage design is preserved. No Phase 05 work, backend, database, profiles, authentication, matchmaking, admin, enquiry storage or form delivery service has been added.

## Content ownership and editorial approval

| Source | Purpose |
| --- | --- |
| `src/data/pages.ts` | Internal page copy, metadata, image slots and visibility/approval flags |
| `src/data/services.ts` | One approved service catalogue shared by homepage, services listing and service enquiry context |
| `src/data/faqs.ts` | One FAQ catalogue shared by homepage and internal pages, with per-answer approval |
| `src/data/home.ts` | Existing shared proposed process and homepage content |
| `src/config/client.ts` | Business name, logo, phone, WhatsApp, email, address, opening hours, verified map and social links |

Visible editorial language is draft copy for client review. It frames Maharashtrian traditions and personal reflection; it does not supply founder details, company dates, experience, credentials, achievements or service promises. About philosophy, approach and values stay hidden until enabled, approved and populated. General preparation prompts on How It Works are explicitly optional reflection, not company requirements or a confirmed consultation flow.

No visible page contains raw sample customer information, dummy pricing, lorem ipsum, empty image slots or “undefined” values. Where contact/service information is unavailable, a concise public-facing availability message is shown. Photos are omitted and layouts adapt to text; no simulated wedding imagery is used.

## Page structure

- **About:** Compact beige hero, editorial introduction, cultural perspective, configurable philosophy/approach/values, optional approved portrait and contact CTA.
- **Services:** Compact burgundy hero, introduction, approval-gated catalogue, section anchor navigation, alternating approved image/text layouts, benefit lists, service-specific enquiry links, approved FAQ area and enquiry CTA. When the catalogue is empty, only general editorial introduction and a clear availability message are shown.
- **How It Works:** Compact hero, preparation introduction, approval-gated zigzag timeline (vertical on mobile), optional reflection prompts, hidden client information requirements, approved FAQs and consultation-enquiry CTA. No registration or automatic matching is implied.
- **Contact:** Introduction, configured contact channels/hours, optional approved image, enquiry form and verified Google Maps embed when supplied. Missing channels and location are not invented.

Shared components: InnerPageHero, PageBreadcrumb, EditorialContentSection, ImageTextSection, PageCTA, ContactInformation, SectionNavigation, ServiceListing, ProcessTimeline, PageFaq and EnquiryForm. Existing Container, typography, buttons, controls, Accordion, HomePhoto, motion presets and Reveal are reused.

## Publishing approved content

Services require `enabled: true`, `approved: true` and complete items in `servicesContent`. Each item has a unique lowercase hyphenated `id`, `title`, `description`, optional approved `image`, `benefits` array and `enquiryMessage`. The catalogue drives both public surfaces. Services anchor at `service-{id}`. Enquiry links use `/contact?service={id}`; only a published matching service can prefill the enquiry message. Unrecognized URL values are ignored. Do not put personal data in enquiry query strings.

Confirm the three draft steps in `homeContent.process` before enabling/approving the shared workflow. The requirements array in `pageContent.howItWorks` remains empty and hidden until the client specifies what information is actually required.

FAQ publication requires the shared catalogue to be enabled/approved and the individual item to be approved. Put appropriate approved IDs in the services/process `faqIds` arrays. These default to empty so no unrelated answers appear. The homepage consumes the same approved FAQ source.

Images follow the established HomeImage shape: local public-relative WebP/AVIF path, meaningful alt text, width, height, approved flag and permission/license provenance. Add `credit` wherever attribution is required. About and Contact image slots remain null. No new photography was available; actual photographic crops, compression and contrast must be checked after delivery. Follow the [homepage image requirements](homepage-content.md).

## Contact form behaviour

The form contains Full Name, Mobile Number, optional Email Address, Enquiry Message and a required consent checkbox. It validates on blur and, when WhatsApp is configured, on submit. Errors are associated with their controls, announced through accessible messages and the first invalid control receives focus on submit.

Validation requires a 2–100 character name, a formatted phone containing 7–15 digits, a valid email if supplied, a 10–2,000 character message and explicit consent. Browser autocomplete is supported. No values are persisted to local/session storage, written to a database or posted to a server.

Configure `clientConfig.whatsapp` only after verifying the business number, using international digits without `+` or formatting (7–15 digits, first digit nonzero). The submission button stays disabled and an explanatory message appears while the number is absent/invalid. Editable controls remain available to demonstrate validation. There is no simulated successful submission.

With a verified configured number, submit validates, builds a `https://wa.me/{number}?text={encoded message}` URL and navigates to WhatsApp in the same tab. The visitor must review/send in WhatsApp; opening the app does not mean an enquiry has been received. Consent explains that data will be shared through WhatsApp. Blank optional email lines are omitted; Unicode, ampersands, plus signs and newlines are encoded. No analytics/logging of enquiry details is implemented.

Configure the verified phone/email/address independently. Opening hours use `{ days, hours }[]` without assumed schedules. Map configuration accepts only HTTPS Google Maps embed URLs on `www.google.com` or `maps.google.com`; the location itself must be verified by the client before configuration. No map request occurs while it is unconfigured. The iframe is titled, lazy loaded and responsive.

## Static SEO and hosting

Every internal page has a unique title/description and one H1. Metadata updates on browser navigation. The build also emits `dist/{about,services,how-it-works,contact}/index.html` with page-specific initial head metadata; all entries load the same static React app. No server runtime is needed. `.htaccess` serves existing files/directories and retains the SPA fallback for other routes. Apache may normalize real directory paths to trailing slashes. Asset URLs remain compatible with the configured Vite base. No domain, address or structured business claims were fabricated.

Upload the complete contents of `dist/`, including the generated page folders and `.htaccess`. Live Apache routing still requires checking on the actual hosting account.

## Verification

```sh
npm run build
npm run lint
npm run typecheck
npx playwright test
```

The browser suite checks every internal page at 360, 390, 768, 1024, 1440 and 1920px. It checks overflow, hero height, metadata, heading hierarchy, breadcrumbs, route indicators, mobile menu/scroll locking, touch sizes, missing channel visibility, console errors and failed asset responses. Browser-only intercepted fixtures test approved service imagery/alternating layouts/anchors/prefill, approved timeline desktop/mobile geometry, FAQ approval filtering, configured contact fields/hours/map, form error focus and consent-gated WhatsApp navigation. Fixture addresses/numbers/content are never written into production configuration, and external WhatsApp/map destinations are intercepted rather than contacted.

Desktop/mobile screenshots: `artifacts/{about,services,howItWorks,contact}-{1440,390}.png`. Existing homepage and design-system checks remain part of the regression suite. Tests use Chromium; real devices and other browser engines are not covered. Actual company content, photos and a real business WhatsApp delivery check remain pending client input.

Final Phase 04 results: build, ESLint and TypeScript all passed; the complete 46-test Chromium regression suite passed. Production smoke checks confirmed the four direct routes, unique initial metadata, successful font/assets, Apache artifact, development-route exclusion, contrasting dark-hero breadcrumbs and disabled unconfigured submission. Temporary preview servers were stopped after checking. There are no known remaining build/type/lint failures.

## Files

Added shared page/section components in `src/components/{common,sections}`, `src/data/{pages,services,faqs}.ts`, `src/hooks/usePageMeta.ts`, `src/utils/enquiry.ts`, `tests/{internal-pages,approved-components}.spec.ts`, this document and eight internal-page screenshots. Updated all four page components, client configuration, global CSS, Vite build configuration and README. Homepage data/service/FAQ imports now use shared sources; the homepage layout and visible copy are unchanged.

## Remaining client inputs

Verified phone, WhatsApp number, email, office address, opening hours, Google Maps embed URL, logo/favicon, approved photographs, About philosophy/approach/values, approved services/benefits/enquiry text, confirmed process, actual information requirements and verified FAQ answers. Until supplied, related sections stay hidden and WhatsApp submission stays disabled. Phase 05 content requirements are tracked in the [client checklist](client-content-checklist.md).

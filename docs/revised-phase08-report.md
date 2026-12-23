# Revised Phase 08 completion report

Revised Phase 08 is complete as a static frontend implementation. Phase 09 has not started. Business contact activation, final language/field approval and verification against the actual handwritten reference remain pending client input.

## Delivered

- English and Marathi throughout the public website, including navigation, headings/body copy, CTAs, gallery, forms/errors, accessibility labels, metadata and 404. The development design preview is localized too. There are 451 shared translation entries.
- Marathi as the fresh default; desktop/mobile English | मराठी controls, instant switching, HTML lang updates and a persistent language preference. Form inputs/photo remain intact when switching.
- `/enquiry`: seven-step React Hook Form/Zod biodata preparation, conditional marital/occupation fields, adult DOB validation, optional sensitive details, local photo preview/removal/replacement, declaration/date/typed acknowledgement, editable final preview and confirmed reset.
- Local English/Marathi PDF download with the selected language, applicable biodata, photo, family information, expectations and declaration. Native canvas text shaping uses the existing local Noto Sans Devanagari font; long answers paginate without being cut off.
- A short generic WhatsApp enquiry with separate explicit consent and manual-PDF-attachment instructions. No biodata, photo or PDF enters the URL. Production WhatsApp stays disabled until the business number is supplied and verified.
- Existing simple general Contact form retained. Matrimonial enquiry CTAs lead to `/enquiry`; ordinary Contact links remain `/contact`. Existing approval gates, imagery, optimized responsive images and motion remain in place.

The [field inventory and requirements audit](matrimonial-form-requirements.md) records every field from the typed brief, required/optional proposals, conditional behaviour, privacy, limits and unconfirmed handwritten requirements. It does not claim to have read an unavailable handwritten document.

## Validation

| Check | Result |
| --- | --- |
| `npm run build` | Passed, no build warnings; six static route entries including `/enquiry`, assets and Apache fallback emitted. |
| `npm run lint` | Passed with zero warnings. |
| `npm run typecheck` | Passed. |
| Browser suite | **121 passed**, zero failed/skipped/flaky. Includes all earlier 100 cases (including the original 78) plus 21 bilingual/biodata tests. |
| Responsive localization | All public routes plus 404 at 360, 390, 768, 1024, 1440 and 1920px in both languages; no horizontal overflow. |
| Full form | All seven steps at 390/1440px, English/Marathi; conditional fields, optional values, underage rejection, local photo type/size checks, replace/remove, input preservation, declaration/acknowledgement, final preview and reset. |
| PDF | Both languages downloaded and visually reviewed from extracted page images. A separate 1,200-character unbroken-answer test verifies page bounds. |
| Privacy/handoff | Only the language key persisted; no external requests during biodata/PDF preparation in the browser tests. Mocked WhatsApp requires consent and contains no applicant fields. |
| Production smoke | 28 route/language/viewport combinations; six pages plus 404 at mobile/desktop sizes, language preservation, missing-contact guards, no overflow, both production PDF exports, static enquiry entry and `.htaccess` passed. |

Existing regression cases were retained with changed enquiry destinations, explicit English test preference and language-only storage expectations. Header checks now target `.site-header` precisely because the gallery has its own semantic header. No business approval checks were relaxed.

Full results: [browser JSON](../artifacts/revised-phase08-browser-results.json), [production smoke JSON](../artifacts/revised-phase08-production-smoke.json). Repeat the production smoke against a running built preview with `node scripts/smoke-revised-phase08.mjs`.

## All seven step screenshots

All fields shown use **fictional automated test fixtures**, not real applicants or client information. Screenshots were captured at 390px and 1440px in both languages.

| Step | English desktop | Marathi desktop | English mobile | Marathi mobile |
| --- | --- | --- | --- | --- |
| 1 Basic information | [View](../artifacts/revised-phase08-step-1-en-1440.png) | [View](../artifacts/revised-phase08-step-1-mr-1440.png) | [View](../artifacts/revised-phase08-step-1-en-390.png) | [View](../artifacts/revised-phase08-step-1-mr-390.png) |
| 2 Marital status | [View](../artifacts/revised-phase08-step-2-en-1440.png) | [View](../artifacts/revised-phase08-step-2-mr-1440.png) | [View](../artifacts/revised-phase08-step-2-en-390.png) | [View](../artifacts/revised-phase08-step-2-mr-390.png) |
| 3 Personal information | [View](../artifacts/revised-phase08-step-3-en-1440.png) | [View](../artifacts/revised-phase08-step-3-mr-1440.png) | [View](../artifacts/revised-phase08-step-3-en-390.png) | [View](../artifacts/revised-phase08-step-3-mr-390.png) |
| 4 Horoscope | [View](../artifacts/revised-phase08-step-4-en-1440.png) | [View](../artifacts/revised-phase08-step-4-mr-1440.png) | [View](../artifacts/revised-phase08-step-4-en-390.png) | [View](../artifacts/revised-phase08-step-4-mr-390.png) |
| 5 Occupation/residence | [View](../artifacts/revised-phase08-step-5-en-1440.png) | [View](../artifacts/revised-phase08-step-5-mr-1440.png) | [View](../artifacts/revised-phase08-step-5-en-390.png) | [View](../artifacts/revised-phase08-step-5-mr-390.png) |
| 6 Family/expectations | [View](../artifacts/revised-phase08-step-6-en-1440.png) | [View](../artifacts/revised-phase08-step-6-mr-1440.png) | [View](../artifacts/revised-phase08-step-6-en-390.png) | [View](../artifacts/revised-phase08-step-6-mr-390.png) |
| 7 Photo/declaration | [View](../artifacts/revised-phase08-step-7-en-1440.png) | [View](../artifacts/revised-phase08-step-7-mr-1440.png) | [View](../artifacts/revised-phase08-step-7-en-390.png) | [View](../artifacts/revised-phase08-step-7-mr-390.png) |

Production-page screenshots: `artifacts/revised-phase08-{home,about,services,how-it-works,contact,enquiry}-{en,mr}-{390,1440}.png`.

Representative [Marathi homepage desktop](../artifacts/revised-phase08-home-mr-1440.png), [Marathi enquiry mobile](../artifacts/revised-phase08-enquiry-mr-390.png), [English enquiry desktop](../artifacts/revised-phase08-enquiry-en-1440.png).

## PDF samples — test data only

- [English biodata sample](../artifacts/apex-biodata-test-only-en.pdf)
- [Marathi biodata sample](../artifacts/apex-biodata-test-only-mr.pdf)
- [English rendered page](../artifacts/apex-biodata-test-only-en-page1.jpg) / [Marathi rendered page](../artifacts/apex-biodata-test-only-mr-page1.jpg)

Samples identify fictional applicants and use a flat geometric photo fixture. They are not published under `public/` or included in the production site. The PDF is image-based for accurate Devanagari shaping; text is not selectable/searchable/tagged. The semantic HTML review remains the accessible alternative. Free-text entries retain their original language/content, with outer whitespace trimmed; labels/options follow the selected language.

## Created and modified files

Created:

- `src/i18n/context.ts`, `useLanguage.ts`, `LanguageProvider.tsx`, `en.ts`, `mr.ts`, `translations.tsv`.
- `src/components/common/LanguageSwitcher.tsx`.
- `src/pages/Enquiry/Enquiry.tsx`, `src/data/biodata.ts`, `src/utils/biodataPdf.ts`.
- `scripts/build-translations.mjs`, `scripts/smoke-revised-phase08.mjs`.
- `tests/bilingual-biodata.spec.ts`.
- `docs/matrimonial-form-requirements.md`, this report and generated test/screenshot/PDF artifacts.

Modified:

- Existing public page/layout/common/section/UI components for translated text and accessibility labels; Header for the language selector; NotFound for a localized real 404 message; shared enquiry controls for localized handoffs.
- `src/App.tsx`, `src/main.tsx`, `src/hooks/usePageMeta.ts`, `src/styles/global.css`, `src/data/home.ts`, `src/data/pages.ts`, `src/utils/enquiry.ts`.
- `vite.config.ts`, `index.html`, `package.json`, `package-lock.json`, `playwright.config.ts`, existing regression tests, `.gitignore`, README and client handoff documentation.

No wedding-image source/public asset was replaced. Local font binaries match the existing optimized assets. New direct dependencies: `react-hook-form` 7.94.0, `zod` 4.6.7, `@hookform/resolvers` 7.0.25 and `jspdf` 4.2.1. Localization uses the allowed equivalent lightweight React-context architecture rather than adding another framework dependency.

## Performance and remaining client items

The initial app is split into app, React and Motion chunks (about 181.6 kB combined gzip plus the small runtime). The form route is loaded on demand (42.34 kB gzip), and PDF dependencies load on export. No chunk-size warnings remain. Existing image optimization, reduced motion and scroll restoration checks continue to pass. These are local Chromium checks, not field performance measurements or a real-device/cross-browser certification.

Pending: actual handwritten reference; final required/optional field choices and limits; any confirmed document requirements; Marathi/English copy review; official logo; verified phone/WhatsApp/email/address/hours/maps/social details; approved services/process and genuine customer content. WhatsApp activation and live-device/Hostinger validation need that information. No known failing local functional check remains, and Phase 09 has not started.

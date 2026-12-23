# Phase 08: contact and enquiry integration

Phase 08 implementation is complete. Production activation of business contact methods remains pending verified client information. No backend, storage, authentication, tracking script or new dependency was introduced. Phase 09 has not started.

## Audit

The existing contact form already supported consent, field errors and a WhatsApp handoff, but accepted generic international mobile numbers. It had no approved-service selector or duplicate-handoff guard. WhatsApp number validation was repeated in the floating button and homepage CTA; those actions lacked enquiry context. The floating button had no collision handling. Telephone/email links existed but bypassed shared URL guards. An optional Maps embed existed; directions and analytics readiness were missing.

Header/footer/homepage enquiry CTAs and service links were valid internal routes and remain in place. The consultation CTA now carries `?context=consultation`. No approved services or verified business contact channels were found in the workspace or briefs. Production configuration remains unpopulated.

## Single contact configuration

Edit only `src/config/client.ts` with verified, client-approved details:

| Field | Format / activation |
| --- | --- |
| `phone` | Public international telephone number, preferably with leading `+`. Spaces, parentheses and hyphens are normalized for `tel:`. |
| `whatsapp` | Verified business WhatsApp number, country code plus digits, no `+`, spaces or punctuation. Syntactic validation is not evidence that the number belongs to the business. |
| `email` | Approved public email address. Invalid values or URL/query injection are rejected. |
| `officeAddress` | Approved public address as plain text. |
| `openingHours` | Confirmed `{ days, hours }` entries. No assumed hours. |
| `googleMapsUrl` | Verified HTTPS Google Maps place/directions URL or `maps.app.goo.gl` short link. Other hosts, credentials and nonstandard ports are rejected. |
| `googleMapsEmbedUrl` | Optional approved HTTPS Google Maps embed URL; iframe remains lazy-loaded. Leave null if an embed is not approved. |
| `socialLinks` | Official labels and HTTPS profile URLs, after client verification. |

All contact values remain null/empty in the delivered production configuration. Never copy automated test fixtures into these fields. Updating the static configuration requires rebuilding and redeploying `dist/`.

Services remain centralized in `src/data/services.ts`. Only the enabled, approved, published catalogue supplies service IDs, selector options, enquiry text and service CTAs. Do not use the contact implementation to imply a new offering, package or price.

## Enquiry flow

1. Internal CTAs lead to Contact. Published service CTAs carry `?service=<approved-id>` and preselect that service. Unknown IDs are ignored; form submissions also reject tampered service values.
2. The form collects full name, Indian mobile number, optional email, optional approved service, enquiry message and consent.
3. Blur and submission validation show accessible errors. Submission focuses the first invalid field after rendering. Pointer submission avoids a blur-induced layout movement before the click is processed; keyboard submission retains normal operation.
4. After validation and consent, the website navigates to the official `https://wa.me/<number>?text=<encoded-message>` URL in the same tab. There is no simulated submission receipt.
5. Users must review and send the message in WhatsApp. A prepared handoff cannot confirm delivery. A synchronous lock blocks repeated submit events; the action stays disabled after handoff unless a field is edited or the user explicitly chooses Prepare another enquiry. Full page reloads create a new, empty in-memory form.

Changing the selected service replaces only a blank message or an existing service template; a personally edited message is preserved. Name/email/message whitespace is trimmed in the handoff; mobile numbers are normalized to `+91` followed by ten digits. Personal fields are never placed in the website's own query parameters.

## WhatsApp templates

`src/utils/enquiry.ts` is the only URL/template utility. Templates contain no assumed business guarantees or service claims:

| Context | Message |
| --- | --- |
| General | Hello Apex Matrimony, I would like to make an enquiry. |
| Homepage | Hello Apex Matrimony, I visited your website and would like to know more. |
| Matrimonial service | Hello Apex Matrimony, I would like information about your matrimonial services. |
| Consultation | Hello Apex Matrimony, I would like to enquire about a consultation. |
| Contact form | Matrimony enquiry, context line, optional approved service title, trimmed full name, normalized mobile, optional email, then the trimmed message. |

`contextWhatsappUrl` supports the four direct enquiry contexts and an optional approved service title. `enquiryWhatsappUrl` validates form values before formatting the contact-form handoff. `encodeURIComponent` handles line breaks, ampersands, plus signs and Marathi text. Missing/invalid business numbers return null; corresponding actions are hidden or disabled.

## Validation

- Name: 2-100 characters after trimming.
- Mobile: ten digits beginning with 6, 7, 8 or 9; optional `+91` prefix. One space/hyphen after the prefix and between the two five-digit groups is accepted. Leading domestic `0`, bare `91` prefixes, foreign numbers, letters and incorrect lengths are rejected. Normalized output is `+91` plus ten digits.
- Email: optional; if supplied, trimmed, structurally valid and at most 254 characters.
- Service: optional; must match a currently published catalogue ID when selected. An empty choice means general enquiry.
- Message: 10-2,000 characters after trimming.
- Consent: required before any form handoff.

Labels, required state, error IDs, aria-invalid, descriptions, alerts and keyboard focus are preserved. The website does not store enquiry values in localStorage, sessionStorage, cookies or a database. No personal values go into analytics.

## Contact controls and location

Contact and footer use shared telephone/email URL guards and click tracking hooks. Contact provides a contextual WhatsApp action and a verified directions link when configured. Existing lazy map embedding remains optional.

At widths below 1024px, configured telephone/WhatsApp channels appear in a compact Quick contact bar alongside the internal Enquire link. If neither channel is available, the bar and its reserved space are absent. Email-only configuration does not create a bar. Desktop retains a branded floating WhatsApp action rather than a second action bar.

CSS includes safe-area offsets and mobile footer clearance. IntersectionObservers hide supplemental controls near the enquiry form, footer or existing main controls in the bottom 100px strip. Navigation/gallery state also hides them. This avoids overlap with primary controls; no scroll polling is used. The floating entrance respects reduced motion. Contact controls do not display during the initial collision measurement.

## Optional analytics

`src/config/analytics.ts` defaults to `enabled: false` and `handler: null`. No tracking library, ID, cookie, network transport, Google Analytics or Meta Pixel is installed. After explicit client approval and provider/privacy review, an approved handler can be supplied and enabled. Exceptions from the handler are isolated from enquiry behaviour.

| Event | Trigger |
| --- | --- |
| `whatsapp_click` | Direct WhatsApp link activation, excluding form handoff. |
| `phone_click` | Telephone link activation. |
| `email_click` | Email link activation. |
| `enquiry_handoff` | Valid, consented form handoff initiation, once per guarded attempt. Does not mean sent or received. |
| `service_enquiry_click` | Published service enquiry CTA activation. |
| `directions_click` | Verified directions link activation. |

The exact payload is `{ name, source }`. Source is a fixed enum: contact, footer, homepage, floating, mobile_bar, services or form. No dynamic service IDs, query parameters, URLs, names, telephone numbers, email addresses or message content are included. Do not enrich the handler with personal data or install tracking without approval.

## Production activation checklist and pending client requirements

- Obtain and verify the public telephone and WhatsApp numbers, enquiry email, office address, hours, Google Maps link and optional embed approval, and official social URLs.
- Obtain the approved service catalogue and consultation wording/process. Do not enable content gates using fixtures or technical completion as evidence.
- Confirm public privacy/consent wording and business responsibility for handling WhatsApp enquiries.
- Populate only approved values in the centralized configuration. Confirm ownership and WhatsApp availability on the actual business account; code checks syntax only.
- Rebuild, lint and typecheck. Upload the complete static `dist/` output, including `.htaccess`.
- Verify click-to-call/email on actual devices, WhatsApp Web/mobile handoff and manual sending, directions and any approved lazy embed on the deployed site.
- Keep analytics disabled until actual provider details, privacy decisions and explicit approval are supplied.

The technical implementation is ready; real WhatsApp sending, calling and directions cannot be verified against a business account/location until those details are supplied. Browser automation intercepts all mocked WhatsApp requests and does not contact invented recipients. Real mobile devices, Safari/Firefox and deployed Hostinger routing remain outside this local Chromium verification.

## Files and verification artifacts

Created: `src/config/analytics.ts`, `src/utils/analytics.ts`, `src/components/common/ContactActions.tsx`, `tests/enquiry-integration.spec.ts`, this document.

Modified: `src/config/client.ts`, `src/utils/enquiry.ts`, `src/data/pages.ts`, `src/pages/Contact/Contact.tsx`, `src/styles/global.css`; `components/common/WhatsAppButton.tsx`, `components/layout/RootLayout.tsx`, `components/layout/Footer.tsx`, `components/ui/ContactInfo.tsx`; `components/sections/EnquiryForm.tsx`, `ContactInformation.tsx`, `HomeFinalCta.tsx`, `HomeApprovedSections.tsx`, `ServiceListing.tsx`; `tests/internal-pages.spec.ts`, `tests/motion-interactions.spec.ts`; README and the client checklist. No image assets or package dependencies were changed.

The 78 existing regression cases are retained. Their generic mobile fixture/error expectation and consultation destination assertion were updated to match the new Indian validation/context requirements. Twenty-two additional cases cover six widths in normal/reduced motion, invalid inputs, missing/partial configuration, URL encoding, service preselection/tampering, consent, duplicate prevention, actual analytics wiring and consultation context.

Production screenshots with real unconfigured contact state: `artifacts/phase08-contact-{390,1440}.png`. Mock-enabled demonstrations are explicitly named `phase08-contact-fixture-{390,1440}.png` and `phase08-actions-fixture-{390,1440}.png`; they do not represent client information. Automated results: `artifacts/phase08-test-results.json`; built-site smoke: `artifacts/phase08-production-smoke.json`.

## Final verification results

| Check | Result |
| --- | --- |
| Production build | Passed; static route HTML, responsive assets and `.htaccess` emitted. |
| ESLint | Passed, zero warnings. |
| TypeScript | Passed. |
| Browser regression suite | 100 passed: all 78 existing cases plus 22 enquiry cases; zero failed, skipped or flaky. |
| Responsive coverage | 360, 390, 768, 1024, 1440 and 1920px, normal and reduced motion. |
| Form/WhatsApp | Indian valid/invalid inputs, optional email, trimming, consent, first-error focus, service selection, tampered IDs, Marathi/special-character encoding, duplicate prevention and consultation context passed. All test destinations intercepted. |
| Analytics | Default disabled state, six event definitions, rendered link/form wiring, fixed payload shape and handler exception isolation passed. |
| Production smoke | 20 combinations across five routes, two widths and two motion preferences; missing-channel gates, disabled handoff, mobile validation, unknown service/context, no stored data and Apache output passed; no browser errors. |
| Visual review | Production desktop Contact and mocked mobile contact-action screenshots reviewed. Production contains no test contact details. |

Final production JS: 492.22 kB / 157.55 kB gzip. CSS: 49.03 kB / 10.14 kB gzip. No dependencies were added. The temporary production preview and test-owned development server were stopped after verification. Reopen locally with `npm run dev`; use the URL Vite prints. No known failing Phase 08 functional checks remain. Business-channel activation remains pending the verified information and device/deployment checks listed above.

## Revised Phase 08 supplement

The bilingual `/enquiry` biodata flow supersedes the basic form as the primary matrimonial enquiry destination. The original simple Contact flow described above remains available for general enquiries. Only the language preference is now stored; no personal data is persisted. See [revised requirements](matrimonial-form-requirements.md) and [current verification/screenshots](revised-phase08-report.md) for the new dependencies, generic biodata WhatsApp handoff and local PDF behaviour.

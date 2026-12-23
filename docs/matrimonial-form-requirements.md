# Revised Phase 08: matrimonial form requirements

## Source and confirmation status

This inventory transcribes the **typed revised Phase 08 brief** supplied in `a144f3b7-40d0-4966-a22a-48f99de4caff/Pasted text.txt`. No handwritten image or handwritten PDF was supplied with it or identified among the project's client-content documents. A literal handwritten transcription cannot therefore be certified. The field wording, conditional relationships and technical defaults below must be reviewed against the actual handwritten reference when it is supplied.

The brief authorizes implementation of these fields. It does not confirm the business's actual document requirements, service catalogue or consultation process. No such business content was enabled. Documentation-availability questions, divorce certificates and death certificates are **not requested** in the form pending explicit client requirements.

`src/data/biodata.ts` is the field, option, condition and schema source. The proposed required fields are a minimal technical baseline, not a claim that the business mandates them. All sensitive optional fields are labelled optional. This is private preparation of a PDF, not an online membership/profile submission.

## Complete field inventory

| Step | Field | Required / optional | Condition / notes |
| --- | --- | --- | --- |
| 1 | Full Name / संपूर्ण नाव | Required, proposed | 2-100 characters; no English-only name restriction. |
| 1 | Bride or Groom / वधू किंवा वर | Required, proposed | Bride or Groom. |
| 1 | Location / ठिकाण | Required, proposed | Free text, no GPS collection. |
| 1 | Mobile Number / मोबाईल क्रमांक | Required, proposed | Valid ten-digit Indian mobile, optional +91. |
| 1 | Email ID / ई-मेल आयडी | Optional | Valid email if supplied. |
| 2 | Marital status / वैवाहिक स्थिती | Required, proposed | First Marriage, Divorced, Widowed. |
| 2 | Children / अपत्ये | Optional | Divorced/Widowed only; Yes, No, Prefer not to say. |
| 2 | Number of children / अपत्यांची संख्या | Optional | Prior marriage and Children = Yes. |
| 2 | Child custody details / अपत्यांच्या ताब्याविषयी माहिती | Optional, sensitive | Prior marriage and Children = Yes. |
| 2 | Relevant divorce information / घटस्फोटाविषयी संबंधित माहिती | Optional, sensitive | Divorced only; no certificate request. |
| 2 | Spouse death year / दिवंगत जोडीदाराच्या निधनाचे वर्ष | Optional, sensitive | Widowed only. |
| 2 | Spouse death cause / दिवंगत जोडीदाराच्या निधनाचे कारण | Optional, sensitive | Widowed only. |
| 3 | Date of Birth / जन्मतारीख | Required, proposed | Valid calendar date; adult-only check. |
| 3 | Birth Time / जन्मवेळ | Optional | Hidden/excluded when unknown is selected. |
| 3 | Birth Time Unknown / जन्मवेळ माहीत नाही | Optional toggle | No birth time is inferred. |
| 3 | Birth Place / जन्मठिकाण | Optional | Free text. |
| 3 | Complexion / वर्ण | Optional, sensitive | Free text; no ranking, filtering or matching. |
| 3 | Height / उंची | Optional | Centimetres; unit is a technical proposal. |
| 3 | Spectacles / चष्मा | Optional | Yes, No, Unknown, Not applicable. |
| 3 | Vegetarian or Non-Vegetarian / आहार | Optional | Vegetarian, Non-Vegetarian, Other, Unknown, Not applicable. |
| 3 | Habits or addictions / सवयी किंवा व्यसन | Optional, sensitive | Free text. |
| 4 | Zodiac Sign / रास | Optional | Twelve conventional options plus Unknown/Not applicable. |
| 4 | Nakshatra / नक्षत्र | Optional | Twenty-seven conventional options plus Unknown/Not applicable. |
| 4 | Gotra / गोत्र | Optional | Free text; Unknown/Not applicable may be written. |
| 4 | Kuldev / कुलदेव | Optional | Free text; Unknown/Not applicable may be written. |
| 4 | Kuldevi / कुलदेवी | Optional | Free text; Unknown/Not applicable may be written. |
| 5 | Occupation type / व्यवसायाचा प्रकार | Required, proposed | Business, Employment, Other. |
| 5 | Nature of business / व्यवसायाचे स्वरूप | Optional | Business only. |
| 5 | Nature of employment / नोकरीचे स्वरूप | Optional | Employment only. |
| 5 | Designation / पद | Optional | Employment only. |
| 5 | Income details / उत्पन्नाविषयी माहिती | Optional, sensitive | Business/Employment only; free text, no assumed income/currency. |
| 5 | Occupation description / व्यवसाय किंवा नोकरीचे वर्णन | Optional | Two visible lines, up to 400 characters; applies to all occupation types. |
| 5 | Residence / निवास | Optional | Owned house, Rented house, Other, Prefer not to say. |
| 5 | Additional residence information / निवासाविषयी अधिक माहिती | Optional, sensitive | No detailed address required. |
| 5 | Residence description / निवासाचे वर्णन | Optional, sensitive | Two visible lines, up to 400 characters. |
| 6 | Parents' occupation / आई-वडिलांचा व्यवसाय | Optional | Combined free-text field; client to confirm whether separate fields are needed. |
| 6 | Family information / कुटुंबाची माहिती | Optional | Three visible lines. |
| 6 | Information about children / अपत्यांविषयी माहिती | Optional, sensitive | Prior marriage and Children = Yes. |
| 6 | Family background / कौटुंबिक पार्श्वभूमी | Optional | Approximately three visible lines. |
| 6 | Partner expectations / जोडीदाराविषयी अपेक्षा | Optional | Approximately three visible lines; no matching engine. |
| 7 | Photograph / छायाचित्र | Optional | Device selection, local preview, replacement/removal. No upload. |
| 7 | Declaration / घोषणा | Required for review/export | Exact suggested English/Marathi declaration from the brief. |
| 7 | Declaration date / घोषणेची तारीख | Required, proposed | User-entered valid date, not in the future. |
| 7 | Typed name as acknowledgement / मान्यता म्हणून टाईप केलेले नाव | Required for review/export | Must match full name after whitespace/case/NFC normalization. Not a verified digital signature. |
| Review | Explicit sharing consent / माहिती शेअर करण्याची संमती | Required only for WhatsApp | Separate from declaration. Does not send or upload anything automatically. |

Complete preview includes applicable fields, unknown/not-provided states, optional photo, declaration/date and editable sections. Conditional fields remain in temporary form memory for returning to a previous choice, but are excluded from preview and PDF when inapplicable. A reset clears all values and the photo after confirmation.

## Proposed technical validation and limits

- DOB accepts valid dates corresponding to ages 18-120. The lower bound implements the requested adult-only filter; it is not a verification of statutory marriage eligibility or business eligibility. Client policy and any different bounds require confirmation.
- Indian mobile accepts ten digits starting 6-9, optionally prefixed by +91, with a single space/hyphen after the prefix or between five-digit groups. No phone ownership verification is claimed.
- Text fields allow up to 200 characters except full name (100). Long text areas allow 1,200; two-line descriptions allow 400. Lines are visible input rows, not destructive truncation rules.
- Optional height accepts 80-250 cm. Optional children count accepts whole numbers 1-30. Optional death year accepts 1900 through the current year. These are proposed technical bounds, not handwritten facts.
- Photos accept JPEG/PNG/WebP up to 3 MB and up to 6,000 pixels per side. A local canvas creates a preview of at most 1,200 pixels on the longest side and discards source metadata. Invalid type/size/decode errors are localized. Existing valid photos remain until replaced or removed.
- Per-step validation prevents skipping required information. Full validation runs again for export. Previous/Next, final section editing, typed acknowledgement, declaration and reset confirmation are keyboard accessible.

## Unclear or unavailable handwritten requirements

| Item | Status / needed confirmation |
| --- | --- |
| Actual handwritten reference and exact spellings | Not supplied; cannot verify literal transcription. |
| Client-mandated required versus optional fields | Not specified in the typed brief, apart from sensitive data remaining optional. Current required defaults are proposals. |
| Children questions for first-marriage applicants | Conditional scope unclear. Currently shown for divorced/widowed applicants only. |
| Documentation availability | Not confirmed; no field or document request is published. |
| Divorce/death certificate requirements | Not confirmed; no certificate collection/upload is implemented. |
| Height unit, numeric ranges and text limits | Proposed technical choices awaiting client review. |
| Birth-time precision and unknown handling | Minute precision and an unknown toggle are implemented; exact client notation awaits the reference. |
| Horoscope option spellings/custom taxonomy | Conventional choices supplied, with unknown/not applicable. No calculation or verification. |
| Parents' occupations | Combined field; confirm whether mother/father should be separate. |
| Residence categories and description wording | Choices come from the typed brief; any exact handwritten variants remain unverified. |
| Marathi terminology, translations and default language | Implemented per the revised brief; final client language/copy review remains pending. |
| Final privacy/declaration wording | Suggested declarations implemented. Business-specific handling/contact policies need client confirmation. |
| Official logo and verified WhatsApp number | Not supplied. Wordmark retained; WhatsApp sharing remains unavailable in production. |

## Privacy and handoff

Only `apex-language` is stored in localStorage. No applicant data is stored in localStorage, sessionStorage, IndexedDB, cookies, a backend or a database. Form values and photo preview live in component/application memory and disappear on reset or page reload/unmount. PDF export runs locally using native canvas text shaping, the existing local Devanagari font and jsPDF.

The PDF includes the selected language's labels, applicable values, photo, family details, expectations and declaration. Free text is preserved exactly as entered rather than automatically translated. Long text is wrapped and paginated, including over-page answers. The PDF uses rendered page images for reliable Marathi shaping: its text is not selectable/searchable or a tagged accessible PDF. The semantic HTML preview remains available for accessible reading.

The biodata WhatsApp URL contains only a short generic enquiry and manual-attachment statement. It contains no name, mobile, DOB, family details, photo or PDF. The user must download the PDF, open WhatsApp, manually attach the file and send it. No attachment, upload, submission, delivery or receipt is claimed. A verified business number and explicit sharing consent are required to enable that link. Analytics receives only the fixed event/source pair, never biodata.

The separate `/contact` page retains the existing simple general-contact form and channel guards. Its general message handoff is separate from the detailed biodata flow. Enquire Now, approved service enquiry and consultation CTAs lead to `/enquiry`; ordinary Contact links remain `/contact`.

## Localization architecture

A small React context provides `useLanguage`, typed translation lookups and live switching, equivalent to a lightweight localization framework for this static site. `src/i18n/translations.tsv` is the human-editable bilingual source; `node scripts/build-translations.mjs` generates centralized `en.ts` and `mr.ts`. Both languages share the same keys. Public text, navigation, accessibility labels, field errors, galleries, CTAs, footer, 404 and page metadata consume these translations. Marathi uses the existing locally hosted Noto Sans Devanagari faces.

Marathi is the default without a stored preference. English/मराठी controls are visible in desktop/mobile headers. The language preference survives navigation/refresh, updates HTML lang without reloading, and does not key/remount the form. Locale-independent schema error keys are translated when displayed, so existing errors change language without losing input. Static route metadata defaults to Marathi; runtime metadata follows the chosen language. No unapproved service/process/testimonial content gates were enabled by localization.

## Dependencies and production

New direct packages: React Hook Form, Zod, `@hookform/resolvers` and jsPDF. The form route and PDF generator load on demand. PDF text rendering uses native browser canvas; no remote converter or additional rendering service is used. jsPDF's distributed optional-plugin chunks may be emitted by Vite but are not invoked by this image-based export.

The production build emits `/enquiry/index.html` with the other static route entries and preserves the Apache `.htaccess` fallback. All hosting remains static. Real-device/Safari/Firefox and live Hostinger checks are still deployment follow-up items. No Phase 09 implementation has begun.

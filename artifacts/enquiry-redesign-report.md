# Enquiry redesign

Presentation changes are scoped to /enquiry. Existing seven-step fields, conditional logic, validation, photo handling, reset confirmation, PDF export and WhatsApp consent logic remain intact.

Modified inventory:
- src/pages/Enquiry/Enquiry.tsx
- src/pages/Enquiry/enquiry.css
- src/i18n/en.ts
- src/i18n/mr.ts
- src/i18n/translations.tsv
- tests/enquiry-editorial.spec.ts

The supplied attachment contained written requirements but no visual reference image. The sidebar reuses the existing local wedding inspiration photograph; no claim of authentic client photography is made.

Responsive screenshots are named enquiry-editorial-{en|mr}-{320|360|390|768|1024|1440|1920}.png.
All seven populated-step screenshots are named revised-phase08-step-{1..7}-{en|mr}-{390|1440}.png. These contain fictional test data only.

Validation: production build (including TypeScript) and ESLint passed. All 14 responsive cases passed. All four seven-step desktop/mobile English/Marathi workflows passed, including photo handling, language persistence and PDF download. The full legacy suite includes obsolete Contact Us route expectations from the prior requested page removal; those failures do not indicate a successful full-suite run.

## Seven-step screenshots


en — 390px

- [Step 1](revised-phase08-step-1-en-390.png)
- [Step 2](revised-phase08-step-2-en-390.png)
- [Step 3](revised-phase08-step-3-en-390.png)
- [Step 4](revised-phase08-step-4-en-390.png)
- [Step 5](revised-phase08-step-5-en-390.png)
- [Step 6](revised-phase08-step-6-en-390.png)
- [Step 7](revised-phase08-step-7-en-390.png)

en — 1440px

- [Step 1](revised-phase08-step-1-en-1440.png)
- [Step 2](revised-phase08-step-2-en-1440.png)
- [Step 3](revised-phase08-step-3-en-1440.png)
- [Step 4](revised-phase08-step-4-en-1440.png)
- [Step 5](revised-phase08-step-5-en-1440.png)
- [Step 6](revised-phase08-step-6-en-1440.png)
- [Step 7](revised-phase08-step-7-en-1440.png)

mr — 390px

- [Step 1](revised-phase08-step-1-mr-390.png)
- [Step 2](revised-phase08-step-2-mr-390.png)
- [Step 3](revised-phase08-step-3-mr-390.png)
- [Step 4](revised-phase08-step-4-mr-390.png)
- [Step 5](revised-phase08-step-5-mr-390.png)
- [Step 6](revised-phase08-step-6-mr-390.png)
- [Step 7](revised-phase08-step-7-mr-390.png)

mr — 1440px

- [Step 1](revised-phase08-step-1-mr-1440.png)
- [Step 2](revised-phase08-step-2-mr-1440.png)
- [Step 3](revised-phase08-step-3-mr-1440.png)
- [Step 4](revised-phase08-step-4-mr-1440.png)
- [Step 5](revised-phase08-step-5-mr-1440.png)
- [Step 6](revised-phase08-step-6-mr-1440.png)
- [Step 7](revised-phase08-step-7-mr-1440.png)

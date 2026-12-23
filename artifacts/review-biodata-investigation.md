# Review Biodata investigation

The reported valid-data failure could not be reproduced on the existing live GitHub Pages deployment. Four direct Chromium checks passed (English/Marathi, desktop/mobile touch): preview opened, the submit button was enabled, pointer-events was auto, and there were no browser console or runtime errors. Screenshots: live-review-baseline-{en|mr}-{desktop|touch}.png.

Confirmed implementation findings:
- Review is a native submit button connected to the form onSubmit handler; successful clicks/taps rule out an obstruction in the tested viewports.
- The existing name comparison already trims, collapses repeated whitespace, normalizes NFC Unicode and compares without case sensitivity. That genuine validation remains unchanged.
- Date and declaration use React Hook Form registration and schema validation.
- The previous next handler silently returned when trigger failed and final review checked only the current step.

Changes:
- Final review parses current getValues() against the full unchanged schema.
- Every failure is mapped to its actual field, with translated reasons and a summary; earlier-step errors return to the appropriate step.
- The first invalid input is focused and scrolled into view, respecting reduced motion.
- The acknowledgement field shows the actual Step 1 full name as a reference.
- Corrected errors stop displaying. Their occupied space is retained until the next attempt to avoid moving a checkbox/button during pointer interaction.
- Genuine date, matching-name, adulthood, conditional-field and declaration requirements are preserved.

Focused validation: eight browser tests passed. They cover all seven steps, mismatched acknowledgement, correction with case/whitespace/Unicode variations, missing declaration date, unchecked consent, language switching, conditional fields, photographs, preview, and PDF download in both languages on desktop/mobile (including touch and normal motion). No console errors were captured in those flows.

Evidence:
- review-success-{en|mr}-{390|1440}.png
- review-validation-{en|mr}-{390|1440}.png
- review-{en|mr}-{desktop|touch}-preview.png
- review-{en|mr}-{desktop|touch}.pdf

Production build (including TypeScript) and ESLint passed. The full regression suite was also run; it contains failures in obsolete Contact Us route/form expectations and other previously changed page expectations. A completely green regression suite is not claimed.

Full-suite result: 136 tests, 67 passed and 69 failed. Focused final verification: 8 passed. The full-suite run predates the final error-space stability adjustment; the final focused checks include it.


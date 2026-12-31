# Automatic matrimonial enquiry email

## Hostinger deployment

The application can serve the built site and `/api/enquiry` together using
`npm start` on Node 22 or newer. Set `ENQUIRY_TRANSPORT=smtp`, `SMTP_USER`,
`SMTP_PASSWORD`, `ENQUIRY_FROM`, and `ENQUIRY_ORIGIN` as private server
environment variables. For Hostinger mail, use the mailbox as `SMTP_USER` and
`ENQUIRY_FROM`; SMTP uses `smtp.hostinger.com` with implicit TLS on port 465.
`ENQUIRY_ORIGIN` accepts a comma-separated list of exact allowed HTTPS origins.
The PDF recipient remains `clientConfig.email`.

SMTP retry deduplication is held in process memory for 24 hours; a process restart
or an ambiguous SMTP timeout can still result in duplicate mail. SMTP acceptance
does not prove inbox delivery. Keep secrets out of source control and the client.

The Submit button sends the generated PDF to `POST /api/enquiry`. The server emails
the attachment to `clientConfig.email` in `src/config/client.ts`. The browser cannot
choose the recipient. The applicant's `fullName` supplies both the download and
attachment filename: `{ApplicantFullName}_Matrimonial_Enquiry.pdf`. Spaces and
Marathi characters are retained; filesystem control characters are removed.

The existing PDF renderer and layout are retained. Its shared preview/PDF mappings
include the form filler's name and selected or custom relationship. The email body
includes those details and the applicant's name, in the selected language.

## Activate the server

The repository previously contained a static Vite site and a manual email draft
flow. Static hosting alone cannot run the new email endpoint. This implementation
prepares a Resend transport; live sending has not been activated or verified.

1. Use Node 22.18 or newer. Copy `.env.example` to `.env` outside the public web root.
2. Set `RESEND_API_KEY` to a sending API key and `ENQUIRY_FROM` to your verified
   sender (for example, `Apex Bhagya <enquiries@your-verified-domain>`).
3. Set `ENQUIRY_ORIGIN` to the exact public origin, including `https://` and no
   trailing slash. This is `http://127.0.0.1:5173` for local development.
4. Run `npm run start:email`. It listens on loopback port 3001 unless `PORT` is set.
5. In production, reverse proxy `/api/enquiry` to this service and serve the normal
   `dist/` build for the website. Place the API route before the SPA fallback. Deploy
   `server/`, `src/config/client.ts`, and `src/utils/biodataFilename.ts` alongside
   the service; these source imports use Node's native TypeScript stripping.
6. For development, run `npm run dev` in another terminal. Vite proxies the API.

Never put an API key in `VITE_` variables, source code, or `dist/`. A missing key,
sender, origin, or recipient produces a failure response rather than false success.
Recipient changes use the existing owner configuration and require a rebuild and
server restart. The `.env` file is ignored by Git.

Resend accepts base64 attachments and an idempotency key; see its
[send-email API reference](https://resend.com/docs/api-reference/emails/send-email).
The browser retains the same generated PDF and idempotency key when retrying an
unchanged submission. Changed form data, photo, or language starts a new attempt.
The service reports acceptance, which does not guarantee final inbox delivery.

The endpoint checks both consents, origin, required enquiry fields, relationship,
attachment format and size, and limits requests to five per minute per socket IP.
The process stores only rate-limit counters, and does not log or persist PDFs or
form data. Email and provider retention still apply. For a reverse proxy or multiple
instances, configure a trusted ingress rate limiter using verified client IPs;
the endpoint deliberately does not trust arbitrary forwarded headers. The basic
origin check is not bot protection. Keep the service behind the trusted proxy.

Success downloads the exact attached PDF and disables repeated submission. Failure
keeps the form and consent available for retry. No email app or manual attachment
is needed. Preview, photograph handling, validation, reset, and declaration consent
continue to work.

## Optional Kundli / Janmapatrika

The last enquiry step accepts one optional PDF, JPG/JPEG, PNG or WebP Kundli
of up to 5 MiB. PDF Kundlis must contain exactly one page. File extension, declared type, signatures and contents are checked
in the browser. Images are decoded and normalized locally for a preview and a
readable PDF page. Password-protected, empty or unreadable PDFs are rejected;
accepted PDF pages retain their size, order and rotation. Form appearances are
flattened and PDF document actions/interactive annotations are not carried into
the combined document. Images above 36 megapixels are rejected to bound memory.

The original biodata pages are generated first, without layout changes. Kundli
pages are appended using `pdf-lib`. Without a Kundli the existing two-page output
(and continuation pages for long answers) is unchanged. An image adds one A4 page.
The same applicant-based filename is used for the combined download and attachment.
The combined PDF must fit the existing 10 MiB email payload limit; if it does not,
the user is asked to select a smaller Kundli file.

Selected files and prepared pages remain in browser memory. Replacing/removing a
Kundli or resetting the form clears the corresponding state; temporary object URLs
are revoked. Only the combined PDF is posted to the private email endpoint after
consent, with no public upload directory or original-file URL. The endpoint also
parses the PDF to reject malformed documents before forwarding it. Install the
server's production dependencies (`npm ci --omit=dev`) when deploying; the endpoint
now requires `pdf-lib` as well as the source imports listed above.

## Verification

`npm run test:email` exercises the endpoint with a mocked provider, including
recipient enforcement, exact attachment bytes and filename, Marathi text, custom
relationships, consent failures, origin/configuration failures, and request limits.
The Playwright review tests cover English/Marathi desktop/mobile submissions,
failed requests and retry identity, exact download bytes, and duplicate prevention.
Tests do not send real mail. Deployment and a verified sending account are required
to test actual delivery.

`npx playwright test tests/kundli-upload.spec.ts` checks optional uploads, all image
formats, multipage PDFs, invalid/oversized/corrupted files, replacement/removal,
English/Marathi layouts, single-page validation, applicant filenames, consent and the exact combined
attachment submitted to the endpoint. Screenshots use test-owned output paths.

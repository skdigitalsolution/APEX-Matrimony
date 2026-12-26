# Apex Matrimony

Phases 01–06 foundation, design system, homepage, internal pages, content review and illustrative visual assets for a premium static informational matrimony website focused on Maharashtrian wedding traditions. No backend, database, authentication, dashboard, matchmaking or admin features are included.

## Workspace audit

The initial workspace was empty: no existing project, client images, logos, fonts or content were available to reuse. The business name comes from the project brief. Neutral system fonts and styling are temporary foundation choices.

## Technology stack

React, Vite, TypeScript, Tailwind CSS (official Vite plugin), React Router DOM, Framer Motion, Lucide React and ESLint. Exact resolved versions are recorded in `package-lock.json`. Use a current Node.js LTS release compatible with the installed Vite version (Node 22.12+ or 24 LTS recommended).

## Folder structure

```text
src/
  assets/{images,logos,fonts}/
  components/{common,layout,ui,sections}/
  pages/{Home,About,Services,HowItWorks,Contact,NotFound}/
  data/
  config/client.ts
  hooks/
  styles/global.css
  utils/
  App.tsx
  main.tsx
public/
  images/
  favicon/
  .htaccess
  robots.txt
```

Empty asset and future implementation directories contain `.gitkeep` files. No placeholder client images or logo were invented.

## Installation and local development

```sh
npm install
npm run dev
```

Default local URL: `http://127.0.0.1:5173/`. Vite prints the actual port if that port is occupied. On Windows where PowerShell blocks `npm.ps1`, use `npm.cmd` for these commands.

```sh
npm run typecheck
npm run lint
npm run build
npm run preview
```

The production preview defaults to `http://127.0.0.1:4173/`. Use `npm ci` for reproducible installation from the lockfile.

## Routes and layout

| URL | Page |
| --- | --- |
| `/` | Home |
| `/about` | About Us |
| `/services` | Matrimony Services |
| `/how-it-works` | How It Works |
| `/contact` | Contact Us |
| Any other path | Custom 404 with a home link |

All pages share RootLayout, Header, Footer, MobileNavigation, ScrollToTop, WhatsAppButton and Container. Navigation exposes the current page, supports keyboard focus and includes a skip link. Route changes reset scrolling and focus the main region. Framer Motion respects the system reduced motion preference. Tailwind breakpoints and neutral typography, colour, spacing and radius tokens live in `src/styles/global.css`.

## Required client configuration

Edit `src/config/client.ts` when verified client details are supplied. Required but unconfigured: logo (source and accessible alternative text), phone, WhatsApp number, email, office address and social media URLs. Contact details and social links render only when configured. WhatsApp stays hidden until a valid international number containing digits only is supplied. No sample contact details appear publicly. Official favicon files, approved imagery, fonts and page content are also pending client supply/approval.

## Static production and Hostinger Apache deployment

1. Run `npm run build`; the static output is written to `dist/`.
2. Upload the **contents** of `dist/` to the domain's `public_html` directory, including the hidden `.htaccess` file. Node.js is only needed to build locally, not on the hosting server.
3. Apache must enable `mod_rewrite` and permit `.htaccess` overrides. The supplied rules serve existing files normally and send application paths to `index.html`.
4. Check `/`, each direct route (for example `/about`) and an unknown URL after deployment and refresh each page. The application handles unknown URLs visually; SPA fallback responses normally have HTTP status 200.

The default Vite asset base is `/` for domain root deployment. For deployment under a folder, set `base` in `vite.config.ts` to that folder (for example `/matrimony/`) before building. BrowserRouter reads that base automatically. Place the generated `.htaccess` alongside `index.html` in the same folder. Use imported source assets or `import.meta.env.BASE_URL` for future public asset paths.

No live deployment was requested. Apache rewrite behaviour must be verified on the actual hosting account; the Vite development server cannot validate Apache configuration. A deployment domain is required before adding a sitemap or canonical URLs.

## Phase 01 verification

- `npm install`: completed; dependency installation reported zero vulnerabilities.
- `npm run dev`: started successfully at `http://127.0.0.1:5173/`.
- `npm run build`, `npm run lint` and `npm run typecheck`: passed.
- HTTP checks of all five direct routes and an unknown route: returned the application entry successfully.
- Production output includes `.htaccess` and `robots.txt`.

Phase 01 used build, static code and HTTP checks. Phase 02 browser verification is documented below. Live Apache rewrite verification still requires deployment.

## Phase 02 design system

The development-only preview is `http://127.0.0.1:5173/design-system`. It is absent from navigation and its route/module are eliminated from production JavaScript. Production `/design-system` resolves to the ordinary custom 404.

Centralized Tailwind tokens in `src/styles/global.css` define the supplied burgundy, deep burgundy, antique gold, ivory, beige, ink, secondary, white and border palette. Gold is decorative; text uses contrasting ink/burgundy/ivory combinations. Fluid Cormorant Garamond headings, Inter body text and Noto Sans Devanagari Marathi support are self-hosted as WOFF2 subsets with `font-display: swap` and Unicode ranges. Latin, Latin Extended and Devanagari subsets load only as needed. Duplicate variable font files are deduplicated. SIL Open Font Licenses are included beside the fonts. System/Georgia fallbacks remain available. No runtime Google Fonts requests are needed.

The container is capped at 1440px with responsive gutters, a 12/6/4-column grid, standardized section spacing, a 4px spacing scale and 4:5, 3:2 and square image frames. Reusable components live in `src/components/ui`: primary/secondary/outline/icon buttons, SectionHeading, ServiceCard, FeatureCard, TestimonialCard, SuccessStoryCard, ImageCard, TrustIndicator, Accordion, Breadcrumb, ContactInfo, FormInput, Textarea, SelectInput, Divider and Ornament. Navigation uses semantic links styled as buttons; form components associate labels, hints and errors.

Header is sticky and switches to mobile navigation below 1024px. The mobile menu locks scrolling, wraps keyboard focus within the visible header/menu, closes with Escape and returns focus to its trigger. Following a menu link closes it and restores scrolling. Burgundy footer renders configured contact information and social links only. Service links use existing informational routes, without inventing offerings.

`src/config/motion.ts` contains fade-in, fade-up, stagger, image zoom, button hover and mobile menu presets. Reveal supports one-time section entrances. Motion components consult reduced motion preferences; CSS transitions and image zoom also respect them. Ornament is a restrained floral line motif, not a religious or historical authenticity claim.

Photography, customer reviews and couple stories have not been fabricated. Preview cards identify the missing approved assets and consent. Public pages do not render these specimens. Missing client assets remain: logo, favicon, authentic licensed Maharashtrian wedding photographs, approved service copy, verified testimonials/stories with publishing permission, phone, WhatsApp, email, office address and social links.

### Browser verification

```sh
npx playwright install chromium
npx playwright test
```

Playwright is development tooling only. Chromium checks cover 360, 390, 768, 1024, 1440 and 1920px: overflow, minimum button touch size, responsive navigation, scroll locking, Escape focus return, focus wrapping, route navigation, accordion interactions, disabled controls, select inputs and page errors. A further check covers reduced motion, all public routes, custom 404 and hidden unconfigured contacts. Screenshots are generated in ignored `test-results/`. Other browser engines and real mobile devices have not been tested.

At Phase 02 completion, build, ESLint, TypeScript and seven Chromium tests passed. Production JavaScript excluded the preview route and specimen content; a separate production browser check confirmed `/design-system` showed the custom 404 and fonts/assets loaded without HTTP errors. Hostinger `.htaccess` remains in the static output.

## Phase 03 homepage

Phase 03 added a cinematic burgundy hero, an editorial brand introduction and a closing enquiry CTA. In the absence of approved wedding photography, restrained typographic fallbacks are used. At Phase 03 completion the internal routes were placeholders; Phase 04 now supplies their layouts.

Services, process, differentiators, wedding gallery, genuine stories/testimonials and FAQs have reusable section implementations but stay hidden pending approved content. Hero/About/CTA marketing language is draft copy for review. Homepage content, metadata, images and visibility are centralized in `src/data/home.ts`. Build-time metadata is generated from that same source. Below-fold section entrances and hero animations respect reduced motion preferences.

See [homepage content and asset handoff](docs/homepage-content.md) for draft copy, image specifications, approval requirements and publication gates. No photos, business offerings or customer stories have been invented. Missing client contact details remain hidden.

```sh
npm run dev
# Open http://127.0.0.1:5173/
npx playwright test
npm run build
npm run lint
npm run typecheck
```

The expanded browser suite includes six homepage widths and six design system widths plus content gate, reduced motion and routing checks. Homepage screenshots are stored in `artifacts/homepage-{width}.png`. Actual photography crops and real-device testing remain pending; live Hostinger routing still requires deployment.

If Vite reports an existing project process, use its printed URL or stop that process from the terminal that owns it with Ctrl+C before starting another. Avoid `--bypass-lock` for routine development. Automated browser checks start a temporary server only when an existing one is unavailable and stop the server they own after completion.

## Phase 04 internal pages

About, Services, How It Works and Contact now use compact page heroes and distinct editorial layouts. The homepage design and visible copy are preserved. New shared page components reuse the existing design tokens, form controls, Accordion, imagery and motion components. No new dependency was installed.

- `/about`: introduction, cultural editorial, approval-gated philosophy/approach/values, image slot and contact CTA.
- `/services`: shared catalogue, alternating service layouts, benefits, anchor navigation, service enquiry context, approved FAQs and CTA. The unapproved catalogue stays hidden.
- `/how-it-works`: approval-gated process timeline and information requirements, optional reflection prompts, approved FAQs and CTA.
- `/contact`: configured contact information/hours/map, optional image and an accessible enquiry form. WhatsApp submission is disabled until a verified business number is configured. No fake success or received-enquiry state is shown.

Page copy/metadata are in `src/data/pages.ts`. Services and FAQs have shared catalogues in `src/data/services.ts` and `src/data/faqs.ts`. Contact details remain in `src/config/client.ts`. The production build includes page-specific static HTML entries with unique metadata and the existing Apache SPA fallback. Upload all generated directories along with assets and `.htaccess`.

See [internal pages handoff](docs/internal-pages.md) for configuration, validation, consent/WhatsApp behaviour, draft copy, hidden sections and client requirements. Desktop/mobile screenshots are in `artifacts/{about,services,howItWorks,contact}-{1440,390}.png`. Run `npx playwright test` for page responsiveness, approval gates, contact validation, WhatsApp encoding and existing homepage/design-system regressions. Phase 05 additions are documented below.

## Phase 05 content review and additional sections

See the [content audit](docs/phase05-content-audit.md), [unpublished copy/FAQ review pack](docs/content-drafts.md) and [client content checklist](docs/client-content-checklist.md). No newly approved business content was supplied. Existing visible layouts/copy are preserved; services, process, differentiators, gallery, stories, testimonials and factual FAQs remain hidden pending approval/content. New draft copy is documentation only and is not bundled into the public website.

Success stories support approved couple names, text, image and optional wedding date. Stories and testimonials require both individual approval and publishing permission. The gallery supports landscape/portrait photographs, lazy thumbnails, duplicate source/asset-ID filtering and an accessible lightbox with focus containment/return, arrow/Home/End navigation, Escape/backdrop dismissal and restored scrolling. Actual photography integration is reserved for Phase 06 and has not started. No new package was added.

Homepage service enquiry links now carry the same published service ID used by the services page and contact prefill. Shared catalogues remain the sole source of services/FAQs. An unused duplicate FAQ question list and obsolete gallery CSS were removed. New gallery tests use only browser-intercepted geometric fixtures, never real or fabricated client photography.

Run the usual build/lint/typecheck and `npx playwright test`. The expanded suite tests section gates, permissions, date handling, gallery layouts/keyboard/focus, service enquiry routing and all previous behaviour. Public-page screenshots are refreshed under `artifacts/`; gallery preview files include `fixture` in the filename so they cannot be mistaken for integrated wedding photos. Complete client-content publication remains dependent on the checklist submissions and approvals.


## Phase 06 illustrative visual assets

No client photography or official logo was supplied. The site now uses 15 distinct original AI-generated wedding-inspiration images: desktop/mobile hero, homepage introduction/closing CTA, unique About/Services/How It Works/Contact imagery and six gallery images. A sixteenth Why Choose Us image is optimized but held outside the public output while the business-strengths section remains unconfirmed. Generated people are never used as success-story or testimonial customers. The site/gallery/alt text identify the imagery as AI-generated inspiration.

See [visual-assets.md](docs/visual-assets.md) for the inventory, review status, exact generation prompts, measured size report and reproduction commands. Source PNGs total 38.99 MiB; all 16 primary WebPs total 2.12 MiB (94.6% reduction). Width variants, responsive picture selection, media-specific hero preloads, explicit dimensions and lazy below-fold images are configured. Sharp is development-only optimization tooling; hosting remains entirely static.

The typographic wordmark is preserved. Provisional SVG/PNG favicon and 1200x630 PNG/WebP sharing graphics derive from it. Configure the verified HTTPS deployment origin in `clientConfig.siteUrl` before building to enable absolute Open Graph/Twitter image URLs; no fake domain is configured. Final logo/visual approval, approved business content/contact details and genuine customer materials remain pending. Phase 07 motion work is documented below.


## Phase 07 animations and micro-interactions

Completed with the existing Framer Motion dependency. Centralized motion tokens drive readable hero/scroll entrances, headings/ornaments, selected desktop parallax, route entry, header/menu states, CTA/form feedback and gallery crossfades. Live reduced-motion preferences disable decorative movement. Browser back/forward positions and fragment targets are restored, including navigation from an open mobile menu. Business content gates and verified-number enquiry requirements are preserved.

See [motion system and verification](docs/motion-system.md) for the component/file inventory, per-page behaviour, performance measurements, accessibility decisions and remaining client dependencies. Build, lint and TypeScript checks pass; all 78 Chromium tests pass (the original 63 plus 15 motion tests). Built-site smoke checks cover all five routes in normal/reduced motion at desktop/mobile widths. Production screenshots are in `artifacts/phase07-{home,about,services,how-it-works,contact}-{390,1440}.png`. Phase 08 contact integration is documented below.


## Phase 08 contact and enquiry integration

Shared WhatsApp templates, Indian mobile validation, approved-service selection, consented handoff, duplicate protection, guarded call/email/directions links and optional privacy-safe analytics hooks are implemented. Mobile contact actions and desktop floating WhatsApp avoid the form, footer, navigation and existing controls. No contact data or tracking provider is invented; production WhatsApp remains disabled until a verified number is configured.

See [enquiry integration](docs/enquiry-integration.md) for configuration, templates, validation, analytics definitions, changed files and activation requirements. Run `npm run build`, `npm run lint`, `npm run typecheck` and `npx playwright test`. Production and explicitly marked browser-fixture screenshots/results are under `artifacts/`. Phase 09 has not started.

Phase 08 verification: production build, ESLint and TypeScript pass; all 100 Chromium tests pass (78 existing cases plus 22 enquiry cases). Production smoke passes 20 route/viewport/motion combinations with no browser errors. Full results and activation limitations are recorded in the enquiry integration document.

## Revised Phase 08 — bilingual website and detailed biodata

The revised brief adds a private seven-step `/enquiry` form and English/Marathi across the site. Marathi is the fresh default; only `apex-language` is stored. The general `/contact` flow remains available. Applicant data/photos stay in temporary memory; local PDFs are manually attached inside WhatsApp by the user, and verified-number/consent gates remain enforced.

See [complete revised report, screenshots and PDF samples](docs/revised-phase08-report.md) and [field inventory/client requirements](docs/matrimonial-form-requirements.md). All 121 browser tests, production build, lint and TypeScript checks pass. Built-site smoke passes 28 combinations and both PDF exports. Phase 09 has not started.

To update translations, edit `src/i18n/translations.tsv` and run `node scripts/build-translations.mjs`. To run built-site checks, build and start `npm run preview -- --port 4173 --strictPort`, then run `node scripts/smoke-revised-phase08.mjs`. All screenshots/PDFs labelled test or fixture use fictional data only.

## Automatic enquiry email

The matrimonial enquiry Submit flow now calls a server endpoint to email the PDF
to the configured owner and downloads the same attachment locally. Filenames use
the applicant's full name; the PDF and email include the form filler's name and
relationship. See [email setup](docs/enquiry-email.md) for server credentials,
Node requirements, development commands and production routing. This supersedes
the historical manual attachment flows described above. Static deployment alone
does not activate email sending. Run `npm run test:email` for backend checks.

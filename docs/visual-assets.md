# Phase 06 visual asset register

## Source and authorization

The workspace audit found no client photographs, reference images or official logo. All wedding imagery in this phase is **original AI-generated wedding inspiration**, made with the built-in imagegen tool under the explicit Phase 06 authorization. None depicts an actual Apex Matrimony customer, client wedding or business premises. No stock photographs, third-party image hotlinks or testimonial/customer photographs were used.

The `approved` image eligibility flag means illustrative use is authorized by this brief and the output has passed implementation review; it is **not** a record of final client art-direction approval. Final client review of generated faces, styling and cultural details is pending. Service claims, workflow, differentiators, stories and testimonials retain their separate approval gates.

Full final prompts and the mobile hero's reference-image role are recorded in [visual-generation-prompts.json](visual-generation-prompts.json). Original outputs are preserved in `assets-source/phase06/*.png` and are not copied to the hosting output. Optimized public assets are in `public/images/wedding/`. The Why Choose Us asset remains in `assets-source/phase06/prepared/` and is not shipped because the business-strengths section is unconfirmed.

## Asset inventory and measured sizes

The measured per-image register below records the source PNG dimensions/bytes, requested output dimensions, optimized primary bytes and review status. **Every row uses the original built-in imagegen method described above and is illustrative, not actual client photography.** Source files use the same basename with `.png` in `assets-source/phase06/`; the mobile hero was re-composed from the generated desktop reference rather than reusing its desktop crop.

| Image | Use | Delivered dimensions | Before | After (primary WebP) | Publication status |
| --- | --- | --- | --- | --- | --- |
| hero-desktop.webp | Home desktop hero | 1920 × 1080 | 2078.5 KiB (1672 × 941 PNG) | 126.6 KiB | Illustrative use authorized; final client review pending |
| hero-mobile.webp | Dedicated mobile hero | 1080 × 1350 | 2116.2 KiB (1122 × 1402 PNG) | 109.0 KiB | Illustrative use authorized; final client review pending |
| home-introduction.webp | Home introduction | 1000 × 1200 | 2305.3 KiB (1145 × 1374 PNG) | 112.9 KiB | Illustrative use authorized; final client review pending |
| why-choose.webp | Why Choose Us — prepared, business claims remain hidden | 1200 × 900 | 2405.8 KiB (1448 × 1086 PNG) | 117.8 KiB | Prepared only; not shipped or published |
| closing-cta.webp | Home closing CTA | 1600 × 700 | 2106.8 KiB (1896 × 830 PNG) | 97.6 KiB | Illustrative use authorized; final client review pending |
| about-banner.webp | About hero | 1600 × 600 | 2613.0 KiB (2048 × 768 PNG) | 132.1 KiB | Illustrative use authorized; final client review pending |
| about-editorial.webp | About editorial portrait | 1000 × 1200 | 2546.8 KiB (1122 × 1402 PNG) | 164.1 KiB | Illustrative use authorized; final client review pending |
| services-banner.webp | Services banner | 1600 × 600 | 2853.1 KiB (2048 × 768 PNG) | 142.7 KiB | Illustrative use authorized; final client review pending |
| process-banner.webp | How It Works banner | 1600 × 600 | 2513.7 KiB (2048 × 768 PNG) | 128.3 KiB | Illustrative use authorized; final client review pending |
| contact-support.webp | Contact supporting image | 1000 × 1200 | 2373.9 KiB (1145 × 1374 PNG) | 126.5 KiB | Illustrative use authorized; final client review pending |
| gallery-ceremony.webp | Wedding inspiration gallery | 1200 × 800 | 2369.7 KiB (1536 × 1024 PNG) | 104.3 KiB | Illustrative use authorized; final client review pending |
| gallery-nauvari.webp | Wedding inspiration gallery | 900 × 1200 | 2358.2 KiB (1122 × 1402 PNG) | 111.2 KiB | Illustrative use authorized; final client review pending |
| gallery-mandap.webp | Wedding inspiration gallery | 1200 × 800 | 2851.5 KiB (1536 × 1024 PNG) | 188.1 KiB | Illustrative use authorized; final client review pending |
| gallery-paithani.webp | Wedding inspiration gallery | 900 × 1200 | 3079.9 KiB (1122 × 1402 PNG) | 217.5 KiB | Illustrative use authorized; final client review pending |
| gallery-details.webp | Wedding inspiration gallery | 1200 × 800 | 3174.8 KiB (1536 × 1024 PNG) | 200.9 KiB | Illustrative use authorized; final client review pending |
| gallery-couple.webp | Wedding inspiration gallery | 1200 × 800 | 2179.7 KiB (1536 × 1024 PNG) | 88.6 KiB | Illustrative use authorized; final client review pending |

## Responsive renditions and optimization

All photographs are local WebP at quality 81 with width-based variants (480, 768, 1200 where relevant, plus the requested primary width). The complete filename/dimension/size list is in [visual-asset-sizes.md](visual-asset-sizes.md). Some requested dimensions resample a slightly smaller generator output; the original dimensions are disclosed rather than represented as native camera resolution. No AVIF duplicate set is shipped unnecessarily.

`HomePhoto` uses `srcset`/`sizes`, explicit dimensions and lazy loading below the fold. The main hero selects the independently composed portrait source below 1024px, including tablet layouts, so faces can remain above the text. The desktop hero uses a right-aligned crop with headroom. Matching media-specific image preloads and high fetch priority avoid preloading the wrong hero. Inner-page banners use their own preload rather than downloading the homepage hero. Fixed section/aspect-ratio frames reserve layout space. Lightbox full images load only when opened.

The gallery is enabled as **Wedding inspiration**, with six distinct sources in a responsive masonry-style arrangement. The description explicitly identifies AI-generated scenes; image alt text and the site footer also make this clear. The existing keyboard/lightbox/duplicate filtering remain in place. Repeated AI credits were removed from individual thumbnail captions because the section-level disclosure and image alt text already identify every image. Licensed future imagery can still use the optional per-image credit field.

Why Choose Us has a prepared 1200×900 image but remains hidden. No individual service photos were generated because no actual services have been approved. No story or testimonial photograph was created or assigned.

## Brand assets and social sharing

- Existing text wordmark preserved; no official logo was invented.
- `public/favicon/favicon.svg`: 232 bytes, scalable existing-wordmark initial on burgundy.
- `public/favicon/favicon-32.png`: 32×32, 586 bytes.
- `public/favicon/apple-touch-icon.png`: 180×180, 3,607 bytes.
- `public/images/social/apex-matrimony.png`: 1200×630, 781,500 bytes.
- `public/images/social/apex-matrimony.webp`: 1200×630, 49,532 bytes.

Favicon and social graphic are provisional adaptations of the existing typographic wordmark and palette, not an approved official business logo. The social graphic is composed with native SVG/Sharp using the existing wordmark text and the generated closing-CTA image; it carries its own AI-inspiration label. This is a sharing rendition, not a second page-body use of a photograph. The PNG is the Open Graph/Twitter compatible master; WebP is a lightweight alternative. Both are ready for client review.

Titles, descriptions and favicon tags are emitted in all five static HTML entries. A verified public deployment origin is still absent. Set `clientConfig.siteUrl` to that verified HTTPS origin before building to emit absolute `og:image` and Twitter image URLs. The implementation intentionally omits unresolvable social-image metadata instead of inventing a deployment domain. Confirm the real sharing preview after deployment.

## Cultural and visual review

Reviewed generated attire, silk texture, jewellery, mundavalya, green bangles, faces/hands, compositions and architectural/details imagery. Image selection favours restrained colour and simple natural poses over invented ritual actions. Cultural reference checks used [WeddingSutra's Maharashtrian tradition overview](https://weddingsutra.com/planning/wedding-tradition-series-explore-the-authentic-charm-of-maharashtrian-weddings/) and [Aza's Maharashtrian wedding guide](https://www.azafashions.com/blog/your-guide-to-maharashtrian-wedding-traditions/). These sources informed prompts; no photographs from those sites were downloaded or reused. Generated scenes are inspiration, not documentation of a specific ceremony or family practice. Client cultural/art-direction review remains requested.

Every page is checked at 360, 390, 768, 1024, 1440 and 1920px for loaded imagery, local URLs, responsive source selection, dimensions, overflow and error responses. Gallery tests cover real integrated sources plus isolated structural fixtures, next/previous, keyboard, focus return, scroll locking, empty/single collections and duplicate filtering. Current desktop/mobile page screenshots are written to `artifacts/`. No live hosting deployment or real-device audit is included.

Final results: all **63 Chromium tests passed**, as did production build, ESLint and TypeScript. A production browser smoke check confirmed mobile loads the mobile hero without downloading the desktop one, all six gallery images and the lightbox work, all four internal pages load their images, sharing assets are served, `.htaccess` is present and the prepared-only Why Choose Us asset is absent from the deployed image directory. The sharing card was then visually checked with its photographic background. Temporary preview servers were stopped.

Screenshots: `artifacts/{homepage,about,services,howItWorks,contact}-{1440,390}.png`. Home screenshots also exist for the other requested widths. These show the integrated illustrative imagery; older files explicitly named `fixture` remain browser-test specimens, not customer or production photography.

## Files and architecture

Added local optimized photographs/variants, original source PNGs outside `public/`, prepared-only Why Choose Us renditions, provisional favicon/social assets, `src/data/visual-assets.ts`, `scripts/optimize-visual-assets.mjs`, `scripts/prepare-brand-assets.mjs`, `tests/visual-assets.spec.ts`, the measured size report and exact prompt register. Updated Home/page image configuration, HomePhoto responsive sources, hero/introduction/CTA/banner imagery, gallery layout, footer disclosure, Vite metadata/preloads, client site-origin slot, existing regression fixtures, ESLint Node-script scope and documentation. Sharp is the sole added direct development dependency. Existing business-content/customer gates and static hosting architecture remain in place.

## Reproduction

```sh
npm install
node scripts/optimize-visual-assets.mjs
node scripts/prepare-brand-assets.mjs
npm run build
npm run lint
npm run typecheck
npx playwright test
```

Sharp is development-only tooling; the hosting output needs no image service or server runtime. The optimizer strips unnecessary source metadata, retains originals outside `public/` and writes the central typed `src/data/visual-assets.ts` catalogue plus measured size report. Sources are not regenerated by these commands; generating new imagery requires the imagegen tool and a reviewed prompt.

## Remaining inputs

Official logo/favicon approval, final AI-imagery art-direction review, preferred actual client/licensed replacement photography if desired, verified site origin, approved service content/photographs, business differentiators, consultation details and verified contact channels. Genuine customer stories/photos and testimonials still need separate contributor permission and business approval. Phase 07 has not started.

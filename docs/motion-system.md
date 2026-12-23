# Phase 07 motion system and verification

Status: complete. Phase 08 has not started. Static frontend architecture, existing imagery, page layouts and publication/consent gates are retained. No package was added.

## Audit and changes

The previous motion foundation used shared fade-up presets but did not provide a complete set of editorial entrances, route restoration or a coordinated interaction system. The gallery changed images directly; the mobile navigation animated its height. Timing and hover behaviour were spread between CSS and components.

Motion now uses `src/config/motion.ts` for duration, easing, stagger, entrance distance, hover scale/lift and viewport behaviour. RootLayout publishes those tokens as CSS variables. Entrances start substantially visible so reading and clicking never depend on animation completion. Viewport reveals run once.

| Page | Motion implemented |
| --- | --- |
| Home | Cinematic hero image reveal/1.012-to-1 zoom, staggered headline, supporting copy/CTA entrances, ornaments, alternating introduction reveals, bounded desktop introduction parallax, staggered gallery and lightbox crossfades, CTA/divider reveals. |
| About | Heading/hero-image reveals, alternating editorial entrances, selected large-image parallax, shared CTA and ornaments. |
| Services | Heading/image/editorial/CTA reveals. Shared service layouts inherit motion when approved content is supplied; their publication gate remains closed. |
| How It Works | Heading/image/editorial/CTA reveals. Alternating process-step entrances are prepared and tested with browser-only fixtures; the real process remains unapproved/hidden. |
| Contact | Heading/image/editorial entrances, focus and checkbox transitions, accessible validation message entrances. Verified-number requirement and disabled WhatsApp action remain intact. |
| Shared layout | Incoming route transition, scroll-aware fixed-height header, animated active link indicator, hover underline, mobile overlay/menu icon, button arrow/pressed states and footer ornaments. |

## Reusable components and files

New components: `common/HeadingReveal.tsx`, `common/StaggerReveal.tsx`, `common/RouteTransition.tsx`, `ui/MenuToggleIcon.tsx`, `ui/ValidationMessage.tsx`, `ui/LightboxImage.tsx`.

Updated components: `common/Reveal.tsx`, `common/HomePhoto.tsx`, `common/ScrollToTop.tsx`; `layout/RootLayout.tsx`, `Header.tsx`, `MobileNavigation.tsx`; `sections/HomeHero.tsx`, `HomeIntroduction.tsx`, `ImageTextSection.tsx`, `EditorialContentSection.tsx`, `InnerPageHero.tsx`, `ProcessTimeline.tsx`, `EnquiryForm.tsx`; `ui/SectionHeading.tsx`, `Ornament.tsx`, `Divider.tsx`, `Forms.tsx`, `WeddingGallery.tsx`. Existing direct reduced-motion consumers, including the Design System page, use the live preference hook.

Supporting changes: `config/motion.ts`, `hooks/useMediaQuery.ts`, new `hooks/useReducedMotionPreference.ts`, new `utils/scrollPosition.ts`, `styles/global.css`, new `tests/motion-interactions.spec.ts`, README and this document. Generated screenshots/reports are under `artifacts/`; production output is under `dist/`.

## Timing and accessibility

- Controls: 160-200ms; routes: 240ms; entrances: 440ms; image masks: 650ms; cinematic hero: 1100ms; stagger: 55ms. No continuous ornamental loops.
- Route entry starts at opacity 0.96 with 4px translation. There is no exit wait or duplicate outgoing page.
- Shared entrances start at opacity 0.86 or higher, with a maximum 14px translation. Masks trim only 1% at the edge before revealing the complete image.
- Parallax moves the whole selected photograph by at most 3px each way, without adding an overscan crop. It mounts only with desktop width, hover capability and normal motion.
- `useReducedMotionPreference` subscribes to live media-query changes. Reduced motion removes parallax, entrance transforms, zoom, arrow/lift/press movement and smooth scrolling. Essential content remains visible. Framer Motion's root policy and CSS media rules provide complementary coverage.
- Mobile menu uses opacity/transform in an absolute overlay, keeping the header height stable. Exiting navigation is inert. Existing Escape/Tab handling remains functional.
- The native gallery dialog retains focus containment/return, Arrow/Home/End navigation and Escape/backdrop dismissal. The last decoded photograph remains a CSS background while the incoming image loads and crossfades; only one accessible image is present. Reduced motion switches directly without a retained crossfade layer.
- Form feedback remains immediate and accessible; animation does not simulate receipt or successful submission.

## Scroll restoration

The scroll manager caches up to 100 history entries, restores saved positions on POP, resets new page navigation, supports hash targets and focuses the main content without scrolling. A passive listener records position without React renders. The shared overlay lock retains the position from before a mobile menu opened, avoiding a browser focus-scroll race during route navigation. Closing a gallery/menu on the same URL restores its original position. Back/forward and fragment navigation are covered by tests.

## Verification results

- `npm.cmd run build`: passed; static HTML entries, assets and Apache `.htaccess` emitted.
- `npm.cmd run lint`: passed with zero warnings.
- `npm.cmd run typecheck`: passed.
- `npx.cmd playwright test --reporter=line,json`: **78 passed, zero failed/skipped/flaky**, including all 63 existing tests and 15 additional motion/interaction tests. Full result: `artifacts/phase07-test-results.json`.
- All six widths (360, 390, 768, 1024, 1440, 1920px) tested in normal and reduced motion. Coverage includes one-time reveals, bounded/disabled parallax, header height, menu Escape, navigation/history restoration, gallery controls/focus, validation, CTA navigation, overflow and browser errors.
- Additional tests cover live motion preference changes, fragment history and a deliberately delayed incoming gallery image.
- Built-site smoke: 20 route/viewport/motion combinations across all five pages, at 390/1440px, normal/reduced; gallery keyboard/dismissal, disabled contact action, 404 and copied Apache configuration checked. No browser errors. Result: `artifacts/phase07-production-smoke.json`.
- Existing image dimensions, srcset, lazy loading and media-specific hero selection remain covered by the visual asset regressions.

## Performance findings and limits

Primary interaction animations use transform/opacity. The requested finite clip-path reveal is restricted to photographs. Viewport APIs/IntersectionObserver handle reveals and header state; there is one passive history-position listener and desktop-only Motion scroll subscriptions. No new animation dependency was installed.

Production JavaScript is 486.21 kB (155.89 kB gzip); CSS is 48.22 kB (10.00 kB gzip). Against the Phase 06 recorded JavaScript gzip size of 150.07 kB, this is an increase of 5.82 kB. Normal-motion automated interaction runs observed non-input layout shift of 0.0000; reduced-motion runs ranged from 0.0073 to 0.0146 across the full navigation/validation scenario, all below the asserted 0.05 bound. These are laboratory scenario measurements, not field Core Web Vitals or a frame-rate guarantee.

Chromium desktop viewport emulation was used. Real mobile hardware, Safari/Firefox and deployed Hostinger routing have not been tested in this phase. Client approvals, official logo, verified business contact details/domain and genuine customer materials remain pending as documented in the client checklist. No known failing Phase 07 functional check remains.

## Screenshots

Production normal-motion screenshots, after entrances settle, are `artifacts/phase07-{home,about,services,how-it-works,contact}-{390,1440}.png`. Additional gallery views: `artifacts/phase07-gallery-{390,1440}-normal.png`. Existing regression screenshots are also refreshed. Representative production Home screenshots were visually reviewed at both widths; layout and image focal points are preserved.

Local development preview: http://127.0.0.1:5173/ . The existing development server was reused. The temporary production preview was stopped after checking; to recreate it, run `npm run build` then `npm run preview -- --port 4173 --strictPort`.

# Me-Myself · WILL ecosystem

## Inner pages · 23 December 2026

Use dist/inner.css for rooms, project articles and Explore. Keep room links direct and preserve the room artwork, collection data, user motion choice and immediate dialog dismissal. Generate case pages with npm run build and run npm run test:mobile with Chrome, Edge and WebKit.

## Mobile browser tests · 23 December 2026

For npm run test:mobile set WILL_TEST_ROOT to the WILL OS checkout and optionally WILL_BROWSER to edge or webkit. WebKit requires the Playwright browser installed in the configured PLAYWRIGHT_BROWSERS_PATH. Keep the same-page keyboard focus assertion on all engines.

## Mobile portfolio live · 23 December 2026 UTC

Mobile portfolio released at bb50015. Carry forward docs/portfolio-mobile-release. Obtain separate approval before future production changes.

## Mobile navigation · 23 December 2026

Keep mobile overrides in dist/mobile.css. Use npm run test:mobile with WILL_TEST_ROOT and optional WILL_BROWSER=edge to cover menu focus, history, rapid filters and reduced motion. Retain synchronous navigation and respect both motion settings.

## Portfolio controls live · 23 December 2026 UTC

Portfolio controls released at c95598d. Carry forward docs/portfolio-actions-release. Obtain separate approval before future production changes.

## Project controls · 23 December 2026

Generate all four case pages with npm run build. Keep the demo isolated. Preserve the native quantity constraints, one-level reset undo and exit cleanup. Stub the clipboard in tests. Use npm run test:cy with WILL_TEST_ROOT set to the WILL OS checkout.

## CY Uniform live · 23 December 2026 UTC

The portfolio and the in-memory CY guest exercise shipped at 9e0504e. Carry docs/cy-uniform-release forward next time. Keep future production changes subject to separate approval.

## CY Uniform · 23 December 2026

Keep /projects/cy-uniform/demo/ a standalone public exercise with fictional fixtures. Never give guests a real account, backend, customer data, staff link, storage or order submission. The case study links only to the public pilot shop and the browser demo. Regenerate covers with node scripts/build-project-covers.mjs and case studies with npm run build. Set WILL_TEST_ROOT to the WILL OS checkout with Playwright and run npm run test:cy and node scripts/test-ecosystem.mjs.

Live on 14 December 2026 — Me-Myself 2ef0ea2. Production checks passed for the portfolio redesign. WILL OS remained unchanged. See PROGRESS.md. The approval covered this release. Keep later production changes subject to approval. Carry this documentation forward with the next approved merge.


## Me-Myself design · 14 December 2026

The owner approved publishing this tested Me-Myself redesign only. Preserve the home panels, six direct links, visible text labels, monochrome portrait, persistent theme switcher and 150ms interruptible fade. Fresh visits use Ivory. Reduced motion skips the fade. Keep the shared WILL v1 files identical to the parent. Use dist/ecosystem.css for local presentation. Avoid restoring the legacy travel overlays, scroll reveals or hover tilt. Browser tests and deployment checks are in DESIGN_SYSTEM.md and PROGRESS.md.


Live on 14 December 2026 — Me-Myself 29c2ee0 and WILL OS ccb0e44. Production checks passed. See PROGRESS.md. The approval covered this release. Keep later production changes subject to approval. Carry this documentation forward with the next approved merge.


## Gallery Manager · 14 December 2026

The owner approved deploying both tested sites and separate gallery storage on the existing plan. Keep the gallery feed read-only and anonymous. Never give this site a private API, a cookie handoff or a storage binding. The authenticated editor lives at /app/archive/gallery in WILL OS. Test through scripts/test-ecosystem.mjs with WILL_TEST_ROOT pointing to WILL OS. No real test uploads or production credentials.


Live on 14 December 2026 — Me-Myself 2fbf21b and WILL OS fa9f9b0. Production checks passed. See PROGRESS.md. The approval covered this release. Keep later production changes subject to approval. Carry this documentation forward with the next approved merge.


## Interface review · 14 December 2026

The owner approved both production updates after the layout and wording checks pass. Keep the homepage text, actions and education in document flow. Run scripts/test-ecosystem.mjs with Chrome and WILL_TEST_ROOT pointing to the WILL OS checkout. Preserve the 13 viewport checks, including 701 px and 1707 × 793. Treat the earlier release notes below as history.


Current release on 14 December 2026 is WILL OS f97280a and Me-Myself 3bc3868. The owner approved both merges and production deployments after preview testing. Earlier preview-only gates below are historical. See PROGRESS.md for live checks. Keep future production changes subject to approval.

Me-Myself is the independent vanilla portfolio. WILL OS owns the visual contract. Read DESIGN_SYSTEM.md and PROGRESS.md before changes. Work on a feature branch. The owner approved isolated public previews only. Do not merge, overwrite production, purchase services or delete content without approval.

Keep dist tracked. Update scripts/build-project-pages.mjs before regenerating case pages. Keep all hash routes, animations, reduced motion, keyboard access, room artwork and games. Preserve contact links, collections and personal data locally. Do not receive credentials or add a private workspace fallback. Update this file, PROGRESS.md and CHANGELOG.md with stable changes. Run npm run build, npm run check, npm test and the Chrome checks described in DESIGN_SYSTEM.md.

# Me-Myself design integration

The parent platform is [WILL OS](https://github.com/ZWLIM11/will-os). Its design/v1.css and design/v1.mjs are the authoritative 1.0.0 files. Commit byte-for-byte snapshots in dist/will so this site needs no framework, build dependency or cross-site CSS request. From WILL OS run `node scripts/design-sync.mjs <path-to-me_myself>` for verification. Use --write to update after reviewing the changes.

## Audit and file map

The original base loaded remote fonts and a green and gold palette. The refinement layer changed light mode, atelier and review-polish styled the controls and header, and private-rooms supplied themed materials. Multiple scripts reparent controls. Keep the scene layers and interaction logic. dist/style.css drops the remote import and dist/refinement.css releases its fixed light-mode plot colours. Load the shared contract and dist/ecosystem.css last on the main page. The adapter maps semantic tokens onto existing selectors and preserves the dark portrait, game states, motion preferences and room materials. Interface fonts use system sans and editorial Georgia.

dist/theme.js applies appearance before paint. The original portfolio-theme key migrates dark and light to Obsidian and Ivory. System follows the device. Silver uses the light artwork with its own interface palette. A valid will-theme query selects the appearance. The key is removed from the address while keeping other parameters and the fragment. No authentication, private records or browser storage are shared. The wordmark returns to the corresponding static platform variant. The Sanctuary link is a normal navigation to the guarded origin.

dist/ecosystem.js mounts native popovers after the existing utilities have moved into place. dist/app.js honors direct room hashes. dist/room-interiors.js retains the lobby and stops redirecting switcher and room-map links. Existing transitions between the lobby and rooms remain. dist/index.html, dist/404.html, dist/explore/index.html and scripts/build-project-pages.mjs load the contract. Regenerate the interview, ripple and makan-mana pages with npm run build. scripts/serve.mjs serves ES modules locally. The production Wrangler configuration is unchanged.

## Verification

Run npm run build, npm run check and npm test. For the optional browser suite install Chrome and point WILL_TEST_ROOT at a checkout with Playwright installed, such as WILL OS after npm ci. Run `node scripts/test-ecosystem.mjs`. The suite starts its own loopback server on port 4593 and blocks external browser requests. Test images never enter the deployed collection. For visual review compare 390, 820 and 1440 px views of the home, projects, Ripple, Reading Room and Playground pages plus the parent homepage. Check normal and reduced motion, focus, menu dismissal, theme persistence and room doors.

# Tests

| Command | What it runs | Needs |
|---|---|---|
| `npm run lint` | ESLint | |
| `npm run validate` | Content records in `src/content` | |
| `npm test` | Unit tests: invalid content is rejected, sitemap, build step | |
| `npm run test:browser` | Browser tests in `tests/browser` | Chrome or Chromium |
| `npm run test:all` | Lint, unit tests, browser tests | Chrome or Chromium |

Node 22 or newer is required (the browser tests use the built-in `WebSocket`). There
are no extra dependencies: `tests/browser/harness.js` talks to headless Chrome over
the DevTools Protocol. If Chrome is not in its usual place, set `CHROME_PATH`.

Each browser test file builds the site into a temporary folder, serves it on
127.0.0.1 and removes everything afterwards. Chrome is blocked from resolving any
other host.

| File | Covers |
|---|---|
| `routing.test.js` | Deep links, refresh, not-found pages, metadata, sitemap, internal and external links, scroll reset |
| `theme.test.js` | System theme, stored choice, persistence |
| `navigation.test.js` | Projects menu (keyboard, mouse, touch), mobile menu, current page |
| `dialog.test.js` | Contact dialog labelling, focus trap and restoration |
| `accessibility.test.js` | Focus visibility, hover alternatives, cursor, reduced motion, contrast, header overlap, images |
| `content.test.js` | Pages match the content records; optional project fields (from `fixtures/`) |

## What these tests do not show

- Routing uses a local imitation of the rewrite in `vercel.json`, not Vercel.
- Touch and reduced motion are emulated in Chrome. Safari, Firefox, real devices and
  screen readers are not covered.
- Contrast is checked for selected elements, not every piece of text.
- They have only been run on macOS.

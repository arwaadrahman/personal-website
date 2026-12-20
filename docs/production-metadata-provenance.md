# Production metadata provenance

Last verified 2026-12-17. This replaces an earlier version of this document that
wrongly concluded production had been built from an uncommitted working tree.

## Summary

Production is built from a **committed** state on GitHub, not from an uncommitted
working tree. The SEO metadata and the accessibility improvements live in `main` on
GitHub. They were missing from the local checkout because the local clone had not
fetched them.

| | |
|---|---|
| Repository | `https://github.com/arwaadrahman/personal-website` |
| Deployment source | GitHub, branch `main` |
| Production commit | `415aec914b05404e6b0ea66c837e6ea605262051` ("docs: use preferred portfolio banner image") |
| Source of the deployment details | Vercel dashboard, read by a separate reviewer (not independently re-checked here) |

## Why the discrepancy appeared

The local `origin/main` ref was stale at `72df580` (2026-08-14). Seven commits were
pushed to GitHub on 2026-08-26 and never fetched:

```
415aec9 docs: use preferred portfolio banner image
2ab939c docs: move preferred portfolio banner into docs
585986e Add files via upload
1a3fe3f docs: finalize portfolio banner spacing
77a7836 docs: refine portfolio banner
7a05d54 docs: fix portfolio banner layout
d671976 Polish portfolio presentation and accessibility
```

`d671976` is the squashed form of the `portfolio-polish` branch (pull request #2,
`origin/portfolio-polish` at `3a4a3fa`). It introduced the metadata, modal and
navigation accessibility work, status-page copy, About copy and a README rewrite.

The original audit searched only local refs and the stale `origin/main`, and compared
them with the live site. It saw that the live site differed from the local repo and
inferred an uncommitted working tree, without running `git fetch` or `git ls-remote`
to see whether the remote had moved. That inference was wrong.

## Verification

- `git ls-remote origin` shows `main` at `415aec9`; local `HEAD` (`72df580`) is an
  ancestor of it (0 commits behind, 7 ahead), so no work was lost.
- `origin/main` was exported with `git archive`, installed with `npm ci` from its own
  lockfile and built. The output reproduces the live site exactly:
  `index-oiWZXyU2.js` and `index-DL51-3y0.css` match the live asset names, and the
  built `index.html` is byte-identical to the live `index.html`.
- `package.json` and `package-lock.json` are unchanged on `main`, so the dependency
  update on this branch does not conflict with it.

## Recovered into this branch (from `origin/main`, not rewritten)

| File | Treatment |
|---|---|
| `index.html` | Identical to `origin/main` (title, description, canonical, Open Graph, Twitter tags). |
| `src/components/ContactModal.jsx` | Identical to `origin/main` (focus trap, initial focus, Escape, focus restore, `aria-labelledby`, close-button label; the dialog's heading is hidden by CSS but still labels it). |
| `src/components/Header.jsx` | Identical to `origin/main` (`aria-expanded` / `aria-controls` on Projects, dynamic mobile menu label). |
| `src/pages/AboutPage.jsx` | Three-way merge of production copy with this branch's router-link change. |
| `src/pages/ProjectPage.jsx` | Production status copy retained verbatim and attached to the known statuses (see below). |

Not copied yet: `README.md` and `docs/portfolio-banner.png`. They do not affect
runtime behaviour and arrive when this branch is merged with `origin/main`.

## Adaptations made on top of the recovered code

- `ProjectPage.jsx`: production chooses the status note with
  `statusType === "in-progress" ? ... : ...`, which would describe any future status
  (for example "shipped") as "planned work". The same strings now sit in the status
  lookup table, and an unrecognized status shows no planned/in-progress note.
- `App.jsx`: `ContactModal` re-runs its focus management whenever `onClose` changes.
  Open/close handlers are now stable (`useCallback`) so that an unrelated re-render,
  such as an operating-system theme change while the dialog is open, no longer moves
  focus off the control the user was on. `ContactModal.jsx` itself is unmodified.

## Changes since this reconciliation (Phase 2)

The table above describes the reconciled state at commit `8204b87`. Phase 2 then
edited several of these files:

- `ContactModal.jsx` now reads contact details from `src/content/profile.js`, so it
  is no longer identical to `origin/main`.
- `Header.jsx`, `AboutPage.jsx` and `ProjectPage.jsx` were changed for the content
  layer and accessibility work. The status copy now lives in `src/content/statuses.js`.
- The mobile-menu focus limitation that exists in production is fixed on this branch:
  closing the dialog returns focus to the Menu button.

## Still unverified

- That Vercel's project settings match the reported deployment source (read by a
  separate reviewer, not re-checked here).
- Behaviour of `vercel.json` on a real Vercel deployment; only an emulated rewrite
  has been tested.
- Social preview images are intentionally absent (no `og:image` / `twitter:image`),
  matching production.

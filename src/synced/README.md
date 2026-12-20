# Public synced data

Only feeds the owner has approved for publication. Copied here from a private draft
by `npm run approve`; see `docs/publishing.md`. Do not edit by hand.

Currently one file: `github.json` (daily commit counts for this repository).

Rules for any source:

- Collect into `private/review/`, which Git ignores. Never write here directly.
- Keep an explicit allowlist of the fewest fields needed. Never save a raw response.
- Treat every value as untrusted: render it as text, and accept only `https:` URLs.
- No tokens, private data or account identifiers. These files are public, and their
  history stays in Git.
- A failed source keeps its earlier draft and the command exits with an error.
- Health (last attempt, last success, error) goes to the ignored
  `.sync-status.json`.

`src/content/` is curated and changes only with owner approval.

# Synced data

Written by `npm run sync`, one file per source. Do not edit by hand.

- `npm run sync -- --dry-run` fetches and validates without writing.
- `--source=name` runs one source. `--allow-empty` accepts a source that is now empty.
- A file changes only when its records change, so `updatedAt` is the last change,
  not the last check. The site calls a feed stale 60 days after that.
- A failed source keeps its earlier file and the command exits with an error.

`src/content/` is curated and changes only with owner approval. This folder is for
machine-written JSON. Rules any future sync must follow:

- One JSON file per source. Only a sync job writes it; no hand edits.
- Export an explicit allowlist of fields. Never save a raw API response.
- Treat every value as untrusted: render it as text, and accept only `https:` URLs.
- No tokens, private data or account identifiers. These files are public.
- A sync must never write to `src/content/`.
- Merge synced and curated data in `src/content/index.js`, not inside components.

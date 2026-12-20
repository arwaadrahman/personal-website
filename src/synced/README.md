# Synced data (not implemented yet)

Reserved for data written by automated integrations. Nothing writes here today and
nothing on the site reads from here.

`src/content/` is curated and changes only with owner approval. This folder is for
machine-written JSON. Rules any future sync must follow:

- One JSON file per source. Only a sync job writes it; no hand edits.
- Export an explicit allowlist of fields. Never save a raw API response.
- Treat every value as untrusted: render it as text, and accept only `https:` URLs.
- No tokens, private data or account identifiers. These files are public.
- A sync must never write to `src/content/`.
- Merge synced and curated data in `src/content/index.js`, not inside components.

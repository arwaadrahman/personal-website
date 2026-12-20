# Setting up the Favorites sync

The sheet is private, so reading it needs a Google service account. Only the sheet's
owner should do these steps. Until then the source reports "not configured".

## What the account can reach

It gets Viewer access to the one spreadsheet, so it could read every tab in it. The
sync asks only for the header row of the "TV Shows" tab and its `Content`, `Genre`
and `Personal Rating` columns. Keep anything sensitive in a different file.

## Steps

1. In the Google Cloud console, create a project used only for this.
2. Enable the Google Sheets API. Enable nothing else.
3. Create a service account. Give it no project roles.
4. Create a JSON key for it and save the file outside this repository.
5. In the Favorites sheet, share with the service account's email address as
   **Viewer**. Leave general access restricted.
6. The sheet ID is the long part of its address, between `/d/` and `/edit`.

## First run, on your machine

```bash
export GOOGLE_SERVICE_ACCOUNT_KEY_FILE="$HOME/path/outside/the/repo/key.json"
export FAVORITES_SHEET_ID="paste-the-id"
npm run sync -- --source=favorites
git diff src/synced/favorites.json
```

Read the diff before committing: everything in it becomes public. To keep a title
off the site, add it to `hidden` in `src/content/sources.js` and run the sync again.

## Scheduled runs (needs separate authorization)

Add two GitHub Actions secrets, `GOOGLE_SERVICE_ACCOUNT_KEY` (the whole JSON file)
and `FAVORITES_SHEET_ID`. Once scheduling is enabled, rating changes publish without
review. This repository's workflow logs are public; the sync prints only counts,
column names and error types.

## Revoking

Remove the service account from the sheet's sharing list and delete its key.

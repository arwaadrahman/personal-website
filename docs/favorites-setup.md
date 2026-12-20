# Setting up the Favorites sync

The sheet is private, so reading it needs a Google service account. Only the sheet's
owner should do these steps. Until then the source reports "not configured".

## What the account can reach

It gets Viewer access to the one spreadsheet, so it could read every tab in it. The
sync asks only for the header row of the "TV Shows" tab and its `Content` and
`Personal Rating` columns. Keep anything sensitive in a different file.

## Common steps

1. In the Google Cloud console, create a project used only for this.
2. Enable the Google Sheets API.
3. Create a service account. Give it no project roles.
4. In the Favorites sheet, share with the service account's email address as
   **Viewer**. Leave general access restricted.
5. The sheet ID is the long part of its address, between `/d/` and `/edit`.

Then choose one way to authenticate. **Keyless is recommended:** there is no
long-lived secret to leak or rotate.

## Keyless: first run on your machine

Also enable the IAM Service Account Credentials API. On the service account, grant
your own Google account **Service Account Token Creator** (that account only, not
the project). Then:

```bash
gcloud auth login
export FAVORITES_SHEET_ID="paste-the-id"
SA="name@project-id.iam.gserviceaccount.com"
export GOOGLE_ACCESS_TOKEN="$(curl -s -X POST \
  -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  -H "Content-Type: application/json" \
  -d '{"scope":["https://www.googleapis.com/auth/spreadsheets.readonly"],"lifetime":"600s"}' \
  "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${SA}:generateAccessToken" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["accessToken"])')"
npm run sync -- --source=favorites
cat private/review/favorites.json   # private draft; see publishing.md
unset GOOGLE_ACCESS_TOKEN
```

## Keyless: scheduled runs (Workload Identity Federation)

GitHub Actions proves its identity to Google with a signed token, so no key is
stored. Also enable the IAM Credentials and Security Token Service APIs.

```bash
PROJECT_ID="project-id"
PROJECT_NUMBER="123456789"
SA="name@$PROJECT_ID.iam.gserviceaccount.com"
REPO_ID="$(gh api repos/arwaadrahman/personal-website --jq .id)"   # or read it from the API in a browser

gcloud iam workload-identity-pools create github --project="$PROJECT_ID" --location=global

gcloud iam workload-identity-pools providers create-oidc website \
  --project="$PROJECT_ID" --location=global --workload-identity-pool=github \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
  --attribute-condition="assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main'"

gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$PROJECT_ID" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github/attribute.repository_id/$REPO_ID"
```

The condition admits only this repository's `main` branch. The workflow only checks
that the sheet can be read; it saves and publishes nothing. If scheduling is ever
authorized, it needs these changes (not made yet):

```yaml
permissions:
    contents: read
    id-token: write # lets the job request its identity token

# before the sync step
- id: google
  uses: google-github-actions/auth@9f7340860df7cdfaba9f643d21e26ff0024a5e77 # v3
  with:
      workload_identity_provider: projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github/providers/website
      service_account: name@project-id.iam.gserviceaccount.com
      token_format: access_token
      access_token_scopes: https://www.googleapis.com/auth/spreadsheets.readonly
      create_credentials_file: false

# in the sync step's env, replacing GOOGLE_SERVICE_ACCOUNT_KEY
GOOGLE_ACCESS_TOKEN: ${{ steps.google.outputs.access_token }}
```

Add the sheet ID as the Actions secret `FAVORITES_SHEET_ID`.

## Alternative: a JSON key

Create a JSON key for the service account and save it outside this repository.

```bash
export GOOGLE_SERVICE_ACCOUNT_KEY_FILE="$HOME/path/outside/the/repo/key.json"
export FAVORITES_SHEET_ID="paste-the-id"
npm run sync -- --source=favorites
cat private/review/favorites.json   # private draft; see publishing.md
```

For scheduled runs, add the Actions secrets `GOOGLE_SERVICE_ACCOUNT_KEY` (the whole
file) and `FAVORITES_SHEET_ID`.

## Before publishing

The sync writes a private draft. Choose what to show as described in
`publishing.md`; ratings and genres are never published. To keep a title out of the
draft, add it to `hidden` in `src/content/sources.js`. This repository's workflow
logs are public; the sync prints only counts, column names and error types.

## Revoking

Remove the service account from the sheet's sharing list, then delete any key, the
workload identity provider and the token creator grant.

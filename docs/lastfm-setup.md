# Setting up In rotation (Last.fm)

The About page can list your five most-listened-to artists. It stays hidden, and the
sync writes nothing, until the steps below are done.

## Before you start

From the [API terms of service](https://www.last.fm/api/tos), in brief. Read them
yourself; this is not legal advice.

- An active **Last.fm Pro** account is required.
- Use is limited to small, non-commercial personal projects.
- Pages using the API need **Last.fm's written approval** before being public.
- Artwork and logos are not licensed, so the section is text only.
- Stored data must be temporary and kept up to date.

## Steps

1. Have a Last.fm account with Pro, with your music service scrobbling to it.
2. Create an [API account](https://www.last.fm/api/account/create). Keep the API
   key. The shared secret is not used; do not store it anywhere.
3. Request approval (below). Wait for a written yes.
4. Record its date as `music.writtenApproval` in `src/content/sources.js`, for
   example `writtenApproval: "2027-01-15"`, and follow any conditions attached.
5. Preview, then write:

```bash
read -rs LASTFM_API_KEY && export LASTFM_API_KEY     # not saved in shell history
export LASTFM_USERNAME="your-username"
npm run sync -- --source=music --dry-run             # works before approval
npm run sync -- --source=music
git diff src/synced/music.json                       # review before committing
```

For the GitHub Actions workflow, add repository secrets named `LASTFM_API_KEY` and
`LASTFM_USERNAME`. Vercel needs neither. Never use a `VITE_` prefix or commit them.
The workflow stays disabled unless the variable `SYNC_ENABLED` is `true`.

## Approval request

The terms name no address for approvals. The API introduction publishes
`partners@last.fm` for commercial enquiries, which is the closest contact. A draft:

> Subject: Approval to show my top artists on my personal website
>
> I run a non-commercial personal website, arwaadrahman.com, and have a Last.fm Pro
> account. I would like its About page to show my own five top artists for the past
> month, using user.getTopArtists, refreshed once a month: artist name, rank and a
> link to the artist page, with "Powered by AudioScrobbler and Last.fm" and a link
> to your terms. No images, play counts or timestamps.
>
> Please confirm in writing that this is approved, and:
> 1. The snapshot is a JSON file in a public Git repository, so earlier months stay
>    in its history. Is that acceptable under the temporary-storage terms?
> 2. Must the section also link to my Last.fm profile? I would prefer not to
>    publish my username.

If the answer to the first is no, do not commit the file; the storage design has to
change first.

## How it behaves

- Uses Last.fm's rolling `1month` period, not a calendar month, and says so.
- Fetches once per UTC calendar month. Later runs report "not due".
- A failed or empty response keeps the previous snapshot.
- The section is hidden once the snapshot is over 70 days old. This is checked in
  the visitor's browser, so the old file is still in the built site.
- The new file reaches the site only when committed and deployed.

## Privacy

- Only rank, artist name and artist link are saved. No username, play counts,
  timestamps, track history or raw responses.
- Git history keeps every committed snapshot, a month-by-month record of your taste.
- Your username is not published by this site. If your Last.fm profile is public,
  anyone who knows the username can see your listening there.
- Check each new list before committing; an artist name can say something personal.

## Turning it off

Set `writtenApproval` back to `null`, restore `src/synced/music.json` to an empty
`items` list with `"updatedAt": null`, deploy, and remove the two secrets. The terms
require deleting stored data if your API access ends.

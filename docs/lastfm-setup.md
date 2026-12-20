# Last.fm (disabled)

Last.fm is not in use and the site has no view for its data. Music on the About page
is chosen by hand (`publishing.md`). These notes are kept in case that changes; the
sync would write only a private draft.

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
5. Preview with `npm run sync -- --source=music --dry-run`. The variables are
   `LASTFM_API_KEY` and `LASTFM_USERNAME`; never use a `VITE_` prefix or commit them.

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

## If it is ever used

Check the terms again first. Showing a ranked list would need a new view and a new
decision about storing it in a public repository.

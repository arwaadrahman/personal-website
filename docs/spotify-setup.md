# Setting up the Spotify section

Until these steps are done the section reads "Not connected yet". Never paste the
secret or token into chat, an issue or a file in this repository.

## Before you start

- Spotify Premium on the account that owns the app (required for the Personal tier).
- Read the open question under "Policy" below.

## Steps

1. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard),
   create an app. Do not name it after Spotify. Choose Web API.
2. Add the redirect URI `http://127.0.0.1:8888/callback` exactly.
3. Note the client ID and client secret.
4. In this repository run `node scripts/spotify-authorize.js`, sign in and approve.
   It asks for one permission, `user-top-read`.
5. In Vercel, under Project Settings, Environment Variables, add
   `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` (the
   contents of `~/.spotify-refresh-token`). Mark them Sensitive. Select **Preview**
   only until you have checked the result. Never prefix them with `VITE_`.
6. Delete `~/.spotify-refresh-token`, then redeploy the branch.

## Upkeep

The refresh token expires 180 days after you approve. The section then reads
"Not available right now". Repeat steps 4 to 6. Set a reminder; nothing sends one.

`npm run dev` does not run the function, so the section shows as unavailable there.

## Disconnecting

Remove the app under [account apps](https://www.spotify.com/account/apps/), delete
the three Vercel variables and redeploy. Cached responses expire within six hours.

## Policy

Checked 20 December 2026: Developer Terms (updated 8 December 2026), Developer
Policy, design guidelines and the access tier pages.

How this follows them: one permission; Spotify logo, artist links and unaltered
artwork; nothing stored; responses cached for at most six hours; a disconnect path.

**Open question, for the owner to decide:** the Terms license apps "for private
personal use by you or your end users", and the Personal tier is for a personal,
non-commercial project. Showing your own results on a public portfolio is not
expressly permitted or forbidden. Spotify could disagree and revoke the app. To be
certain, ask Spotify first, or skip the API and link or embed hand-picked artists.

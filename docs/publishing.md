# Reviewing and publishing personal content

Collected data is a private draft. It becomes public only when you edit a content
file, read the diff and commit it. Nothing publishes itself.

```bash
npm run review                  # what is due, what is waiting
npm run sync                    # collect drafts into private/review/ (ignored by Git)
npm run sync -- --dry-run       # check sources without saving anything
```

Never commit anything from `private/`, or paste it into issues or pull requests.
Review dates are kept there too, so no update timestamps are published.

## Current Rotation: weekly

One thing you are listening to, watching and reading, in `src/content/interests.js`.
Change a value, or delete an entry that is no longer true. This is manual: music
integrations are disabled, and no permitted source for the rest was set up.

## Favorites: monthly

Up to three artists, three movies and three TV shows, as plain titles, in
`src/content/entertainment.js`. Empty groups are not shown. The build rejects
ratings, dates, extra fields and longer lists.

- **TV shows:** pick from `private/review/favorites.json`, your highest rated five.
  An equal `rank` is a tie; you choose. Sheet setup: `favorites-setup.md`.
- **Movies:** your own choice, such as the favorites on your Letterboxd profile.
  Recently watched films are not favorites, and the diary is not collected.
- **Artists:** your own monthly choice. Last.fm stays disabled.

After a review, run `npm run review -- --done=rotation` or `--done=favorites`, then:

```bash
npm run test:all
```

Commit only what you reviewed. It reaches the live site only when deployed.

## Automation

`.github/workflows/sync.yml` stays disabled. If enabled, it only checks that sources
can be read and validated: it saves, commits and uploads nothing, and this public
repository's logs show counts and statuses. Drafts are collected by running the
sync on your own machine.

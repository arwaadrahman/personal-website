# Reviewing and publishing personal content

Collected data is a private draft. It becomes public only when you choose it,
look at the diff and commit it.

```bash
npm run sync                              # drafts go to private/review/ (ignored by Git)
npm run sync -- --dry-run                 # check sources without saving anything
```

Never commit anything from `private/`, or paste it into issues or pull requests.

## Favorites

Edit `src/content/entertainment.js`. Titles and names only: up to three TV shows,
one currently watching, three movies and three music artists. Empty groups are not
shown. The build rejects ratings, dates, extra fields and longer lists.

- **TV shows:** pick from `private/review/favorites.json`, your highest rated five.
  Equal `rank` means a tie; you choose. The sheet setup is in `favorites-setup.md`.
- **Currently watching:** name it yourself. It is not read from any service.
- **Movies:** your own choice, such as the favorites on your Letterboxd profile.
  Recently watched films are not favorites, and the diary is no longer collected.
- **Music:** your own monthly choice. Last.fm stays disabled.

## GitHub activity

```bash
npm run approve -- --source=github        # copies the draft to src/synced/github.json
git diff src/synced/github.json
```

## Then

```bash
npm run test:all
```

Commit only what you reviewed. It reaches the live site only when deployed.

## Automation

`.github/workflows/sync.yml` stays disabled. If enabled, it only checks that sources
can be read and validated: it saves, commits and uploads nothing, and this public
repository's logs show counts and statuses. Drafts are collected by running the
sync on your own machine.

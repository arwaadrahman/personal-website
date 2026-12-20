# Updating learning progress

The Learning page and the home summary are built from two files:

- `src/content/learning.js`: what you are studying (courses, modules, topics, target).
- `src/content/progress.js`: what you have done. This is the one you edit.

Nothing is counted until you record it. Everything in both files is public.

## Add a record

A solved problem, in `solvedProblems`:

```js
{ slug: "two-sum", title: "Two Sum", topic: "arrays-hashing", solvedOn: "2027-01-02" },
```

`slug` is the last part of the problem's address, `leetcode.com/problems/<slug>/`.
Topics: `arrays-hashing`, `two-pointers`, `sliding-window`, `stacks`,
`binary-search`, `linked-lists`. To add a topic, add it in `learning.js` first. A
problem has one topic and is counted once. Record only problems you solved yourself.

A finished module, in `completedModules` (`learned` is optional):

```js
{ module: "supervised-1", completedOn: "2027-01-02", learned: ["Cost functions"] },
```

Module IDs are `supervised-1` to `-3`, `advanced-1` to `-4` and `unsupervised-1` to
`-3`, in course order.

A milestone, in `milestones`:

```js
{ goal: "machine-learning-specialization", date: "2027-01-02", title: "Finished course 1" },
```

The other goal ID is `python-problem-solving`.

## Publish it

```bash
npm run validate   # unknown IDs, duplicates, future dates, extra fields
npm run dev        # look at /learning
```

Commit and push `progress.js`. It goes live only when deployed. The build runs the
same validation and fails on a bad record.

## Status

Change `statusType` in `learning.js` yourself. `completed` is rejected unless every
module is recorded, or the problem target is met. Certificates are not tracked.

## Automation

There is no automated import. No official, permitted way to read one learner's
progress from Coursera or LeetCode was found (checked December 2026): Coursera's
APIs are offered to business and partner accounts, and LeetCode's
[terms](https://leetcode.com/terms) forbid scraping and crawling. Do not use
unofficial endpoints, session cookies or account credentials.

A future source only has to produce records shaped like the ones above and merge
them in `src/content/index.js`; the pages need no change. It could be a Favorites
spreadsheet tab, for example columns `Slug`, `Title`, `Topic`, `Solved on`. That is
not built. It would need its own sync source and field allowlist, and its records
would be published without a commit to review unless the sync keeps that step.

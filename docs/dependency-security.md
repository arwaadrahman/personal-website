# Development dependency security

## Update of 2026-12-19

`npm audit` reported 9 vulnerabilities (2 critical, 3 high, 4 moderate), all in
development dependencies. The production audit (`npm audit --omit=dev`) reported none,
before and after. After the update, both report 0.

| Package | From | To | Pulled in by |
|---|---|---|---|
| vite | 8.1.5 | 8.1.7 | direct |
| eslint | 10.7.0 | 10.15.0 | direct |
| minimatch | 10.2.5 | 11.0.10 | eslint, @eslint/config-array |
| brace-expansion | 5.0.9 | 5.0.12 | minimatch |
| cross-spawn | 7.0.6 | 7.1.1 | eslint |
| semver | 6.3.1 | 6.3.2 | eslint-plugin-react-hooks > @babel/core |
| zod | 4.4.3 | 4.6.6 | eslint-plugin-react-hooks |
| source-map-js | 1.2.1 | 1.2.2 | vite > postcss |

ESLint had to move to 10.15.0, the first release that uses a patched minimatch. That
also brought newer major versions of its cache packages (`file-entry-cache`,
`flat-cache`, `keyv`) and new transitive packages from the same family. No direct
dependency changed major version.

Versions were chosen as the lowest patched release where possible, with nothing newer
than two weeks old.

## Standing precautions

- Run the dev and preview servers on localhost (the default). Do not pass `--host`
  unless the owner has authorized network access.
- Install with `npm ci` so the lockfile is respected.
- An audit result is a point-in-time check against published advisories. It does not
  show that a package is safe.

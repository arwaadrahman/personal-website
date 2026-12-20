# CLAUDE.md

## Project identity

- Project: Arwaad — Personal Website
- Repository: arwaadrahman/personal-website
- Stack: React, JavaScript, Vite, React Router, Vercel
- Purpose: Personal portfolio, project showcases, academic information and automated content integrations.
- Product direction: an evolving, dashboard-inspired personal portfolio with automated content integrations.

## Standing rules

- Preserve the existing visual identity unless explicitly instructed otherwise.
- Distinguish implemented functionality from planned functionality in all content and UI.
- Never expose credentials or private personal information.
- Never publish substantive personal or professional content without owner approval.
- Fetch relevant remote Git references before making assumptions about production or repository history.
- Never merge to main or deploy to production without explicit authorization.

## Git workflow

- Create small, meaningful commits after completing and validating coherent units of work.
- Use descriptive Conventional Commit messages.
- Keep unrelated changes in separate commits.
- Inspect staged changes before committing.
- Never commit credentials, private data, generated build artifacts or backup files.
- Push validated milestones to the designated development branch when authorized.
- Never merge into main or deploy to production without explicit owner approval.
- Never fabricate contributions, backdate commits or make meaningless commits solely to increase contribution counts.
- Report commit hashes and summaries after every implementation phase.

## Project identity and execution guard

The owner operates multiple Claude Code instances simultaneously, including instances for Personal Website, RooMe, Ion OS and potentially other projects. Prompts intended for another project may accidentally be pasted into this session.

Before executing any implementation request:

1. Verify that the request belongs to this repository and its product scope.
2. Check any specified repository, branch, project name and development phase against the current environment.
3. If the prompt belongs to another project, contains conflicting identifiers, appears to be intended for another Claude Code instance, or is materially ambiguous about its intended repository, immediately stop.
4. Do not execute commands, modify files, install dependencies, commit, push or deploy in response to a mismatched prompt.
5. Explicitly notify the owner of the mismatch and wait for clarification.
6. Do not reinterpret an unrelated prompt as a feature request for this project.

Example warning:

PROJECT MISMATCH — This session is working on Personal Website, but your prompt appears to belong to RooMe. No implementation actions have been taken.

Apply these safeguards throughout all future development sessions.

## Mandatory security requirements

Treat security and privacy as acceptance criteria for every implementation phase.

- Assume all frontend code, static assets, GitHub history and browser-visible network requests can be inspected by anyone.
- Never rely on hidden URLs, frontend route guards, localStorage values or client-side role checks as security boundaries.
- Do not introduce an admin interface, authentication system, public write endpoint or database without explicit architectural approval.
- Enforce authentication and authorization server-side for every privileged operation. Deny access by default.
- Never expose API secrets, refresh tokens, passwords or privileged credentials in frontend bundles, VITE_ variables, repository files, logs or public JSON.
- Use minimal credential permissions and explicitly allowlist fields exported by integrations.
- Treat all external API responses, RSS content, spreadsheet values and AI-generated content as untrusted input.
- Never automatically publish private or sensitive personal information.
- Review security implications of new dependencies, routes, APIs and deployment configurations.
- Validate authorization with negative tests, including direct URL access and unauthenticated requests.
- Never weaken deployment protection merely to make testing easier.
- Report security limitations, untested assumptions and potential vulnerabilities in every implementation summary.
- Passing lint, build and dependency audits does not establish that the application is secure.

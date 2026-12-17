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

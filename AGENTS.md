# AGENTS.md — Babel (`voice-tasker`)

Shared rules for Claude Code, Codex, Antigravity, and other agents.

- **Tier:** `tier1` (capture pipeline). Always open a Pull Request; never self-merge or deploy except via the scoped weekly `BABEL TAG SYNC` `TAGS` array rule.
- **Public repo:** Do not commit personal details, tokens, or private URLs.
- **Build & Verify:** `npm run build` (`tsc -b && vite build`) must exit 0. Deploy to GitHub Pages uses `npm run deploy` (`gh-pages -d dist`); pushing `main` alone does not deploy.
- **Keep `TAGS` intact:** `src/components/ReviewScreen.tsx` line `const TAGS = [...]` is parsed by weekly tag sync; preserve its single-line array format.

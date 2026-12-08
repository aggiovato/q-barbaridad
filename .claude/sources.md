# External sources

Every external resource copied into the repo, with its exact revision. To update: pick a new
revision, review the diff and update this table.

| Resource                              | Local path                                            | Origin and revision                                                                        | Date       | Licence         | Reason                                                          |
| ------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------- | --------------- | --------------------------------------------------------------- |
| Skill `vercel-react-best-practices`   | `.claude/skills/react-best-practices/`                | https://github.com/vercel-labs/agent-skills @ `5a37a6329fbad3666c3207392a6a7c0110e92efb`   | 2026-12-08 | MIT             | React performance rules (Next.js-only rules do not apply here). |
| Skill `vercel-composition-patterns`   | `.claude/skills/composition-patterns/`                | same commit                                                                                | 2026-12-08 | MIT             | Component API design, React 19.                                 |
| Skill `vercel-react-view-transitions` | `.claude/skills/react-view-transitions/`              | same commit                                                                                | 2026-12-08 | MIT             | Motion between UI states without libraries.                     |
| Skill `react-router`                  | `.claude/skills/react-router/`                        | Shipped by Cloudflare's `create-cloudflare` React Router template (C3), React Router 8.5.3 | 2026-12-08 | MIT             | Framework-mode routes, loaders, actions, meta.                  |
| Barlow (400–700, latin)               | `@fontsource/barlow` 5.3.1 (self-hosted by the build) | https://github.com/jpt/barlow via Fontsource                                               | 2026-12-08 | OFL-1.1         | Brand typeface from Caja Clara, served locally for offline use. |
| Logo reference                        | `docs/brand/logo-reference.png`                       | Supplied by the owner (raster, not final)                                                  | 2026-12-08 | Project artwork | Source for the provisional `Logo` and the palette.              |

Rules in `.claude/rules/` are adapted from the owner's `portfolio` and `super3t` repositories.

## Toolchain (recorded at project creation)

| Tool                                               | Version           |
| -------------------------------------------------- | ----------------- |
| Node / pnpm                                        | 24.22.3 / 12.26.0 |
| TypeScript                                         | 7.0.2             |
| React / React DOM                                  | 19.3.1            |
| React Router (`react-router`, `@react-router/dev`) | 8.5.3             |
| Vite / @vitejs/plugin-react                        | 8.4.1 / 6.3.0     |
| Tailwind CSS / @tailwindcss/vite                   | 4.3.5             |
| vite-plugin-pwa                                    | 2.0.0             |
| wrangler / @cloudflare/vite-plugin                 | 4.171.0 / 1.72.1  |
| lucide-react                                       | 1.88.0            |

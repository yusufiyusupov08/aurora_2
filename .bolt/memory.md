# Project memory

## Product intent & audience

- Web application intended for public production deployment via Bolt's built-in publisher.

## Brand personality & voice

- Not yet inferred from current context.

## Visual design & UX direction

- Single-page application (SPA) architecture; requires client-side routing fallback (catch-all redirect to `index.html`).

## Decisions, constraints & rationale

- App files were moved from `Bolt/` subfolder to the project root so Bolt's publisher can detect the build configuration; the publisher expects package files, build script, and `dist` output at the top level.
- Build tool: Vite; output directory is `dist`.
- `netlify.toml` was removed — Bolt runs its own build before any host config applies, so it was unnecessary.
- SPA catch-all redirect rule is still present in the build output for page refresh support.
- Build and lint verified to pass cleanly at the project root.
- Unrelated folders (photos, Appsmith) were left untouched during the move.

## Open questions & assumptions

- Bolt's publisher is assumed to be the primary deployment path; other hosts may need their own config if added later.
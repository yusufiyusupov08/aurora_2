# Project memory

## Product intent & audience

- Web application intended for public production deployment.
- App source lives in a `Bolt/` subfolder, not at the project root.

## Brand personality & voice

- Not yet inferred from current context.

## Visual design & UX direction

- Single-page application (SPA) architecture; requires client-side routing fallback (catch-all redirect to `index.html`).

## Decisions, constraints & rationale

- Build tool: Vite; output directory is `dist` (made explicit in `Bolt/vite.config.ts` for deployment scanner detection).
- Deployment target: Netlify.
- Root-level `netlify.toml` added because publishers scan the project root, but the actual app and build are in the `Bolt/` subfolder. It specifies the base directory, build command, and `dist` publish directory.
- `Bolt/public/_redirects` contains a SPA catch-all rule; Vite copies it into `dist` during build.
- Build verified to complete successfully with `_redirects` present in output.

## Open questions & assumptions

- Netlify is assumed to be the primary/only deployment target; other hosts may need equivalent config if added later.
- Whether the app will remain in the `Bolt/` subfolder or may eventually move to the project root is unresolved.
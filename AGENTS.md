# upDraw API Renderer instructions

This repository is intentionally lightweight.

## Constraints

- Do not add Vite, React, Vue, Angular, Svelte, Next.js, Playwright, Puppeteer, or backend server dependencies.
- Do not add PNG export unless explicitly requested.
- Keep output files standalone.
- Prefer plain Node.js ES modules.
- Keep the CLI dependency-free.
- HTML output must work when opened directly from the filesystem.
- SVG output should be standalone.
- Markdown output should be deterministic.

## Commands

- `npm run render:example` renders the sample into `out/`.
- `npm run check` should run without errors.

## Done means

- Example JSON validates.
- HTML, SVG, MD, and normalized JSON can be generated.
- The generated HTML opens directly in a browser and supports pan/zoom/download.

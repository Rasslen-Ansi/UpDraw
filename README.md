# upDraw API Renderer

upDraw API Renderer turns an API endpoint overview JSON file into static presentation artifacts:

- standalone HTML
- standalone SVG
- Markdown
- optional normalized JSON

The HTML output is self-contained and can be opened directly from the filesystem. It shows a dark, zoomable, pannable artboard with endpoint cards designed for technical review and presentation.

## What It Does Not Do

- No PNG export in this MVP.
- No backend server.
- No browser build step.
- No Vite, React, Vue, Angular, Svelte, Next.js, Playwright, Puppeteer, Figma, or canvas drawing libraries.

## Quickstart

```bash
npm install
npm run render:example
open out/programs-api.html
```

On Linux, `open` may be `xdg-open`. On Windows, open `out/programs-api.html` manually or use `--open`.

## CLI Usage

```bash
node bin/render-api-overview.mjs <input-json> [options]
```

Options:

```text
--out <dir>              Output directory. Default: ./out
--name <name>            Base output filename. Default: slugified JSON title
--formats <list>         Comma-separated formats. Default: html
                         Supported: html,svg,md,json,all
--width <number>         Artboard width. Default: 1280
--open                   Open generated HTML in the default browser
--help                   Print usage
```

## Supported Formats

```text
html -> <name>.html
svg  -> <name>.svg
md   -> <name>.md
json -> <name>.normalized.json
all  -> html,svg,md,json
```

## Input JSON Contract Summary

Only this MVP document type is supported:

```json
{
  "docType": "api-endpoint-overview",
  "schemaVersion": 1
}
```

Required top-level fields are `docType`, `schemaVersion`, `title`, `source.files`, and `endpoints`.

Each endpoint requires `id`, `method`, `path`, `routeParams`, `auth`, and `response`. Auth requires `summary` and `checks`. Response requires `type`.

Request, query params, errors, notes, and nested field children are optional.

## Examples

```bash
node bin/render-api-overview.mjs examples/programs-api.example.json --formats html
node bin/render-api-overview.mjs examples/programs-api.example.json --formats html,md
node bin/render-api-overview.mjs examples/programs-api.example.json --formats all --out presentation --name programs-api
node bin/render-api-overview.mjs examples/programs-api.example.json --formats html --open
```

## Standalone HTML

The generated HTML embeds CSS, browser JavaScript, source JSON, Markdown, SVG, and normalized JSON. It works without a local server or external assets.

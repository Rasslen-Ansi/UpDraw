#!/usr/bin/env node
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve, join } from "node:path";
import { validateApiOverview } from "../src/schema/validateApiOverview.mjs";
import { renderApiOverviewHtml } from "../src/renderers/renderApiOverviewHtml.mjs";
import { renderApiOverviewMarkdown } from "../src/renderers/renderApiOverviewMarkdown.mjs";
import { renderApiOverviewSvg } from "../src/renderers/renderApiOverviewSvg.mjs";
import { openFile } from "../src/utils/openFile.mjs";
import { slugify } from "../src/utils/slugify.mjs";
import { writeFileSafe } from "../src/utils/writeFileSafe.mjs";

const SUPPORTED_FORMATS = new Set(["html", "svg", "md", "json", "all"]);

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help) {
    printUsage();
    return;
  }

  if (!parsed.input) {
    printUsage();
    throw new Error("Missing input JSON file.");
  }

  const inputPath = resolve(parsed.input);
  await assertFileExists(inputPath);

  const doc = await readJson(inputPath);
  const validation = validateApiOverview(doc);
  if (!validation.valid) {
    console.error("Schema validation failed:");
    validation.errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
  }

  const formats = expandFormats(parsed.formats);
  const width = parsed.width ?? 1280;
  const name = parsed.name ?? slugify(doc.title);
  const outDir = resolve(parsed.out ?? "out");
  const normalizedJson = `${JSON.stringify(doc, null, 2)}\n`;
  const markdown = renderApiOverviewMarkdown(doc);
  const svg = renderApiOverviewSvg(doc, { width });
  const html = renderApiOverviewHtml(doc, {
    width,
    markdown,
    svg,
    normalizedJson
  });

  const written = [];

  if (formats.has("html")) {
    written.push(await writeOutput(outDir, `${name}.html`, html));
  }
  if (formats.has("svg")) {
    written.push(await writeOutput(outDir, `${name}.svg`, svg));
  }
  if (formats.has("md")) {
    written.push(await writeOutput(outDir, `${name}.md`, markdown));
  }
  if (formats.has("json")) {
    written.push(await writeOutput(outDir, `${name}.normalized.json`, normalizedJson));
  }

  written.forEach((filePath) => console.log(`Wrote ${filePath}`));

  if (parsed.open) {
    const htmlPath = join(outDir, `${name}.html`);
    if (formats.has("html")) {
      await openFile(htmlPath);
    } else {
      console.warn("--open was provided, but html was not requested.");
      console.warn(`HTML path would be: ${htmlPath}`);
    }
  }
}

function parseArgs(args) {
  const result = {
    out: "out",
    formats: "html",
    width: 1280,
    open: false,
    help: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--help") {
      result.help = true;
      continue;
    }

    if (arg === "--open") {
      result.open = true;
      continue;
    }

    if (arg === "--out") {
      result.out = readOptionValue(args, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--name") {
      result.name = slugify(readOptionValue(args, index, arg));
      index += 1;
      continue;
    }

    if (arg === "--formats") {
      result.formats = readOptionValue(args, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--width") {
      const width = Number(readOptionValue(args, index, arg));
      if (!Number.isFinite(width) || width < 320) {
        throw new Error("--width must be a number greater than or equal to 320.");
      }
      result.width = Math.round(width);
      index += 1;
      continue;
    }

    if (arg.startsWith("--")) {
      throw new Error(`Unsupported option: ${arg}`);
    }

    if (result.input) {
      throw new Error(`Unexpected argument: ${arg}`);
    }

    result.input = arg;
  }

  return result;
}

function readOptionValue(args, index, option) {
  const value = args[index + 1];
  if (!value || value.startsWith("--")) {
    throw new Error(`${option} requires a value.`);
  }
  return value;
}

function expandFormats(value) {
  const requested = String(value ?? "html")
    .split(",")
    .map((format) => format.trim().toLowerCase())
    .filter(Boolean);

  if (requested.length === 0) {
    throw new Error("--formats must include at least one format.");
  }

  requested.forEach((format) => {
    if (!SUPPORTED_FORMATS.has(format)) {
      throw new Error(`Unsupported format "${format}". Supported formats: html, svg, md, json, all.`);
    }
  });

  if (requested.includes("all")) {
    return new Set(["html", "svg", "md", "json"]);
  }

  return new Set(requested);
}

async function assertFileExists(filePath) {
  try {
    await access(filePath, constants.R_OK);
  } catch {
    throw new Error(`Input JSON file does not exist or is not readable: ${filePath}`);
  }
}

async function readJson(filePath) {
  const raw = await readFile(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
  }
}

async function writeOutput(outDir, fileName, contents) {
  const filePath = join(outDir, fileName);
  await writeFileSafe(filePath, contents);
  return filePath;
}

function printUsage() {
  console.log(`Usage:
  node bin/render-api-overview.mjs <input-json> [options]

Options:
  --out <dir>              Output directory. Default: ./out
  --name <name>            Base output filename. Default: slugified JSON title
  --formats <list>         Comma-separated formats. Default: html
                           Supported: html,svg,md,json,all
  --width <number>         Artboard width. Default: 1280
  --open                   Open generated HTML in the default browser
  --help                   Print usage

Examples:
  node bin/render-api-overview.mjs examples/programs-api.example.json
  node bin/render-api-overview.mjs examples/programs-api.example.json --formats all
  node bin/render-api-overview.mjs examples/programs-api.example.json --formats html,md
  node bin/render-api-overview.mjs examples/programs-api.example.json --formats svg
  node bin/render-api-overview.mjs examples/programs-api.example.json --out ./presentation --name programs-api
  node bin/render-api-overview.mjs examples/programs-api.example.json --formats html --open`);
}

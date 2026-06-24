import { apiOverviewStyles } from "../styles/apiOverviewStyles.mjs";
import { escapeAttribute, escapeHtml } from "../utils/escapeHtml.mjs";
import { jsonForScript } from "../utils/jsonForScript.mjs";

const AUTH_BADGES = {
  featureFlag: "FEATURE FLAG",
  rightId: "RIGHT ID",
  policy: "POLICY",
  role: "ROLE",
  permission: "PERMISSION",
  anonymous: "ANONYMOUS",
  customGuard: "GUARD",
  unknown: "AUTH"
};

export function renderApiOverviewHtml(doc, options = {}) {
  const width = options.width ?? 1280;
  const markdown = options.markdown ?? "";
  const svg = options.svg ?? "";
  const normalizedJson = options.normalizedJson ?? JSON.stringify(doc, null, 2);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(doc.title)} - upDraw API Overview</title>
  <style>${apiOverviewStyles}</style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-title">upDraw API Overview</div>
    <button id="zoom-in" type="button">Zoom In</button>
    <button id="zoom-out" type="button">Zoom Out</button>
    <button id="fit" type="button">Fit</button>
    <button id="reset" type="button">Reset</button>
    <button id="download-md" type="button">Download MD</button>
    <button id="download-svg" type="button">Download SVG</button>
    <button id="download-json" type="button">Download JSON</button>
  </div>

  <main class="viewport" id="viewport">
    ${renderArtboardHtml(doc, { width, className: "artboard updraw-artboard" })}
  </main>

  <script type="application/json" id="updraw-data">${jsonForScript(doc)}</script>
  <script type="application/json" id="updraw-exports">${jsonForScript({
    markdown,
    svg,
    json: normalizedJson
  })}</script>
  <script>
(() => {
  const viewport = document.getElementById("viewport");
  const artboard = document.getElementById("artboard");
  const data = JSON.parse(document.getElementById("updraw-data").textContent);
  const exportsData = JSON.parse(document.getElementById("updraw-exports").textContent);
  const baseName = (data.title || "api-overview").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "api-overview";

  const state = { scale: 1, x: 60, y: 60 };
  const drag = { active: false, startX: 0, startY: 0, originX: 0, originY: 0 };

  function clampScale(scale) {
    return Math.min(2.5, Math.max(0.2, scale));
  }

  function applyTransform() {
    artboard.style.transform = \`translate(\${state.x}px, \${state.y}px) scale(\${state.scale})\`;
  }

  function setScale(nextScale, centerX = viewport.clientWidth / 2, centerY = viewport.clientHeight / 2) {
    const previousScale = state.scale;
    const next = clampScale(nextScale);
    const worldX = (centerX - state.x) / previousScale;
    const worldY = (centerY - state.y) / previousScale;
    state.scale = next;
    state.x = centerX - worldX * next;
    state.y = centerY - worldY * next;
    applyTransform();
  }

  function fit() {
    const padding = 80;
    const width = artboard.offsetWidth;
    const height = artboard.scrollHeight;
    state.scale = clampScale(Math.min((viewport.clientWidth - padding) / width, (viewport.clientHeight - padding) / height, 1));
    state.x = Math.max(24, (viewport.clientWidth - width * state.scale) / 2);
    state.y = Math.max(24, (viewport.clientHeight - height * state.scale) / 2);
    applyTransform();
  }

  function reset() {
    state.scale = 1;
    state.x = Math.max(24, (viewport.clientWidth - artboard.offsetWidth) / 2);
    state.y = 40;
    applyTransform();
  }

  function download(filename, contents, mimeType) {
    const blob = new Blob([contents], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  document.getElementById("zoom-in").addEventListener("click", () => setScale(state.scale * 1.16));
  document.getElementById("zoom-out").addEventListener("click", () => setScale(state.scale / 1.16));
  document.getElementById("fit").addEventListener("click", fit);
  document.getElementById("reset").addEventListener("click", reset);
  document.getElementById("download-md").addEventListener("click", () => download(\`\${baseName}.md\`, exportsData.markdown, "text/markdown;charset=utf-8"));
  document.getElementById("download-svg").addEventListener("click", () => download(\`\${baseName}.svg\`, exportsData.svg, "image/svg+xml;charset=utf-8"));
  document.getElementById("download-json").addEventListener("click", () => download(\`\${baseName}.normalized.json\`, exportsData.json, "application/json;charset=utf-8"));

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target !== viewport) {
      return;
    }
    drag.active = true;
    drag.startX = event.clientX;
    drag.startY = event.clientY;
    drag.originX = state.x;
    drag.originY = state.y;
    viewport.classList.add("is-panning");
    viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!drag.active) {
      return;
    }
    state.x = drag.originX + event.clientX - drag.startX;
    state.y = drag.originY + event.clientY - drag.startY;
    applyTransform();
  });

  viewport.addEventListener("pointerup", (event) => {
    drag.active = false;
    viewport.classList.remove("is-panning");
    if (viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }
  });

  viewport.addEventListener("wheel", (event) => {
    if (!event.ctrlKey && !event.metaKey) {
      return;
    }
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const factor = event.deltaY > 0 ? 0.92 : 1.08;
    setScale(state.scale * factor, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  window.addEventListener("resize", fit);
  requestAnimationFrame(fit);
})();
  </script>
</body>
</html>
`;
}

export function renderArtboardHtml(doc, options = {}) {
  const width = options.width ?? 1280;
  const className = options.className ?? "updraw-artboard";
  return `<section class="${escapeAttribute(className)}" id="artboard" style="--artboard-width: ${escapeAttribute(width)}px">
  <header class="overview-header">
    <div class="overview-kicker">API Endpoint Overview</div>
    <h1 class="overview-title">${escapeHtml(doc.title)}</h1>
    ${doc.subtitle ? `<p class="overview-subtitle">${escapeHtml(doc.subtitle)}</p>` : ""}
    <div class="source-files">
      ${doc.source.files.map((file) => `<span class="source-pill">${escapeHtml(file)}</span>`).join("")}
      ${doc.source.generatedFrom ? `<span class="source-pill">${escapeHtml(doc.source.generatedFrom)}</span>` : ""}
    </div>
  </header>
  <div class="endpoint-stack">
    ${doc.endpoints.map(renderEndpointCard).join("")}
  </div>
</section>`;
}

function renderEndpointCard(endpoint) {
  return `<article class="endpoint-card">
  <header class="endpoint-card-header">
    <span class="method-badge method-${escapeAttribute(endpoint.method.toLowerCase())}">${escapeHtml(endpoint.method)}</span>
    <div class="endpoint-path">${escapeHtml(endpoint.path)}</div>
  </header>
  <div class="card-content">
    ${renderOperation(endpoint.operation)}
    ${renderParamSection("Route Params", endpoint.routeParams)}
    ${Array.isArray(endpoint.queryParams) && endpoint.queryParams.length > 0 ? renderParamSection("Query Params", endpoint.queryParams) : ""}
    ${renderAuth(endpoint.auth)}
    ${endpoint.request ? renderRequest(endpoint.request) : ""}
    ${renderResponse(endpoint.response)}
    ${Array.isArray(endpoint.errors) && endpoint.errors.length > 0 ? renderErrors(endpoint.errors) : ""}
    ${Array.isArray(endpoint.notes) && endpoint.notes.length > 0 ? renderNotes(endpoint.notes) : ""}
  </div>
</article>`;
}

function renderOperation(operation) {
  if (!operation) {
    return "";
  }

  const rows = [];
  const controller = [operation.controller, operation.handler].filter(Boolean).join(".");
  const manager = [operation.manager, operation.managerMethod].filter(Boolean).join(".");

  if (controller) {
    rows.push(`<div class="operation-row"><span class="row-label">Controller</span><span class="path-value">${escapeHtml(controller)}</span></div>`);
  }

  if (manager) {
    rows.push(`<div class="operation-row"><span class="row-label">Manager</span><span class="path-value">${escapeHtml(manager)}</span></div>`);
  }

  if (rows.length === 0) {
    return "";
  }

  return section("Operation", `<div class="operation-grid">${rows.join("")}</div>`);
}

function renderParamSection(label, params) {
  const rows = params.map((param) => `<div class="param-row">
    <span class="param-name">${escapeHtml(param.name)}</span>
    <span class="type-value">${escapeHtml(param.type)}</span>
    ${renderRequiredLabel(param.required)}
    <span class="muted">${escapeHtml(param.description)}</span>
  </div>`);

  return section(label, `<div class="row-list">${rows.join("")}</div>`);
}

function renderAuth(auth) {
  const rows = auth.checks.map((check) => `<div class="auth-row">
    <span class="auth-badge">${escapeHtml(AUTH_BADGES[check.type] ?? "AUTH")}</span>
    <span class="auth-name">${escapeHtml(check.name)}</span>
    <span class="muted">${escapeHtml(check.scope)}</span>
    <span class="type-value">${escapeHtml(check.expression)}</span>
    <span class="muted">${escapeHtml(check.description)}</span>
  </div>`);

  const notes = Array.isArray(auth.notes) && auth.notes.length > 0 ? renderNotes(auth.notes, false) : "";
  return section("Auth", `<p class="summary-text">${escapeHtml(auth.summary)}</p><div class="row-list">${rows.join("")}</div>${notes}`);
}

function renderRequest(request) {
  const body = `<div class="body-type">
    ${request.bodyType ? `<span>${escapeHtml(request.bodyType)}</span>` : `<span class="empty-value">No request body documented</span>`}
    ${request.contentType ? `<span class="content-type">${escapeHtml(request.contentType)}</span>` : ""}
  </div>
  ${Array.isArray(request.fields) && request.fields.length > 0 ? `<div class="row-list">${renderFields(request.fields)}</div>` : ""}`;

  return section("Request", body);
}

function renderResponse(response) {
  const type = response.variant ? `${response.type} (${response.variant})` : response.type;
  const fields = Array.isArray(response.fields) && response.fields.length > 0 ? `<div class="row-list">${renderFields(response.fields)}</div>` : "";
  return section("Response", `<div class="response-line">
    ${response.status !== undefined ? `<span class="status-badge">${escapeHtml(response.status)}</span>` : ""}
    <span class="type-value">${escapeHtml(type)}</span>
  </div>${fields}`);
}

function renderErrors(errors) {
  const rows = errors.map((error) => `<div class="error-row">
    <span class="status-badge">${escapeHtml(error.status)}</span>
    <span class="muted">${escapeHtml(error.reason)}</span>
    <span class="type-value">${escapeHtml(error.type)}</span>
  </div>`);

  return section("Errors", `<div class="row-list">${rows.join("")}</div>`);
}

function renderNotes(notes, wrap = true) {
  const content = notes.map((note) => `<p class="note-text">${escapeHtml(note)}</p>`).join("");
  return wrap ? section("Notes", content) : content;
}

function renderFields(fields, depth = 0) {
  return fields.map((field) => {
    const prefix = depth > 0 ? `<span class="field-prefix">-&gt;</span>` : "";
    const row = `<div class="field-row" style="padding-left: ${8 + depth * 28}px">
      <span class="field-name">${prefix}${escapeHtml(field.name)}</span>
      <span class="type-value">${escapeHtml(field.type)}</span>
      ${renderRequiredLabel(field.required)}
    </div>`;

    const children = Array.isArray(field.children) && field.children.length > 0 ? renderFields(field.children, depth + 1) : "";
    return `${row}${children}`;
  }).join("");
}

function renderRequiredLabel(value) {
  if (value === true) {
    return `<span class="required">required</span>`;
  }
  if (value === false) {
    return `<span class="optional">optional</span>`;
  }
  return `<span></span>`;
}

function section(label, contents) {
  return `<section class="section">
    <div class="section-label">${escapeHtml(label)}</div>
    ${contents}
  </section>`;
}

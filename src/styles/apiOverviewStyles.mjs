export const apiOverviewStyles = String.raw`
:root {
  --app-bg: #080b10;
  --viewport-bg: #05070a;
  --artboard-bg: #0b0f14;
  --card-bg: #141a22;
  --card-bg-soft: #10161d;
  --border: #2c3542;
  --border-soft: #202833;
  --text: #e6edf3;
  --muted: #8b949e;
  --muted-2: #59636f;
  --blue: #79c0ff;
  --green: #20c997;
  --pink: #ff4f7b;
  --purple: #c792ea;
  --yellow: #ffd166;
  --red: #ff6b6b;
}

* {
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
  background: var(--app-bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

button {
  cursor: pointer;
  font: inherit;
}

button:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
}

.toolbar {
  position: fixed;
  z-index: 10;
  top: 0;
  right: 0;
  left: 0;
  min-height: 56px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(8, 11, 16, 0.94);
  border-bottom: 1px solid var(--border-soft);
  backdrop-filter: blur(10px);
}

.toolbar-title {
  margin-right: 10px;
  color: var(--text);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0;
  white-space: nowrap;
}

.toolbar button {
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: #111820;
  color: var(--text);
  font-size: 13px;
  transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
}

.toolbar button:hover {
  background: #18212b;
  border-color: #3d4a5a;
}

.viewport {
  position: fixed;
  inset: 56px 0 0;
  overflow: hidden;
  background:
    radial-gradient(circle at 1px 1px, rgba(121, 192, 255, 0.14) 1px, transparent 0),
    var(--viewport-bg);
  background-size: 28px 28px;
  cursor: grab;
  user-select: none;
}

.viewport.is-panning {
  cursor: grabbing;
}

.artboard {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  user-select: text;
}

.updraw-artboard {
  width: var(--artboard-width, 1280px);
  min-height: 720px;
  padding: 40px;
  background:
    linear-gradient(180deg, rgba(121, 192, 255, 0.04), transparent 260px),
    var(--artboard-bg);
  color: var(--text);
}

.overview-header {
  display: grid;
  gap: 14px;
  margin-bottom: 32px;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--border-soft);
}

.overview-kicker {
  color: var(--blue);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.overview-title {
  margin: 0;
  color: var(--text);
  font-size: 44px;
  line-height: 1.04;
  letter-spacing: 0;
}

.overview-subtitle {
  max-width: 920px;
  margin: 0;
  color: var(--muted);
  font-size: 18px;
  line-height: 1.45;
}

.source-files {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.source-pill,
.content-type,
.status-badge {
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 0 9px;
  border: 1px solid var(--border-soft);
  border-radius: 999px;
  background: rgba(16, 22, 29, 0.88);
  color: var(--muted);
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 12px;
}

.endpoint-stack {
  display: grid;
  gap: 32px;
}

.endpoint-card {
  max-width: 1120px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.018), transparent 140px), var(--card-bg);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.28);
  overflow: hidden;
}

.endpoint-card-header {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 14px;
  align-items: center;
  padding: 22px 24px;
  border-bottom: 1px solid var(--border-soft);
  background: rgba(16, 22, 29, 0.72);
}

.method-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 74px;
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid currentColor;
  border-radius: 6px;
  color: var(--muted);
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 13px;
  font-weight: 800;
}

.method-get { color: var(--blue); }
.method-post { color: var(--green); }
.method-put { color: var(--yellow); }
.method-patch { color: var(--purple); }
.method-delete { color: var(--red); }
.method-options { color: var(--purple); }
.method-head { color: var(--muted); }

.endpoint-path {
  min-width: 0;
  color: var(--text);
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.28;
  overflow-wrap: anywhere;
}

.card-content {
  display: grid;
  gap: 22px;
  padding: 24px;
}

.section {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--border-soft);
  border-radius: 8px;
  background: var(--card-bg-soft);
}

.section-label {
  color: var(--muted-2);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.summary-text,
.note-text {
  margin: 0;
  color: var(--muted);
  line-height: 1.5;
}

.operation-grid,
.row-list {
  display: grid;
  gap: 7px;
}

.operation-row,
.param-row,
.auth-row,
.field-row,
.error-row,
.response-line {
  display: grid;
  gap: 12px;
  align-items: baseline;
  min-height: 30px;
  padding: 7px 8px;
  border-radius: 6px;
  background: rgba(8, 11, 16, 0.3);
}

.operation-row {
  grid-template-columns: 112px 1fr;
}

.param-row {
  grid-template-columns: 180px 170px 92px 1fr;
}

.auth-row {
  grid-template-columns: 118px 260px 150px 230px 1fr;
}

.field-row {
  grid-template-columns: minmax(240px, 1fr) 260px 92px;
}

.error-row {
  grid-template-columns: 76px 1fr auto;
}

.response-line {
  grid-template-columns: auto 1fr;
  justify-content: start;
}

.row-label {
  color: var(--muted-2);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mono,
.path-value,
.type-value,
.field-name,
.param-name,
.auth-name {
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
}

.path-value,
.field-name,
.param-name,
.auth-name {
  color: var(--text);
}

.type-value {
  color: var(--blue);
}

.muted {
  color: var(--muted);
}

.required {
  color: var(--pink);
  font-weight: 700;
}

.optional {
  color: var(--muted);
}

.auth-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  min-height: 24px;
  padding: 0 8px;
  border: 1px solid rgba(121, 192, 255, 0.25);
  border-radius: 5px;
  background: rgba(121, 192, 255, 0.08);
  color: var(--blue);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.body-type {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  color: var(--blue);
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 15px;
}

.field-prefix {
  color: var(--muted-2);
  margin-right: 8px;
}

.empty-value {
  color: var(--muted-2);
}

@media (max-width: 760px) {
  .toolbar {
    overflow-x: auto;
  }

  .toolbar-title {
    position: sticky;
    left: 0;
    background: var(--app-bg);
  }
}
`;

function tableValue(value) {
  return String(value ?? "").replaceAll("|", "\\|");
}

function requiredLabel(value) {
  if (value === true) {
    return "yes";
  }
  if (value === false) {
    return "no";
  }
  return "unknown";
}

function flattenFields(fields = [], prefix = "") {
  return fields.flatMap((field) => {
    const name = prefix ? `${prefix}.${field.name}` : field.name;
    const rows = [{ ...field, name }];
    if (Array.isArray(field.children)) {
      rows.push(...flattenFields(field.children, name));
    }
    return rows;
  });
}

function operationLine(label, first, second) {
  if (!first && !second) {
    return "";
  }

  return `**${label}:** ${[first, second].filter(Boolean).join(".")}  `;
}

function renderFieldTable(fields = []) {
  const rows = flattenFields(fields);
  if (rows.length === 0) {
    return "";
  }

  return [
    "| Field | Type | Required | Description |",
    "|---|---|---:|---|",
    ...rows.map((field) =>
      `| ${tableValue(field.name)} | ${tableValue(field.type)} | ${requiredLabel(field.required)} | ${tableValue(field.description)} |`
    )
  ].join("\n");
}

function renderParamTable(params = []) {
  if (params.length === 0) {
    return "";
  }

  return [
    "| Name | Type | Required | Description |",
    "|---|---|---:|---|",
    ...params.map((param) =>
      `| ${tableValue(param.name)} | ${tableValue(param.type)} | ${requiredLabel(param.required)} | ${tableValue(param.description)} |`
    )
  ].join("\n");
}

export function renderApiOverviewMarkdown(doc) {
  const lines = [`# ${doc.title}`, ""];

  if (doc.subtitle) {
    lines.push(doc.subtitle, "");
  }

  lines.push("## Source", "");
  doc.source.files.forEach((file) => lines.push(`- ${file}`));

  if (doc.source.generatedFrom) {
    lines.push("", `Generated from: \`${doc.source.generatedFrom}\``);
  }

  if (Array.isArray(doc.source.notes) && doc.source.notes.length > 0) {
    lines.push("", "### Source Notes", "");
    doc.source.notes.forEach((note) => lines.push(`- ${note}`));
  }

  doc.endpoints.forEach((endpoint) => {
    lines.push("", `## ${endpoint.method} ${endpoint.path}`, "");

    const controller = operationLine("Controller", endpoint.operation?.controller, endpoint.operation?.handler);
    const manager = operationLine("Manager", endpoint.operation?.manager, endpoint.operation?.managerMethod);
    if (controller || manager) {
      if (controller) {
        lines.push(controller);
      }
      if (manager) {
        lines.push(manager);
      }
      lines.push("");
    }

    lines.push("### Route Params", "", renderParamTable(endpoint.routeParams), "");

    if (Array.isArray(endpoint.queryParams) && endpoint.queryParams.length > 0) {
      lines.push("### Query Params", "", renderParamTable(endpoint.queryParams), "");
    }

    lines.push(
      "### Auth",
      "",
      endpoint.auth.summary,
      "",
      "| Type | Name | Scope | Expression | Description |",
      "|---|---|---|---|---|",
      ...endpoint.auth.checks.map((check) =>
        `| ${tableValue(check.type)} | ${tableValue(check.name)} | ${tableValue(check.scope)} | ${tableValue(check.expression)} | ${tableValue(check.description)} |`
      ),
      ""
    );

    if (endpoint.request) {
      lines.push("### Request", "");
      if (endpoint.request.bodyType) {
        lines.push(`\`${endpoint.request.bodyType}\``, "");
      }
      if (endpoint.request.contentType) {
        lines.push(`Content type: \`${endpoint.request.contentType}\``, "");
      }
      const fieldTable = renderFieldTable(endpoint.request.fields);
      if (fieldTable) {
        lines.push(fieldTable, "");
      }
    }

    lines.push("### Response", "");
    if (endpoint.response.status !== undefined) {
      lines.push(`Status: \`${endpoint.response.status}\``, "");
    }
    lines.push(
      `\`${endpoint.response.variant ? `${endpoint.response.type} (${endpoint.response.variant})` : endpoint.response.type}\``,
      ""
    );

    const responseFields = renderFieldTable(endpoint.response.fields);
    if (responseFields) {
      lines.push(responseFields, "");
    }

    if (Array.isArray(endpoint.errors) && endpoint.errors.length > 0) {
      lines.push(
        "### Errors",
        "",
        "| Status | Reason | Type |",
        "|---:|---|---|",
        ...endpoint.errors.map((error) =>
          `| ${tableValue(error.status)} | ${tableValue(error.reason)} | ${tableValue(error.type)} |`
        ),
        ""
      );
    }

    if (Array.isArray(endpoint.notes) && endpoint.notes.length > 0) {
      lines.push("### Notes", "");
      endpoint.notes.forEach((note) => lines.push(`- ${note}`));
      lines.push("");
    }
  });

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

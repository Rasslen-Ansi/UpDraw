const SUPPORTED_METHODS = new Set([
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
  "HEAD"
]);

const AUTH_CHECK_TYPES = new Set([
  "featureFlag",
  "rightId",
  "policy",
  "role",
  "permission",
  "anonymous",
  "customGuard",
  "unknown"
]);

export function validateApiOverview(value) {
  const errors = [];

  if (!isRecord(value)) {
    return {
      valid: false,
      errors: ["document must be an object"]
    };
  }

  if (value.docType !== "api-endpoint-overview") {
    errors.push('Unsupported docType. Expected "api-endpoint-overview".');
  }

  if (value.schemaVersion !== 1) {
    errors.push("schemaVersion must be 1");
  }

  requireString(value, "docType", errors);
  requireNumber(value, "schemaVersion", errors);
  requireString(value, "title", errors);

  if (value.subtitle !== undefined) {
    requireString(value, "subtitle", errors);
  }

  validateSource(value.source, "source", errors);

  if (!Array.isArray(value.endpoints)) {
    errors.push("endpoints must be an array");
  } else {
    value.endpoints.forEach((endpoint, index) => {
      validateEndpoint(endpoint, `endpoints[${index}]`, errors);
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validateSource(source, path, errors) {
  if (!isRecord(source)) {
    errors.push(`${path} must be an object`);
    return;
  }

  if (!Array.isArray(source.files)) {
    errors.push(`${path}.files must be an array`);
  } else {
    source.files.forEach((file, index) => {
      if (typeof file !== "string") {
        errors.push(`${path}.files[${index}] must be a string`);
      }
    });
  }

  requireOptionalString(source, "generatedFrom", `${path}.generatedFrom`, errors);
  validateOptionalStringArray(source.notes, `${path}.notes`, errors);
}

function validateEndpoint(endpoint, path, errors) {
  if (!isRecord(endpoint)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireString(endpoint, `${path}.id`, errors);
  requireString(endpoint, `${path}.method`, errors);
  if (typeof endpoint.method === "string" && !SUPPORTED_METHODS.has(endpoint.method)) {
    errors.push(`${path}.method must be one of ${[...SUPPORTED_METHODS].join(", ")}`);
  }
  requireString(endpoint, `${path}.path`, errors);

  validateOperation(endpoint.operation, `${path}.operation`, errors);
  validateParamArray(endpoint.routeParams, `${path}.routeParams`, errors);
  validateOptionalParamArray(endpoint.queryParams, `${path}.queryParams`, errors);
  validateAuth(endpoint.auth, `${path}.auth`, errors);
  validateRequest(endpoint.request, `${path}.request`, errors);
  validateResponse(endpoint.response, `${path}.response`, errors);
  validateErrors(endpoint.errors, `${path}.errors`, errors);
  validateOptionalStringArray(endpoint.notes, `${path}.notes`, errors);
}

function validateOperation(operation, path, errors) {
  if (operation === undefined) {
    return;
  }

  if (!isRecord(operation)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireOptionalString(operation, "controller", `${path}.controller`, errors);
  requireOptionalString(operation, "handler", `${path}.handler`, errors);
  requireOptionalString(operation, "manager", `${path}.manager`, errors);
  requireOptionalString(operation, "managerMethod", `${path}.managerMethod`, errors);
}

function validateParamArray(params, path, errors) {
  if (!Array.isArray(params)) {
    errors.push(`${path} must be an array`);
    return;
  }

  params.forEach((param, index) => validateParam(param, `${path}[${index}]`, errors));
}

function validateOptionalParamArray(params, path, errors) {
  if (params === undefined) {
    return;
  }

  validateParamArray(params, path, errors);
}

function validateParam(param, path, errors) {
  if (!isRecord(param)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireString(param, `${path}.name`, errors);
  requireString(param, `${path}.type`, errors);
  requireBooleanOrNull(param.required, `${path}.required`, errors);
  requireOptionalString(param, "description", `${path}.description`, errors);
}

function validateAuth(auth, path, errors) {
  if (!isRecord(auth)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireString(auth, `${path}.summary`, errors);

  if (!Array.isArray(auth.checks)) {
    errors.push(`${path}.checks must be an array`);
  } else {
    auth.checks.forEach((check, index) => validateAuthCheck(check, `${path}.checks[${index}]`, errors));
  }

  validateOptionalStringArray(auth.notes, `${path}.notes`, errors);
}

function validateAuthCheck(check, path, errors) {
  if (!isRecord(check)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireString(check, `${path}.type`, errors);
  if (typeof check.type === "string" && !AUTH_CHECK_TYPES.has(check.type)) {
    errors.push(`${path}.type must be one of ${[...AUTH_CHECK_TYPES].join(", ")}`);
  }

  requireString(check, `${path}.name`, errors);
  requireOptionalString(check, "scope", `${path}.scope`, errors);
  if (check.required !== undefined) {
    requireBooleanOrNull(check.required, `${path}.required`, errors);
  }
  requireOptionalString(check, "expression", `${path}.expression`, errors);
  requireOptionalString(check, "description", `${path}.description`, errors);
}

function validateRequest(request, path, errors) {
  if (request === undefined) {
    return;
  }

  if (!isRecord(request)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireOptionalString(request, "bodyType", `${path}.bodyType`, errors);
  requireOptionalString(request, "contentType", `${path}.contentType`, errors);
  validateOptionalFieldArray(request.fields, `${path}.fields`, errors);
}

function validateResponse(response, path, errors) {
  if (!isRecord(response)) {
    errors.push(`${path} must be an object`);
    return;
  }

  if (response.status !== undefined && !Number.isInteger(response.status)) {
    errors.push(`${path}.status must be an integer`);
  }
  requireString(response, `${path}.type`, errors);
  requireOptionalString(response, "variant", `${path}.variant`, errors);
  validateOptionalFieldArray(response.fields, `${path}.fields`, errors);
}

function validateOptionalFieldArray(fields, path, errors) {
  if (fields === undefined) {
    return;
  }

  if (!Array.isArray(fields)) {
    errors.push(`${path} must be an array`);
    return;
  }

  fields.forEach((field, index) => validateField(field, `${path}[${index}]`, errors));
}

function validateField(field, path, errors) {
  if (!isRecord(field)) {
    errors.push(`${path} must be an object`);
    return;
  }

  requireString(field, `${path}.name`, errors);
  requireString(field, `${path}.type`, errors);
  requireBooleanOrNull(field.required, `${path}.required`, errors);
  requireOptionalString(field, "description", `${path}.description`, errors);
  validateOptionalFieldArray(field.children, `${path}.children`, errors);
}

function validateErrors(items, path, errors) {
  if (items === undefined) {
    return;
  }

  if (!Array.isArray(items)) {
    errors.push(`${path} must be an array`);
    return;
  }

  items.forEach((item, index) => {
    const itemPath = `${path}[${index}]`;
    if (!isRecord(item)) {
      errors.push(`${itemPath} must be an object`);
      return;
    }

    if (!Number.isInteger(item.status)) {
      errors.push(`${itemPath}.status must be an integer`);
    }
    requireString(item, `${itemPath}.reason`, errors);
    requireOptionalString(item, "type", `${itemPath}.type`, errors);
  });
}

function validateOptionalStringArray(items, path, errors) {
  if (items === undefined) {
    return;
  }

  if (!Array.isArray(items)) {
    errors.push(`${path} must be an array`);
    return;
  }

  items.forEach((item, index) => {
    if (typeof item !== "string") {
      errors.push(`${path}[${index}] must be a string`);
    }
  });
}

function requireString(object, path, errors) {
  const value = path.split(".").at(-1) in object ? getValue(object, path) : object[path];
  if (typeof value !== "string") {
    errors.push(`${path} must be a string`);
  }
}

function requireNumber(object, path, errors) {
  const value = path.split(".").at(-1) in object ? getValue(object, path) : object[path];
  if (typeof value !== "number") {
    errors.push(`${path} must be a number`);
  }
}

function requireOptionalString(object, key, path, errors) {
  if (object[key] !== undefined && typeof object[key] !== "string") {
    errors.push(`${path} must be a string`);
  }
}

function requireBooleanOrNull(value, path, errors) {
  if (typeof value !== "boolean" && value !== null) {
    errors.push(`${path} must be a boolean or null`);
  }
}

function getValue(object, path) {
  const key = path.split(".").at(-1);
  return object[key];
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

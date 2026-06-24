import { apiOverviewStyles } from "../styles/apiOverviewStyles.mjs";
import { renderArtboardHtml } from "./renderApiOverviewHtml.mjs";

export function renderApiOverviewSvg(doc, options = {}) {
  const width = options.width ?? 1280;
  const height = estimateArtboardHeight(doc);
  const artboard = renderArtboardHtml(doc, { width, className: "updraw-artboard" });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>${apiOverviewStyles}</style>
  <rect width="100%" height="100%" fill="#0b0f14"/>
  <foreignObject x="0" y="0" width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml">
      ${artboard}
    </div>
  </foreignObject>
</svg>
`;
}

export function estimateArtboardHeight(doc) {
  const headerHeight = 230;
  const artboardPadding = 80;
  const endpointGap = Math.max(0, doc.endpoints.length - 1) * 32;
  const endpointsHeight = doc.endpoints.reduce((total, endpoint) => {
    const requestFields = countFields(endpoint.request?.fields);
    const responseFields = countFields(endpoint.response?.fields);
    const authChecks = endpoint.auth?.checks?.length ?? 0;
    const routeParams = endpoint.routeParams?.length ?? 0;
    const queryParams = endpoint.queryParams?.length ?? 0;
    const errors = endpoint.errors?.length ?? 0;
    const notes = endpoint.notes?.length ?? 0;

    return total
      + 80
      + 48
      + estimateSectionHeight(2, 34)
      + estimateSectionHeight(routeParams, 37)
      + (queryParams > 0 ? estimateSectionHeight(queryParams, 37) : 0)
      + estimateSectionHeight(authChecks, 40, 54)
      + (endpoint.request ? estimateSectionHeight(requestFields, 37, 42) : 0)
      + estimateSectionHeight(responseFields, 37, 48)
      + (errors > 0 ? estimateSectionHeight(errors, 37) : 0)
      + (notes > 0 ? estimateSectionHeight(notes, 32) : 0);
  }, 0);

  return Math.max(720, headerHeight + artboardPadding + endpointGap + endpointsHeight);
}

function estimateSectionHeight(rowCount, rowHeight, extra = 18) {
  return 54 + extra + Math.max(1, rowCount) * rowHeight;
}

function countFields(fields = []) {
  return fields.reduce((total, field) => {
    return total + 1 + countFields(field.children ?? []);
  }, 0);
}

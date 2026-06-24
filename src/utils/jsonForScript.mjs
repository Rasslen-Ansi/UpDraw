export function jsonForScript(value) {
  return JSON.stringify(value, null, 2)
    .replaceAll("</script", "<\\/script")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

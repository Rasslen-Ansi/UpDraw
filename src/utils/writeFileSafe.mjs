import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export async function writeFileSafe(filePath, contents) {
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, contents, "utf8");
}

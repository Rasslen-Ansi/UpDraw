import { spawn } from "node:child_process";
import { platform } from "node:os";

export async function openFile(filePath) {
  const command =
    platform() === "darwin"
      ? "open"
      : platform() === "win32"
        ? "cmd"
        : "xdg-open";

  const args =
    platform() === "win32"
      ? ["/c", "start", "", filePath]
      : [filePath];

  return new Promise((resolve) => {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore"
    });

    child.on("error", () => {
      console.warn(`Could not open file automatically: ${filePath}`);
      resolve(false);
    });

    child.on("spawn", () => {
      child.unref();
      resolve(true);
    });
  });
}

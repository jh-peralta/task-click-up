import { readdir, rm } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { outputRoot } from "./paths.js";

export async function pruneExports(ongoingIds: Set<string>): Promise<void> {
  const root = outputRoot();
  const entries = await readdir(root, { withFileTypes: true }).catch((err) => {
    if (err.code === "ENOENT") return [];
    throw err;
  });
  for (const entry of entries) {
    const id = entry.isDirectory() && entry.name.match(/ \(([A-Za-z0-9_-]+)\)$/)?.[1];
    if (!id || ongoingIds.has(id)) continue;
    await rm(path.join(root, entry.name), { recursive: true });
    console.log(`Removed export for [${id}]: tag "${config.ongoingTag}" is gone`);
  }
}

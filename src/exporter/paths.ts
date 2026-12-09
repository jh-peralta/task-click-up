import path from "node:path";
import { config } from "../config.js";

export const safeName = (name: string): string => {
  const clean = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").replace(/\s+/g, " ").trim().slice(0, 100);
  return clean === "" || clean === "." || clean === ".." ? "untitled" : clean;
};

export const outputRoot = (): string => path.resolve(config.outputDir, safeName(config.folderName));

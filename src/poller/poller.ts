import { addTag, getListIds, getTasksWithTag, removeTag, resolveFolderId } from "../clickup/api.js";
import type { ClickUpTask } from "../clickup/types.js";
import { config } from "../config.js";
import { pruneExports } from "../exporter/prune.js";
import { handleTask } from "./handler.js";

async function swapTag(taskId: string, from: string, to: string): Promise<void> {
  await addTag(taskId, to);
  await removeTag(taskId, from);
}

async function claimAndHandle(task: ClickUpTask): Promise<void> {
  await swapTag(task.id, config.triggerTag, config.ongoingTag);
  try {
    await handleTask(task);
  } catch (err) {
    console.error(`Handler failed for ${task.id}, restoring "${config.triggerTag}" tag:`, err);
    await swapTag(task.id, config.ongoingTag, config.triggerTag);
  }
}

async function prune(listIds: string[]): Promise<void> {
  if (listIds.length === 0) return;
  const ongoing = await getTasksWithTag(listIds, config.ongoingTag, true);
  await pruneExports(new Set(ongoing.map((t) => t.id)));
}

async function tick(listIds: string[]): Promise<void> {
  try {
    await prune(listIds);
  } catch (err) {
    console.error("Prune failed:", err);
  }
  const tasks = await getTasksWithTag(listIds, config.triggerTag);
  for (const task of tasks) {
    try {
      await claimAndHandle(task);
    } catch (err) {
      console.error(`Failed processing ${task.id}:`, err);
    }
  }
}

export async function runPoller(): Promise<void> {
  const listIds = config.listIds.length
    ? config.listIds
    : await getListIds(await resolveFolderId());
  console.log(`Watching ${listIds.length} lists for tag "${config.triggerTag}"`);

  if (config.pollIntervalSeconds === 0) {
    await tick(listIds);
    return;
  }
  for (;;) {
    try {
      await tick(listIds);
    } catch (err) {
      console.error("Poll failed:", err);
    }
    await new Promise((r) => setTimeout(r, config.pollIntervalSeconds * 1000));
  }
}

import type { ClickUpTask } from "../clickup/types.js";
import { exportTask } from "../exporter/exporter.js";

// Throwing rolls the task back to the trigger tag.
export async function handleTask(task: ClickUpTask): Promise<void> {
  const dir = await exportTask(task.id);
  console.log(`Exported [${task.id}] ${task.name} -> ${dir}`);
}

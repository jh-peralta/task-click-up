import type { ClickUpComment, TaskDetail } from "../clickup/types.js";

const formatDate = (ms?: string | null): string =>
  ms ? new Date(Number(ms)).toISOString() : "-";

export function renderComment(c: ClickUpComment, indent = ""): string {
  const head = `${indent}- **${c.user?.username ?? "unknown"}** (${formatDate(c.date)})`;
  const body = c.comment_text
    .trim()
    .split("\n")
    .map((line) => `${indent}  ${line}`)
    .join("\n");
  return `${head}\n${body}`;
}

export function renderTask(
  task: TaskDetail,
  description: string,
  attachments: string[],
  comments: string,
): string {
  const lines = [
    `# ${task.name}`,
    "",
    `- ID: ${task.id}`,
    `- URL: ${task.url}`,
    `- List: ${task.list.name ?? task.list.id}`,
    `- Status: ${task.status?.status ?? "-"}`,
    `- Priority: ${task.priority?.priority ?? "-"}`,
    `- Creator: ${task.creator?.username ?? "-"}`,
    `- Assignees: ${task.assignees.map((a) => a.username).join(", ") || "-"}`,
    `- Tags: ${task.tags.map((t) => t.name).join(", ") || "-"}`,
    `- Created: ${formatDate(task.date_created)}`,
    `- Due: ${formatDate(task.due_date)}`,
    "",
    "## Description",
    "",
    description.trim() || "_No description._",
  ];

  if (task.subtasks?.length) {
    lines.push("", "## Subtasks", "");
    for (const s of task.subtasks) lines.push(`- ${s.name} (${s.status?.status ?? "-"})`);
  }
  for (const list of task.checklists ?? []) {
    lines.push("", `## Checklist: ${list.name}`, "");
    for (const item of list.items) lines.push(`- [${item.resolved ? "x" : " "}] ${item.name}`);
  }
  if (attachments.length) {
    lines.push("", "## Attachments", "");
    lines.push(...attachments);
  }
  lines.push("", "## Comments", "", comments || "_No comments._", "");
  return lines.join("\n");
}

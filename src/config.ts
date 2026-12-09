import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  CLICKUP_API_TOKEN: z.string().min(1),
  CLICKUP_TEAM_ID: z.string().min(1),
  CLICKUP_FOLDER_NAME: z.string().min(1),
  CLICKUP_TRIGGER_TAG: z.string().min(1).default("ai_ready"),
  CLICKUP_ONGOING_TAG: z.string().min(1).default("ai_ongoing"),
  POLL_INTERVAL_SECONDS: z.coerce.number().int().min(0).default(60),
  CLICKUP_LIST_IDS: z.string().default(""),
  OUTPUT_DIR: z.string().min(1).default("./output"),
});

const env = schema.parse(process.env);

export const config = {
  apiToken: env.CLICKUP_API_TOKEN,
  teamId: env.CLICKUP_TEAM_ID,
  folderName: env.CLICKUP_FOLDER_NAME,
  triggerTag: env.CLICKUP_TRIGGER_TAG.toLowerCase(),
  ongoingTag: env.CLICKUP_ONGOING_TAG.toLowerCase(),
  pollIntervalSeconds: env.POLL_INTERVAL_SECONDS,
  listIds: env.CLICKUP_LIST_IDS.split(",").map((id) => id.trim()).filter(Boolean),
  outputDir: env.OUTPUT_DIR,
};

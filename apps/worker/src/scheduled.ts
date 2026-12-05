import type { Env } from "./env";

export interface JobResult {
  job: string;
  processed: number;
}

/**
 * Cron entry point (`triggers.crons` in wrangler.jsonc). Each job must be idempotent: it
 * enqueues messages with a `dedupe_key`, so a repeated or overlapping run never double-sends.
 * Bodies land in automations slices AU-2, AU-3 and AU-4; the scheduler is AU-1. Today they are stubs that process nothing.
 */
export const automationJobs = [
  { name: "review_requests", run: async (_env: Env, _now: Date) => 0 },
  { name: "birthday_rewards", run: async (_env: Env, _now: Date) => 0 },
  { name: "expiry_reminders", run: async (_env: Env, _now: Date) => 0 },
] as const;

export async function runScheduledAutomations(env: Env, now: Date): Promise<JobResult[]> {
  const results: JobResult[] = [];
  for (const job of automationJobs) {
    results.push({ job: job.name, processed: await job.run(env, now) });
  }
  return results;
}

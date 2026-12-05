import { createApp } from "./app";
import type { Env } from "./env";
import { runScheduledAutomations } from "./scheduled";

const app = createApp();

export default {
  fetch: app.fetch,
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      runScheduledAutomations(env, new Date(controller.scheduledTime)).then((results) => {
        console.log("scheduled automations", JSON.stringify(results));
      }),
    );
  },
} satisfies ExportedHandler<Env>;

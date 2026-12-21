export default {
  async scheduled(
    controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    const cuando = new Date(controller.scheduledTime);
    console.log(`disparado por ${controller.cron} el ${cuando.toISOString()}`);
  },
} satisfies ExportedHandler<Env>;

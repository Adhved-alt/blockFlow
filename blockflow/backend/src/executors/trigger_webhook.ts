import { BlockExecutor, ExecutorContext, ExecutorResult } from "./types";

export const trigger_webhook: BlockExecutor = {
  async execute(config: Record<string, any>, _context: ExecutorContext): Promise<ExecutorResult> {
    return {
      output: {
        triggered: true,
        timestamp: Date.now(),
        path: config.path || "/v1/webhook",
        body: config.mockBody || { status: "active", source: "webhook_test", value: 42 },
      },
    };
  },
};

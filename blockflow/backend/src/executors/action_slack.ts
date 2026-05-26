import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";

export const action_slack: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const channel = interpolate(config.channel || "", context);
      const message = interpolate(config.message || "", context);

      console.log(`💬 Posting Slack Message to channel "${channel}":`);
      console.log(`"${message}"`);

      return {
        output: {
          posted: true,
          channel,
          message,
          postedAt: Date.now(),
        },
      };
    } catch (err: any) {
      return {
        output: {},
        error: err.message || "Failed to execute Slack Message action",
      };
    }
  },
};

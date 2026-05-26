import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";

export const action_email: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const to = interpolate(config.to || "", context);
      const subject = interpolate(config.subject || "", context);
      const body = interpolate(config.body || "", context);
      const fromName = interpolate(config.fromName || "Blockflow", context);

      console.log(`✉️ Sending Email to "${to}" from "${fromName}"`);
      console.log(`Subject: "${subject}"`);
      console.log(`Body: "${body}"`);

      return {
        output: {
          sent: true,
          to,
          subject,
          body,
          fromName,
          sentAt: Date.now(),
        },
      };
    } catch (err: any) {
      return {
        output: {},
        error: err.message || "Failed to execute Send Email action",
      };
    }
  },
};

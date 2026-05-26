import { BlockExecutor, ExecutorContext, ExecutorResult } from "./types";

export const trigger_email: BlockExecutor = {
  async execute(config: Record<string, any>, _context: ExecutorContext): Promise<ExecutorResult> {
    return {
      output: {
        triggered: true,
        timestamp: Date.now(),
        folder: config.folder || "Inbox",
        from: "customer-success@company.com",
        subject: "Urgent: System issue reported by enterprise client",
        body: "Hello Support Team, We have an issue with our main payment gateway checkout flow. Transactions are failing with standard timeout errors. Please review and summarise immediately.",
      },
    };
  },
};

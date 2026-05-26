import { BlockExecutor, ExecutorContext, ExecutorResult } from "./types";

export const logic_loop: BlockExecutor = {
  async execute(config: Record<string, any>, _context: ExecutorContext): Promise<ExecutorResult> {
    return {
      output: {
        looped: true,
        iterations: config.iterations || 5,
        status: "completed",
      },
    };
  },
};

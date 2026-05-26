import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";
import { callClaude } from "./ai_helper";

export const ai_generate: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const promptRaw = config.prompt ?? "";
      // Interpolate prompt to inject any variable values
      const interpolatedPrompt = interpolate(String(promptRaw), context);

      if (!interpolatedPrompt.trim()) {
        return {
          output: { text: "" },
          error: "Custom prompt is empty",
        };
      }

      const systemPrompt = "You are a helpful AI assistant. Complete the user's task precisely and output only the direct result.";
      const resultText = await callClaude(systemPrompt, interpolatedPrompt);

      return {
        output: {
          text: resultText,
        },
      };
    } catch (err: any) {
      return {
        output: {},
        error: err.message || "Failed to execute AI Generate block",
      };
    }
  },
};

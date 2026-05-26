import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";
import { callClaude } from "./ai_helper";

export const ai_summarise: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const inputRaw = config.inputVariable ?? "";
      // Interpolate to get the actual text to summarise
      const inputText = interpolate(String(inputRaw), context);
      
      if (!inputText.trim()) {
        return {
          output: { summary: "" },
          error: "Input text is empty",
        };
      }

      const tone = config.tone || "neutral";
      const maxSentences = config.maxSentences || 3;

      const systemPrompt = `Summarise the following in ${maxSentences} sentences with ${tone} tone:`;
      const summaryText = await callClaude(systemPrompt, inputText);

      return {
        output: {
          summary: summaryText,
          inputLength: inputText.length,
          tone,
          maxSentences,
        },
      };
    } catch (err: any) {
      return {
        output: {},
        error: err.message || "Failed to execute AI Summarise block",
      };
    }
  },
};

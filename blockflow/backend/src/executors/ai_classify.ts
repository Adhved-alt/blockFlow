import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";
import { callClaude } from "./ai_helper";

export const ai_classify: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const inputText = interpolate(config.inputText || "", context);
      const categories = config.categories || ["support", "sales", "billing", "other"];

      if (!inputText.trim()) {
        return {
          output: { category: "other" },
          error: "Input text is empty",
        };
      }

      const systemPrompt = `Classify the following text into exactly one of these categories: [${categories.join(", ")}]. Output ONLY the category name, nothing else.`;
      
      const response = await callClaude(systemPrompt, inputText);
      const category = response.trim().toLowerCase();

      return {
        output: {
          category: categories.includes(category) ? category : "other",
          inputText,
          availableCategories: categories,
        },
      };
    } catch (err: any) {
      return {
        output: { category: "other" },
        error: err.message,
      };
    }
  },
};

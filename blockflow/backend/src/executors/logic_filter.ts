import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";

export const logic_filter: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    const rawArray = interpolate(config.array || "[]", context);
    const filterKey = config.filterKey || "";
    const filterValue = interpolate(config.filterValue || "", context);

    let array: any[] = [];
    try {
      array = typeof rawArray === "string" ? JSON.parse(rawArray) : rawArray;
    } catch {
      array = [];
    }

    if (!Array.isArray(array)) {
      array = [];
    }

    const filtered = array.filter((item: any) => {
      if (typeof item === "object" && item !== null && filterKey) {
        return String(item[filterKey]) === filterValue;
      }
      return String(item) === filterValue;
    });

    return {
      output: {
        originalLength: array.length,
        filteredLength: filtered.length,
        items: filtered,
      },
    };
  },
};

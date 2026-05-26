export interface ExecutorContext {
  [nodeId: string]: any;
}

export interface ExecutorResult {
  output: Record<string, any>;
  error?: string;
}

export interface BlockExecutor {
  execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult>;
}

/**
 * Utility function to interpolate variables in format {{nodeId.property.path}}
 * from the execution context.
 */
export function interpolate(text: any, context: ExecutorContext): any {
  if (typeof text !== "string") return text;
  
  return text.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const parts = path.trim().split(".");
    const nodeId = parts[0];
    let current = context[nodeId];
    
    if (current === undefined) {
      return match; // Return unchanged if node not found
    }
    
    for (let i = 1; i < parts.length; i++) {
      if (current === null || typeof current !== "object") {
        return "";
      }
      current = current[parts[i]];
    }
    
    if (typeof current === "object") {
      return JSON.stringify(current);
    }
    return current !== undefined ? String(current) : "";
  });
}

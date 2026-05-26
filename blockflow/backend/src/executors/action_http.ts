import { BlockExecutor, ExecutorContext, ExecutorResult, interpolate } from "./types";
import axios from "axios";

export const action_http: BlockExecutor = {
  async execute(config: Record<string, any>, context: ExecutorContext): Promise<ExecutorResult> {
    try {
      const rawUrl = config.url || "";
      const interpolatedUrl = interpolate(rawUrl, context);
      
      const method = (config.method || "GET").toUpperCase();
      
      // Interpolate headers
      const headers: Record<string, string> = {};
      if (Array.isArray(config.headers)) {
        config.headers.forEach((h: { key: string; value: string }) => {
          if (h.key && h.value) {
            headers[h.key] = interpolate(h.value, context);
          }
        });
      } else if (typeof config.headers === "object" && config.headers !== null) {
        Object.entries(config.headers).forEach(([k, v]) => {
          headers[k] = interpolate(String(v), context);
        });
      }

      // Interpolate body
      let rawBody = config.body || "";
      let finalBody: any = rawBody;
      if (typeof rawBody === "string") {
        const interpolatedBody = interpolate(rawBody, context);
        try {
          // Attempt to parse as JSON if it looks like JSON
          if (interpolatedBody.trim().startsWith("{") || interpolatedBody.trim().startsWith("[")) {
            finalBody = JSON.parse(interpolatedBody);
          } else {
            finalBody = interpolatedBody;
          }
        } catch {
          finalBody = interpolatedBody;
        }
      }

      const response = await axios({
        method,
        url: interpolatedUrl,
        headers,
        data: method !== "GET" ? finalBody : undefined,
        timeout: 10000, // 10s timeout
        validateStatus: () => true, // Don't throw on error statuses, let user handle it
      });

      return {
        output: {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
          body: response.data,
        },
      };
    } catch (err: any) {
      return {
        output: {},
        error: err.message || "Unknown error during HTTP request execution",
      };
    }
  },
};

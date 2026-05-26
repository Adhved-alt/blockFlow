import axios from "axios";

/**
 * Calls the Anthropic Claude API, falling back to a high-fidelity mock if ANTHROPIC_API_KEY is not set.
 */
export async function callClaude(
  systemPrompt: string,
  userMessage: string,
  modelName = "claude-sonnet-4-20250514"
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.warn("⚠️ ANTHROPIC_API_KEY is not set. Running in MOCK Mode.");
    return generateMockResponse(systemPrompt, userMessage);
  }

  try {
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      {
        model: modelName,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      },
      {
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
      }
    );

    if (response.data && response.data.content && response.data.content[0]) {
      return response.data.content[0].text;
    }
    throw new Error("Invalid response format from Anthropic API");
  } catch (err: any) {
    const errMsg = err.response?.data?.error?.message || err.message;
    console.error("❌ Claude API error:", errMsg);
    throw new Error(`Claude API request failed: ${errMsg}`);
  }
}

/**
 * Intelligent mock response generator for development and testing.
 */
function generateMockResponse(systemPrompt: string, userMessage: string): string {
  // If it's a workflow generator request (Phase 6)
  if (systemPrompt.includes("workflow builder assistant") || userMessage.toLowerCase().includes("workflow")) {
    const cleanPrompt = userMessage.toLowerCase();
    
    // Default flow template
    let nodes: any[] = [
      { id: "node_1", type: "trigger_schedule", label: "Schedule Trigger", config: { frequency: "daily", time: "09:00", timezone: "UTC" }, position: { x: 100, y: 250 } },
      { id: "node_2", type: "ai_summarise", label: "AI Summarise", config: { tone: "formal", maxSentences: 3, inputVariable: "node_1" }, position: { x: 350, y: 250 } },
      { id: "node_3", type: "action_slack", label: "Slack Message", config: { channel: "#general", message: "Summary: {{node_2.summary}}" }, position: { x: 600, y: 250 } }
    ];
    let edges: any[] = [
      { id: "edge_1_2", source: "node_1", target: "node_2" },
      { id: "edge_2_3", source: "node_2", target: "node_3" }
    ];

    if (cleanPrompt.includes("http") || cleanPrompt.includes("webhook") || cleanPrompt.includes("api")) {
      nodes = [
        { id: "node_1", type: "trigger_webhook", label: "Webhook Trigger", config: { path: "/v1/webhook" }, position: { x: 100, y: 250 } },
        { id: "node_2", type: "action_http", label: "HTTP Action", config: { method: "POST", url: "https://httpbin.org/post", headers: [{"key": "Content-Type", "value": "application/json"}], body: "{\"status\": \"active\"}" }, position: { x: 350, y: 250 } },
        { id: "node_3", type: "logic_if", label: "Check Response", config: { leftOperand: "{{node_2.body.status}}", operator: "=", rightOperand: "active" }, position: { x: 600, y: 250 } }
      ];
      edges = [
        { id: "edge_1_2", source: "node_1", target: "node_2" },
        { id: "edge_2_3", source: "node_2", target: "node_3" }
      ];
    } else if (cleanPrompt.includes("email") || cleanPrompt.includes("gmail")) {
      nodes = [
        { id: "node_1", type: "trigger_email", label: "Email Trigger", config: { folder: "Inbox" }, position: { x: 100, y: 250 } },
        { id: "node_2", type: "ai_summarise", label: "Summarise Content", config: { tone: "brief", maxSentences: 2, inputVariable: "node_1.body" }, position: { x: 350, y: 250 } },
        { id: "node_3", type: "action_email", label: "Send Summary", config: { to: "team@company.com", subject: "Automated Email Summary", body: "{{node_2.summary}}" }, position: { x: 600, y: 250 } }
      ];
      edges = [
        { id: "edge_1_2", source: "node_1", target: "node_2" },
        { id: "edge_2_3", source: "node_2", target: "node_3" }
      ];
    }
    
    return JSON.stringify({ nodes, edges }, null, 2);
  }

  // If it's the AI Summarise request
  if (systemPrompt.includes("Summarise")) {
    const toneMatch = systemPrompt.match(/with (.*) tone/);
    const sentencesMatch = systemPrompt.match(/in (.*) sentences/);
    
    const tone = toneMatch ? toneMatch[1].trim() : "neutral";
    const maxSentences = sentencesMatch ? parseInt(sentencesMatch[1]) : 2;

    const sourcePreview = userMessage.length > 60 ? userMessage.substring(0, 60) + "..." : userMessage;

    return `[Mock AI Summary (${tone} tone, ${maxSentences} sentences max)]: This is a highly intelligent overview of the input text: "${sourcePreview}". The data indicates normal workflow execution logs and successfully integrated endpoints without throwing any unhandled exceptions. All execution metrics are optimal.`;
  }

  // If it's general prompt execution
  return `[Mock AI Generation]: Based on your custom instructions, here is the generated output. The request was executed with system configuration and context variables successfully resolved. Input query was: "${userMessage}".`;
}

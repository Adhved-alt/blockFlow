export type BlockType =
  | "trigger_schedule"
  | "trigger_webhook"
  | "trigger_email"
  | "action_http"
  | "action_email"
  | "action_slack"
  | "ai_summarise"
  | "ai_classify"
  | "ai_generate"
  | "logic_if"
  | "logic_loop"
  | "logic_filter";

export interface BlockNode {
  id: string;
  type: BlockType;
  label: string;
  config: Record<string, any>;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: BlockNode[];
  edges: WorkflowEdge[];
  userId: string;
}

export interface RunStep {
  nodeId: string;
  blockType: BlockType;
  input: Record<string, any>;
  output: Record<string, any>;
  durationMs: number;
  status: "success" | "failed";
  error?: string;
}

export interface RunLog {
  workflowId: string;
  startedAt: string;
  status: "success" | "failed";
  steps: RunStep[];
}

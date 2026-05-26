import React from "react";
import { Handle, Position, useNodeConnections } from "@xyflow/react";
import { BlockType } from "@shared/types";
import {
  Clock,
  Webhook,
  Mail,
  Globe,
  Send,
  Slack,
  Sparkles,
  Tag,
  Wand2,
  GitBranch,
  RotateCw,
  Filter,
  CheckCircle2,
  AlertCircle,
  Play,
} from "lucide-react";

interface NodeData {
  type: BlockType;
  label: string;
  config: Record<string, any>;
  runStatus?: "success" | "failed" | "idle";
}

interface CustomBlockNodeProps {
  id: string;
  data: NodeData;
  selected?: boolean;
}

// Map BlockType to UI configurations
export const BLOCK_METADATA: Record<
  BlockType,
  {
    category: "trigger" | "action" | "ai" | "logic";
    icon: React.ComponentType<any>;
    colorClass: string;
    borderClass: string;
    bgClass: string;
    textClass: string;
    description: string;
    defaultLabel: string;
  }
> = {
  trigger_schedule: {
    category: "trigger",
    icon: Clock,
    colorClass: "text-violet-500",
    borderClass: "border-l-violet-500",
    bgClass: "bg-violet-50",
    textClass: "text-violet-700",
    description: "Run workflow on a recurring timer",
    defaultLabel: "Schedule Trigger",
  },
  trigger_webhook: {
    category: "trigger",
    icon: Webhook,
    colorClass: "text-violet-500",
    borderClass: "border-l-violet-500",
    bgClass: "bg-violet-50",
    textClass: "text-violet-700",
    description: "Trigger via HTTP POST webhook hook",
    defaultLabel: "Webhook Trigger",
  },
  trigger_email: {
    category: "trigger",
    icon: Mail,
    colorClass: "text-violet-500",
    borderClass: "border-l-violet-500",
    bgClass: "bg-violet-50",
    textClass: "text-violet-700",
    description: "Trigger when a new email arrives",
    defaultLabel: "Email Trigger",
  },
  action_http: {
    category: "action",
    icon: Globe,
    colorClass: "text-blue-500",
    borderClass: "border-l-blue-500",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    description: "Execute a custom REST API request",
    defaultLabel: "HTTP Request",
  },
  action_email: {
    category: "action",
    icon: Send,
    colorClass: "text-blue-500",
    borderClass: "border-l-blue-500",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    description: "Send an email notification",
    defaultLabel: "Send Email",
  },
  action_slack: {
    category: "action",
    icon: Slack,
    colorClass: "text-blue-500",
    borderClass: "border-l-blue-500",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    description: "Send message to a Slack channel",
    defaultLabel: "Slack Message",
  },
  ai_summarise: {
    category: "ai",
    icon: Sparkles,
    colorClass: "text-teal-500",
    borderClass: "border-l-teal-500",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    description: "Summarise text in target tone and length",
    defaultLabel: "AI Summarise",
  },
  ai_classify: {
    category: "ai",
    icon: Tag,
    colorClass: "text-teal-500",
    borderClass: "border-l-teal-500",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    description: "Categorize input text automatically",
    defaultLabel: "AI Classify",
  },
  ai_generate: {
    category: "ai",
    icon: Wand2,
    colorClass: "text-teal-500",
    borderClass: "border-l-teal-500",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    description: "Generate responses from custom prompts",
    defaultLabel: "AI Generate Text",
  },
  logic_if: {
    category: "logic",
    icon: GitBranch,
    colorClass: "text-amber-500",
    borderClass: "border-l-amber-500",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    description: "Evaluate expression and branch flows",
    defaultLabel: "If / Else Condition",
  },
  logic_loop: {
    category: "logic",
    icon: RotateCw,
    colorClass: "text-amber-500",
    borderClass: "border-l-amber-500",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    description: "Loop action blocks sequence",
    defaultLabel: "Loop",
  },
  logic_filter: {
    category: "logic",
    icon: Filter,
    colorClass: "text-amber-500",
    borderClass: "border-l-amber-500",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    description: "Filter data arrays matching values",
    defaultLabel: "Filter",
  },
};

export const CustomBlockNode: React.FC<CustomBlockNodeProps> = ({ id, data, selected }) => {
  const meta = BLOCK_METADATA[data.type] || BLOCK_METADATA.trigger_schedule;
  const Icon = meta.icon;

  // React Flow hooks to track active connections
  const incomingConnections = useNodeConnections({ handleType: "target" });
  const outgoingConnections = useNodeConnections({ handleType: "source" });

  const hasIncoming = incomingConnections.length > 0;
  const hasOutgoing = outgoingConnections.length > 0;

  // Connection logic: Triggers only need outgoing; other categories need both in and out
  const isConnectedBoth =
    meta.category === "trigger" ? hasOutgoing : hasIncoming && hasOutgoing;

  // Dynamic preview helper text based on block type configuration
  const getPreviewText = (): string => {
    const config = data.config || {};
    switch (data.type) {
      case "trigger_schedule":
        return `Every ${config.frequency || "day"} at ${config.time || "09:00"}`;
      case "trigger_webhook":
        return `POST ${config.path || "/v1/webhook"}`;
      case "trigger_email":
        return `Folder: ${config.folder || "Inbox"}`;
      case "action_http":
        return `${config.method || "GET"} ${config.url ? (config.url.length > 20 ? config.url.substring(0, 20) + "..." : config.url) : "https://api.com"}`;
      case "action_email":
        return `Email to: ${config.to || "Recipient"}`;
      case "action_slack":
        return `Post to: ${config.channel || "#general"}`;
      case "ai_summarise":
        return `Tone: ${config.tone || "neutral"} (${config.maxSentences || 3} sentences)`;
      case "ai_classify":
        return `Classify to: ${Array.isArray(config.categories) ? config.categories.join(", ") : "Categories"}`;
      case "ai_generate":
        return config.prompt ? (config.prompt.length > 24 ? config.prompt.substring(0, 24) + "..." : config.prompt) : "Prompt text";
      case "logic_if":
        return `${config.leftOperand || "Variable"} ${config.operator || "="} ${config.rightOperand || "Value"}`;
      case "logic_loop":
        return `Loop ${config.iterations || 5} times`;
      case "logic_filter":
        return `Filter key: ${config.filterKey || "status"}`;
      default:
        return "Not configured";
    }
  };

  // Replay status styling
  let glowBorderClass = "";
  if (data.runStatus === "success") {
    glowBorderClass = "node-success-glow border border-green-500";
  } else if (data.runStatus === "failed") {
    glowBorderClass = "node-failed-glow border border-red-500";
  }

  return (
    <div
      id={`blocknode-${id}`}
      className={`relative w-56 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm transition-all duration-200 ${
        meta.borderClass
      } border-l-[5px] ${
        selected ? "ring-2 ring-violet-500 scale-[1.02]" : "hover:shadow-md hover:scale-[1.01]"
      } ${glowBorderClass}`}
    >
      {/* Handles */}
      {meta.category !== "trigger" && (
        <Handle
          type="target"
          position={Position.Left}
          className="h-3.5 w-3.5 rounded-full border-[3px] border-white bg-zinc-400 hover:bg-zinc-600 transition-colors"
          style={{ left: "-9px" }}
        />
      )}
      
      <Handle
        type="source"
        position={Position.Right}
        className="h-3.5 w-3.5 rounded-full border-[3px] border-white bg-zinc-400 hover:bg-zinc-600 transition-colors"
        style={{ right: "-9px" }}
      />

      {/* Top row with Icon, Label, and Connection status */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className={`rounded-lg p-1.5 ${meta.bgClass} ${meta.colorClass}`}>
            <Icon size={16} strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-zinc-800 text-[13px] tracking-tight">
            {data.label || meta.defaultLabel}
          </span>
        </div>

        {/* Connection status dot */}
        <div className="flex items-center gap-1.5">
          {data.runStatus && data.runStatus !== "idle" && (
            <span className="flex h-5 w-5 items-center justify-center">
              {data.runStatus === "success" ? (
                <CheckCircle2 className="text-green-500" size={14} />
              ) : (
                <AlertCircle className="text-red-500" size={14} />
              )}
            </span>
          )}
          
          <div
            title={isConnectedBoth ? "Fully connected" : "Incomplete connections"}
            className={`h-2.5 w-2.5 rounded-full border border-white transition-colors duration-300 ${
              isConnectedBoth ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-zinc-300"
            }`}
          />
        </div>
      </div>

      {/* Config preview subtitle */}
      <div className="mt-2.5 border-t border-zinc-100 pt-2">
        <p className="text-[12px] font-medium text-zinc-500 leading-snug truncate">
          {getPreviewText()}
        </p>
      </div>
    </div>
  );
};

export default CustomBlockNode;

import React from "react";
import { BlockNode } from "@shared/types";
import { BLOCK_METADATA } from "../canvas/CustomBlockNode";
import { X, Play, Info, Plus, Trash } from "lucide-react";

interface BlockConfigPanelProps {
  selectedNode: BlockNode | null;
  allNodes: BlockNode[];
  onConfigChange: (nodeId: string, updatedConfig: Record<string, any>) => void;
  onClose: () => void;
}

export const BlockConfigPanel: React.FC<BlockConfigPanelProps> = ({
  selectedNode,
  allNodes,
  onConfigChange,
  onClose,
}) => {
  if (!selectedNode) return null;

  const config = selectedNode.config || {};
  const meta = BLOCK_METADATA[selectedNode.type];
  const Icon = meta ? meta.icon : Info;

  const handleChange = (key: string, value: any) => {
    const updated = { ...config, [key]: value };
    onConfigChange(selectedNode.id, updated);
  };

  // Get list of previous/other nodes that can be used as variables
  const variableSourceNodes = allNodes.filter((n) => n.id !== selectedNode.id);

  // Helper to append a variable expression to a string field
  const handleInsertVariable = (fieldKey: string, variableExpr: string) => {
    const currentValue = config[fieldKey] || "";
    handleChange(fieldKey, `${currentValue}{{${variableExpr}}}`);
  };

  // Forms mapping based on selected node block type
  const renderForm = () => {
    switch (selectedNode.type) {
      case "trigger_schedule":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Frequency
              </label>
              <select
                id="schedule-frequency"
                value={config.frequency || "daily"}
                onChange={(e) => handleChange("frequency", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Time Picker
              </label>
              <input
                id="schedule-time"
                type="time"
                value={config.time || "09:00"}
                onChange={(e) => handleChange("time", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Timezone
              </label>
              <select
                id="schedule-timezone"
                value={config.timezone || "UTC"}
                onChange={(e) => handleChange("timezone", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              >
                <option value="UTC">UTC (GMT+0)</option>
                <option value="EST">EST (GMT-5)</option>
                <option value="PST">PST (GMT-8)</option>
                <option value="GMT">GMT (GMT+1)</option>
              </select>
            </div>
          </div>
        );

      case "action_http":
        const headersList = config.headers || [];
        
        const updateHeader = (index: number, field: "key" | "value", val: string) => {
          const updated = [...headersList];
          updated[index] = { ...updated[index], [field]: val };
          handleChange("headers", updated);
        };

        const addHeader = () => {
          handleChange("headers", [...headersList, { key: "", value: "" }]);
        };

        const removeHeader = (index: number) => {
          const updated = headersList.filter((_: any, i: number) => i !== index);
          handleChange("headers", updated);
        };

        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                HTTP Method
              </label>
              <select
                id="http-method"
                value={config.method || "GET"}
                onChange={(e) => handleChange("method", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                URL Input
              </label>
              <input
                id="http-url"
                type="text"
                value={config.url || ""}
                onChange={(e) => handleChange("url", e.target.value)}
                placeholder="https://api.example.com/data"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                <span>Supports variable insertion</span>
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("url", v)}
                />
              </div>
            </div>

            {/* Headers configuration */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Headers
                </label>
                <button
                  id="btn-add-header"
                  type="button"
                  onClick={addHeader}
                  className="flex items-center gap-1 text-[11px] font-bold text-violet-600 hover:text-violet-700"
                >
                  <Plus size={12} /> Add
                </button>
              </div>

              <div className="mt-1 space-y-2">
                {headersList.map((header: any, index: number) => (
                  <div key={index} className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="Key"
                      value={header.key || ""}
                      onChange={(e) => updateHeader(index, "key", e.target.value)}
                      className="w-1/2 rounded-md border border-zinc-200 px-2 py-1 text-[11px] outline-none focus:border-violet-500"
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      value={header.value || ""}
                      onChange={(e) => updateHeader(index, "value", e.target.value)}
                      className="w-1/2 rounded-md border border-zinc-200 px-2 py-1 text-[11px] outline-none focus:border-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeHeader(index)}
                      className="text-zinc-400 hover:text-red-500"
                    >
                      <Trash size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Request Body */}
            {config.method !== "GET" && (
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Body (JSON or String)
                </label>
                <textarea
                  id="http-body"
                  value={config.body || ""}
                  onChange={(e) => handleChange("body", e.target.value)}
                  placeholder='{"name": "{{node_id.name}}"}'
                  rows={4}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[12px] font-mono text-zinc-700 outline-none focus:border-violet-500 focus:bg-white resize-none"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Supports JSON format</span>
                  <VariableDropdown
                    sources={variableSourceNodes}
                    onSelect={(v) => handleInsertVariable("body", v)}
                  />
                </div>
              </div>
            )}
          </div>
        );

      case "logic_if":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Left Operand (Variable Picker)
              </label>
              <input
                id="logic-left"
                type="text"
                value={config.leftOperand || ""}
                onChange={(e) => handleChange("leftOperand", e.target.value)}
                placeholder="{{node_1.body.status}}"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("leftOperand", v)}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Operator
              </label>
              <select
                id="logic-operator"
                value={config.operator || "="}
                onChange={(e) => handleChange("operator", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              >
                <option value="=">Equals (=)</option>
                <option value="!=">Not Equals (!=)</option>
                <option value=">">Greater Than (&gt;)</option>
                <option value="<">Less Than (&lt;)</option>
                <option value="contains">Contains</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Right Operand (Static Value)
              </label>
              <input
                id="logic-right"
                type="text"
                value={config.rightOperand || ""}
                onChange={(e) => handleChange("rightOperand", e.target.value)}
                placeholder="e.g. urgent or 100"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("rightOperand", v)}
                />
              </div>
            </div>
          </div>
        );

      case "ai_summarise":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Input Variable Picker
              </label>
              <input
                id="ai-summarise-input"
                type="text"
                value={config.inputVariable || ""}
                onChange={(e) => handleChange("inputVariable", e.target.value)}
                placeholder="{{node_1.body}}"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("inputVariable", v)}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Tone
              </label>
              <select
                id="ai-summarise-tone"
                value={config.tone || "neutral"}
                onChange={(e) => handleChange("tone", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              >
                <option value="neutral">Neutral</option>
                <option value="formal">Formal</option>
                <option value="brief">Brief / Quick</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Max Sentences ({config.maxSentences || 3})
                </label>
              </div>
              <input
                id="ai-summarise-sentences"
                type="range"
                min="1"
                max="5"
                value={config.maxSentences || 3}
                onChange={(e) => handleChange("maxSentences", parseInt(e.target.value))}
                className="mt-2 w-full accent-violet-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Output Variable Name
              </label>
              <input
                id="ai-summarise-output"
                type="text"
                value={config.outputVariableName || "summary"}
                onChange={(e) => handleChange("outputVariableName", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>
          </div>
        );

      case "action_email":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                To (Variable or Static)
              </label>
              <input
                id="email-to"
                type="text"
                value={config.to || ""}
                onChange={(e) => handleChange("to", e.target.value)}
                placeholder="alert@company.com"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("to", v)}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                From Name
              </label>
              <input
                id="email-from"
                type="text"
                value={config.fromName || "Blockflow Orchestrator"}
                onChange={(e) => handleChange("fromName", e.target.value)}
                placeholder="Blockflow"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Subject
              </label>
              <input
                id="email-subject"
                type="text"
                value={config.subject || ""}
                onChange={(e) => handleChange("subject", e.target.value)}
                placeholder="System Alert Notification"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("subject", v)}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Body Content
              </label>
              <textarea
                id="email-body"
                value={config.body || ""}
                onChange={(e) => handleChange("body", e.target.value)}
                placeholder="Hello, please review this summary: {{node_id.summary}}"
                rows={5}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white resize-none"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("body", v)}
                />
              </div>
            </div>
          </div>
        );

      case "action_slack":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Channel Name
              </label>
              <input
                id="slack-channel"
                type="text"
                value={config.channel || "#general"}
                onChange={(e) => handleChange("channel", e.target.value)}
                placeholder="e.g. #ops-alerts"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Message Text
                </label>
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("message", v)}
                />
              </div>
              <textarea
                id="slack-message"
                value={config.message || ""}
                onChange={(e) => handleChange("message", e.target.value)}
                placeholder="Summary: {{node_1.summary}}"
                rows={5}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white resize-none"
              />
            </div>
          </div>
        );

      case "ai_generate":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Custom AI Prompt
                </label>
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("prompt", v)}
                />
              </div>
              <textarea
                id="ai-generate-prompt"
                value={config.prompt || ""}
                onChange={(e) => handleChange("prompt", e.target.value)}
                placeholder="Create a personalized welcome message for: {{node_1.from}}"
                rows={6}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white resize-none"
              />
            </div>
          </div>
        );

      case "ai_classify":
        return (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Input Text Variable
              </label>
              <input
                id="ai-classify-input"
                type="text"
                value={config.inputText || ""}
                onChange={(e) => handleChange("inputText", e.target.value)}
                placeholder="{{node_1.subject}}"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
              <div className="mt-1 flex justify-end">
                <VariableDropdown
                  sources={variableSourceNodes}
                  onSelect={(v) => handleInsertVariable("inputText", v)}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Categories (Comma separated)
              </label>
              <input
                id="ai-classify-categories"
                type="text"
                value={Array.isArray(config.categories) ? config.categories.join(", ") : "support, sales, billing, other"}
                onChange={(e) =>
                  handleChange(
                    "categories",
                    e.target.value.split(",").map((s) => s.trim())
                  )
                }
                placeholder="support, sales, billing"
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-medium text-zinc-700 outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="rounded-lg border border-dashed border-zinc-200 p-4 text-center">
            <p className="text-[13px] font-medium text-zinc-400">
              No editable parameters for this block type.
            </p>
          </div>
        );
    }
  };

  return (
    <div
      id="config-drawer-panel"
      className="flex h-full w-[320px] flex-col border-l border-zinc-200 bg-white shadow-xl transition-all duration-300 animate-[slideInRight_0.2s_ease-out]"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 p-4">
        <div className="flex items-center gap-2">
          <div className={`rounded-lg p-1.5 ${meta.bgClass} ${meta.colorClass}`}>
            <Icon size={16} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-extrabold text-[14px] text-zinc-900 leading-none">
              Configure Block
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {selectedNode.label}
            </span>
          </div>
        </div>
        <button
          id="btn-close-config"
          onClick={onClose}
          className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-4">{renderForm()}</div>

      {/* Panel Footer */}
      <div className="border-t border-zinc-100 bg-zinc-50 p-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-500 leading-normal">
          <Play className="text-violet-600" size={12} />
          <span>Config changes update live in builder.</span>
        </div>
      </div>
    </div>
  );
};

// Variable Dropdown component helper
interface VariableDropdownProps {
  sources: BlockNode[];
  onSelect: (expr: string) => void;
}

const VariableDropdown: React.FC<VariableDropdownProps> = ({ sources, onSelect }) => {
  const [open, setOpen] = React.useState(false);

  if (sources.length === 0) return null;

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-zinc-500 hover:bg-zinc-200 transition-colors"
      >
        {`{x} Insert Variable`}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-1 z-20 w-48 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none max-h-40 overflow-y-auto">
            <div className="py-1">
              {sources.map((node) => {
                // Determine appropriate attributes based on node type
                const attrs = getNodeOutputAttributes(node.type);
                
                return (
                  <div key={node.id} className="px-2 py-1 border-b border-zinc-50 last:border-0">
                    <span className="block text-[9px] font-bold text-zinc-400 truncate">
                      {node.label}
                    </span>
                    {attrs.map((attr) => (
                      <button
                        key={attr}
                        type="button"
                        onClick={() => {
                          onSelect(`${node.id}.${attr}`);
                          setOpen(false);
                        }}
                        className="block w-full text-left px-1 py-0.5 text-[10px] font-semibold text-zinc-700 hover:bg-violet-50 hover:text-violet-700 rounded transition-colors"
                      >
                        {attr}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Map block types to possible output variable keys
function getNodeOutputAttributes(type: string): string[] {
  switch (type) {
    case "trigger_schedule":
      return ["triggered", "timestamp", "frequency"];
    case "trigger_webhook":
      return ["triggered", "timestamp", "path", "body"];
    case "trigger_email":
      return ["triggered", "timestamp", "from", "subject", "body"];
    case "action_http":
      return ["status", "body", "headers"];
    case "action_email":
      return ["sent", "to", "subject", "body"];
    case "action_slack":
      return ["posted", "channel", "message"];
    case "ai_summarise":
      return ["summary", "tone", "maxSentences"];
    case "ai_classify":
      return ["category", "inputText"];
    case "ai_generate":
      return ["text"];
    default:
      return ["output"];
  }
}

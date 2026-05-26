import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  MarkerType,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import { BlockNode as SharedBlockNode, WorkflowEdge, BlockType } from "@shared/types";
import CustomBlockNode, { BLOCK_METADATA } from "../components/canvas/CustomBlockNode";
import BlockLibrary from "../components/sidebar/BlockLibrary";
import { BlockConfigPanel } from "../components/config/BlockConfigPanel";
import {
  Play,
  Save,
  Clock,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Database,
  ArrowRight,
  Loader2,
  Sparkles,
  History,
  X,
} from "lucide-react";

// Register custom node type
const nodeTypes = {
  blockflowNode: CustomBlockNode,
};

// Generates unique ids
const generateId = () => `node_${Math.random().toString(36).substring(2, 9)}`;

// Main Canvas Inner Workspace
const CanvasInner: React.FC = () => {
  const { screenToFlowPosition } = useReactFlow();

  // Workflow meta states
  const [workflowId, setWorkflowId] = useState<string>(() => `wf_${Math.random().toString(36).substring(2, 9)}`);
  const [workflowName, setWorkflowName] = useState("Untitled Workflow");
  const [isEditingName, setIsEditingName] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // React Flow states
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);

  // Selection & Panels states
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [runHistory, setRunHistory] = useState<any[]>([]);

  // Execution runner states
  const [isRunning, setIsRunning] = useState(false);
  const [activeRunLog, setActiveRunLog] = useState<any>(null);

  // NL Generator states
  const [promptText, setPromptText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-save tracker
  useEffect(() => {
    const interval = setInterval(() => {
      if (isDirty) {
        handleSaveWorkflow(true);
      }
    }, 30000); // 30s auto-save check
    return () => clearInterval(interval);
  }, [isDirty, workflowName, nodes, edges]);

  // Fetch runs history when drawer is opened
  useEffect(() => {
    if (isHistoryOpen && workflowId) {
      fetchRunHistory();
    }
  }, [isHistoryOpen, workflowId]);

  const fetchRunHistory = async () => {
    try {
      const res = await fetch(`/api/workflows/${workflowId}/runs`);
      const data = await res.json();
      if (data.data) {
        setRunHistory(data.data);
      }
    } catch (err) {
      console.error("Failed to load run history", err);
    }
  };

  // Maps custom edges styles matching category color
  const getEdgeStyle = useCallback((sourceNodeId: string) => {
    const sourceNode = nodes.find((n: any) => n.id === sourceNodeId);
    if (!sourceNode) return { stroke: "#a1a1aa" };

    const type = sourceNode.data.type as BlockType;
    const meta = BLOCK_METADATA[type];
    
    let color = "#a1a1aa"; // Gray default
    if (meta) {
      if (meta.category === "trigger") color = "#8b5cf6"; // Purple
      else if (meta.category === "action") color = "#3b82f6"; // Blue
      else if (meta.category === "ai") color = "#14b8a6"; // Teal
      else if (meta.category === "logic") color = "#f59e0b"; // Amber
    }

    return {
      stroke: color,
      strokeWidth: 2,
    };
  }, [nodes]);

  // Hook to handle connecting nodes
  const onConnect = useCallback(
    (connection: Connection) => {
      setIsDirty(true);
      const edgeStyle = getEdgeStyle(connection.source);
      
      const newEdge = {
        ...connection,
        id: `edge_${connection.source}_${connection.target}`,
        animated: true,
        style: edgeStyle,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeStyle.stroke,
        },
      };
      
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, getEdgeStyle]
  );

  // HTML5 Drag & Drop handlers
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow") as BlockType;
      if (!type) return;

      // Project mouse screen coords into flow coordinates
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const meta = BLOCK_METADATA[type];
      const newNodeId = generateId();

      const newNode = {
        id: newNodeId,
        type: "blockflowNode",
        position,
        data: {
          type,
          label: meta ? meta.defaultLabel : "Custom Block",
          config: {},
          runStatus: "idle",
        },
      };

      setIsDirty(true);
      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes]
  );

  // Configuration forms change listener
  const handleConfigChange = (nodeId: string, updatedConfig: Record<string, any>) => {
    setIsDirty(true);
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              config: updatedConfig,
            },
          };
        }
        return node;
      })
    );
  };

  // Keyboard shortcut: Delete selected node/edge on Backspace
  const onNodesDelete = useCallback(() => {
    setIsDirty(true);
    setSelectedNodeId(null);
  }, []);

  // Save workflow state to database
  const handleSaveWorkflow = async (isAuto = false) => {
    if (!isAuto) setSaveStatus("saving");
    
    // Map React Flow nodes back to shared TS BlockNode format
    const formattedNodes: SharedBlockNode[] = nodes.map((n: any) => ({
      id: n.id,
      type: n.data.type,
      label: n.data.label,
      config: n.data.config,
      position: n.position,
    }));

    const formattedEdges: WorkflowEdge[] = edges.map((e: any) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    }));

    try {
      const res = await fetch("/api/workflows/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workflowId,
          name: workflowName,
          nodes: formattedNodes,
          edges: formattedEdges,
        }),
      });

      const data = await res.json();
      if (data.data) {
        setIsDirty(false);
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error("Save failed", err);
      setSaveStatus("error");
    }
  };

  // Execute the visual workflow
  const handleRunWorkflow = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    // Reset previous execution colors
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, runStatus: "idle" } })));

    const formattedNodes: SharedBlockNode[] = nodes.map((n: any) => ({
      id: n.id,
      type: n.data.type,
      label: n.data.label,
      config: n.data.config,
      position: n.position,
    }));

    const formattedEdges: WorkflowEdge[] = edges.map((e: any) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    }));

    try {
      const res = await fetch("/api/workflows/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId,
          nodes: formattedNodes,
          edges: formattedEdges,
        }),
      });

      const data = await res.json();
      if (data.data) {
        const runLog = data.data;
        setActiveRunLog(runLog);
        
        // Staggered node animation based on executed steps
        runLog.steps.forEach((step: any, index: number) => {
          setTimeout(() => {
            setNodes((nds) =>
              nds.map((n) => {
                if (n.id === step.nodeId) {
                  return {
                    ...n,
                    data: {
                      ...n.data,
                      runStatus: step.status,
                    },
                  };
                }
                return n;
              })
            );
          }, index * 400); // Stagger step success glow
        });

        // Refresh runs history list
        fetchRunHistory();
      } else {
        alert(`Execution Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Workflow run execution failed", err);
    } finally {
      setIsRunning(false);
    }
  };

  // Phase 7: History replay - glows nodes green or red based on past logs
  const handleReplayRun = (run: any) => {
    // Reset all
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, runStatus: "idle" } })));

    run.steps.forEach((step: any, index: number) => {
      setTimeout(() => {
        setNodes((nds) =>
          nds.map((n) => {
            if (n.id === step.nodeId) {
              return {
                ...n,
                data: {
                  ...n.data,
                  runStatus: step.status,
                },
              };
            }
            return n;
          })
        );
      }, index * 250);
    });
  };

  // Phase 6: Natural Language prompt submit
  const handleNlGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim() || isGenerating) return;

    setIsGenerating(true);
    setNodes([]);
    setEdges([]);

    try {
      const res = await fetch("/api/workflows/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText }),
      });

      const json = await res.json();
      if (json.data) {
        const { nodes: genNodes, edges: genEdges } = json.data;

        // Visual fade-in stagger animation: add nodes one-by-one with 80ms spacing
        genNodes.forEach((node: any, index: number) => {
          setTimeout(() => {
            const meta = BLOCK_METADATA[node.type as BlockType];
            const flowNode = {
              id: node.id,
              type: "blockflowNode",
              position: node.position,
              data: {
                type: node.type,
                label: node.label || (meta ? meta.defaultLabel : "Custom Node"),
                config: node.config || {},
                runStatus: "idle",
              },
            };

            setNodes((nds) => nds.concat(flowNode));
          }, index * 80);
        });

        // Set edges after all nodes are spawned
        setTimeout(() => {
          const flowEdges = genEdges.map((edge: any) => {
            const edgeStyle = getEdgeStyle(edge.source);
            return {
              id: edge.id,
              source: edge.source,
              target: edge.target,
              animated: true,
              style: edgeStyle,
              markerEnd: {
                type: MarkerType.ArrowClosed,
                color: edgeStyle.stroke,
              },
            };
          });
          setEdges(flowEdges);
        }, genNodes.length * 80 + 100);

        setIsDirty(true);
        setPromptText("");
      } else {
        alert(`AI Generation Failed: ${json.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error occurred during workflow generation");
    } finally {
      setIsGenerating(false);
    }
  };

  // Selected config panel node reference
  const selectedNode = nodes.find((n: any) => n.id === selectedNodeId)
    ? {
        id: selectedNodeId!,
        type: nodes.find((n: any) => n.id === selectedNodeId)!.data.type,
        label: nodes.find((n: any) => n.id === selectedNodeId)!.data.label,
        config: nodes.find((n: any) => n.id === selectedNodeId)!.data.config,
        position: nodes.find((n: any) => n.id === selectedNodeId)!.position,
      }
    : null;

  return (
    <div className="flex h-screen w-screen flex-row overflow-hidden font-sans select-none bg-zinc-950 text-zinc-100">
      {/* PHASE 3: SIDEBAR BLOCK LIBRARY */}
      <BlockLibrary />

      {/* Main Builder Container */}
      <div className="relative flex h-full flex-1 flex-col overflow-hidden">
        {/* Toolbar Header */}
        <header className="flex h-14 w-full items-center justify-between border-b border-zinc-200 bg-white px-6 shadow-sm z-10 text-zinc-800">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[16px] text-violet-600 bg-violet-50 px-2 py-0.5 rounded-lg border border-violet-100">
                ⚡
              </span>
              <span className="text-[11px] font-bold text-zinc-400">/</span>
            </div>

            {/* Inline Editable Name */}
            {isEditingName ? (
              <input
                id="header-wf-name-input"
                type="text"
                value={workflowName}
                onChange={(e) => {
                  setWorkflowName(e.target.value);
                  setIsDirty(true);
                }}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === "Enter" && setIsEditingName(false)}
                autoFocus
                className="rounded border border-zinc-300 px-2 py-0.5 text-[14px] font-bold text-zinc-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
              />
            ) : (
              <h2
                id="header-wf-name"
                onClick={() => setIsEditingName(true)}
                className="cursor-pointer text-[14px] font-bold text-zinc-800 hover:text-violet-600 border border-transparent hover:border-zinc-200 rounded px-2 py-0.5 transition-colors"
                title="Click to rename"
              >
                {workflowName}
              </h2>
            )}

            {/* Save Status / Indicators */}
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                <Loader2 size={12} className="animate-spin" /> Saving...
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-green-500">
                <CheckCircle size={12} /> Auto-saved
              </span>
            )}
            {isDirty && saveStatus === "idle" && (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-500">
                ● Unsaved changes
              </span>
            )}
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex items-center gap-2.5">
            {/* History Trigger */}
            <button
              id="btn-runs-history"
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-all active:scale-[0.98]"
            >
              <History size={14} /> Runs History
            </button>

            {/* Save button */}
            <button
              id="btn-save-workflow"
              onClick={() => handleSaveWorkflow(false)}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-all active:scale-[0.98]"
            >
              <Save size={14} /> Save Flow
            </button>

            {/* Run button */}
            <button
              id="btn-run-workflow"
              onClick={handleRunWorkflow}
              disabled={isRunning || nodes.length === 0}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-[12px] font-bold text-white shadow-md transition-all active:scale-[0.98] ${
                isRunning || nodes.length === 0
                  ? "bg-zinc-400 cursor-not-allowed shadow-none"
                  : "bg-violet-600 hover:bg-violet-700 shadow-[0_2px_8px_rgba(124,58,237,0.3)]"
              }`}
            >
              {isRunning ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Running
                </>
              ) : (
                <>
                  <Play size={14} /> Run Flow
                </>
              )}
            </button>
          </div>
        </header>

        {/* React Flow Workspace Canvas */}
        <main
          id="canvas-react-flow-workspace"
          className="flex-1 w-full bg-zinc-950 relative"
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <div className="max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center shadow-xl backdrop-blur-md">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-zinc-400 text-lg border border-zinc-700/50">
                  ⚡
                </div>
                <h3 className="mt-4 font-bold text-[14px] text-zinc-100">
                  Build your first automation
                </h3>
                <p className="mt-1.5 text-[12px] font-medium text-zinc-500 leading-normal">
                  Drag any trigger or action block from the library sidebar onto the dark canvas to start, or type a goal below!
                </p>
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-bold text-violet-400">
                  <span>"Drag a block from the left to start"</span>
                </div>
              </div>
            </div>
          )}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            snapToGrid
            snapGrid={[20, 20]}
            onNodeClick={(_e, node) => setSelectedNodeId(node.id)}
            onPaneClick={() => setSelectedNodeId(null)}
            onNodesDelete={onNodesDelete}
            deleteKeyCode={["Backspace", "Delete"]}
            className="h-full w-full"
            fitView
          >
            <Background color="#27272a" gap={20} size={1} />
            <Controls className="!bg-zinc-900 !border-zinc-800 !shadow-lg [&>button]:!border-zinc-800 [&>button]:!text-zinc-400 [&_path]:fill-zinc-400 hover:[&>button]:!bg-zinc-800" />
          </ReactFlow>
        </main>

        {/* PHASE 6: NATURAL LANGUAGE BOTTOM PROMPT BAR */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[540px] px-4 z-10 pointer-events-auto">
          <form
            id="prompt-bar-generator-form"
            onSubmit={handleNlGenerate}
            className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 p-1.5 shadow-2xl backdrop-blur-md focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500 transition-all"
          >
            <input
              id="prompt-bar-input"
              type="text"
              placeholder='💬 Describe what you want, e.g. "check emails and summarise urgent ones"'
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              disabled={isGenerating}
              className="flex-1 bg-transparent px-4 py-1 text-[13px] font-medium text-zinc-100 outline-none placeholder:text-zinc-500"
            />
            <button
              id="btn-prompt-bar-submit"
              type="submit"
              disabled={isGenerating || !promptText.trim()}
              className="flex h-8 items-center gap-1 rounded-full bg-violet-600 px-4 text-[11px] font-bold text-white shadow-lg hover:bg-violet-700 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:shadow-none transition-colors active:scale-95"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={12} className="animate-spin" /> Synthesizing
                </>
              ) : (
                <>
                  Build <ArrowRight size={12} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* PHASE 4: RIGHT CONFIG DRAW PANEL */}
      <div className={`transition-all duration-300 ${selectedNodeId ? "w-[320px]" : "w-0"} h-full overflow-hidden`}>
        <BlockConfigPanel
          selectedNode={selectedNode}
          allNodes={nodes.map((n: any) => ({
            id: n.id,
            type: n.data.type,
            label: n.data.label,
            config: n.data.config,
            position: n.position,
          }))}
          onConfigChange={handleConfigChange}
          onClose={() => setSelectedNodeId(null)}
        />
      </div>

      {/* PHASE 7: RUNS HISTORY DRAWER */}
      {isHistoryOpen && (
        <div className="fixed inset-y-0 right-0 z-20 flex w-80 flex-col border-l border-zinc-800 bg-zinc-900 shadow-2xl animate-[slideInRight_0.2s_ease-out] text-zinc-100">
          <div className="flex items-center justify-between border-b border-zinc-800 p-4">
            <div className="flex items-center gap-2">
              <History className="text-violet-500" size={16} />
              <h3 className="font-extrabold text-[14px]">Workflow Run History</h3>
            </div>
            <button
              id="btn-close-history"
              onClick={() => setIsHistoryOpen(false)}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {runHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center text-zinc-500">
                <Clock size={24} className="mb-2 opacity-50" />
                <p className="text-[12px] font-medium">No previous executions found.</p>
              </div>
            ) : (
              runHistory.map((run) => (
                <div
                  key={run.id}
                  onClick={() => handleReplayRun(run)}
                  className="group cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 p-3 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-zinc-500">
                      {new Date(run.startedAt).toLocaleTimeString()}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        run.status === "success"
                          ? "bg-green-950 text-green-400 border border-green-800"
                          : "bg-red-950 text-red-400 border border-red-800"
                      }`}
                    >
                      {run.status === "success" ? "Success" : "Failed"}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] font-medium text-zinc-400">
                    Duration: <span className="font-bold text-zinc-300">{run.durationMs}ms</span>
                  </p>
                  
                  <div className="mt-2.5 flex items-center justify-between border-t border-zinc-900 pt-2 text-[10px] font-semibold text-zinc-500 group-hover:text-violet-400 transition-colors">
                    <span>Replay Glow Replay ↗</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}

import { BlockNode, WorkflowEdge, RunLog, RunStep } from "@shared/types";
import { executorsRegistry } from "./index";
import { ExecutorContext } from "./types";

/**
 * Topologically sorts nodes using Kahn's algorithm.
 * Throws an error if a cycle is detected.
 */
export function topologicalSort(nodes: BlockNode[], edges: WorkflowEdge[]): BlockNode[] {
  const inDegree: Record<string, number> = {};
  const adjList: Record<string, string[]> = {};

  // Initialize
  nodes.forEach((node) => {
    inDegree[node.id] = 0;
    adjList[node.id] = [];
  });

  // Build adjacency list and calculate in-degrees
  edges.forEach((edge) => {
    if (adjList[edge.source] && inDegree[edge.target] !== undefined) {
      adjList[edge.source].push(edge.target);
      inDegree[edge.target]++;
    }
  });

  // Queue of nodes with in-degree = 0
  const queue: string[] = [];
  nodes.forEach((node) => {
    if (inDegree[node.id] === 0) {
      queue.push(node.id);
    }
  });

  const sorted: BlockNode[] = [];

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const node = nodes.find((n) => n.id === nodeId);
    if (node) {
      sorted.push(node);
    }

    const neighbors = adjList[nodeId] || [];
    neighbors.forEach((neighborId) => {
      inDegree[neighborId]--;
      if (inDegree[neighborId] === 0) {
        queue.push(neighborId);
      }
    });
  }

  if (sorted.length !== nodes.length) {
    throw new Error("Cycle detected in the workflow! Kahn's algorithm failed to sort topological order.");
  }

  return sorted;
}

/**
 * Executes a workflow graph in topological order.
 */
export async function executeWorkflow(
  workflowId: string,
  nodes: BlockNode[],
  edges: WorkflowEdge[]
): Promise<RunLog> {
  const startedAt = new Date().toISOString();
  const sortedNodes = topologicalSort(nodes, edges);
  
  const context: ExecutorContext = {};
  const steps: RunStep[] = [];
  let workflowStatus: "success" | "failed" = "success";

  for (const node of sortedNodes) {
    const executor = executorsRegistry[node.type];
    
    if (!executor) {
      const errorMsg = `No executor found for block type: ${node.type}`;
      steps.push({
        nodeId: node.id,
        blockType: node.type,
        input: node.config,
        output: {},
        durationMs: 0,
        status: "failed",
        error: errorMsg,
      });
      workflowStatus = "failed";
      break;
    }

    const startTime = Date.now();
    let output: Record<string, any> = {};
    let stepStatus: "success" | "failed" = "success";
    let stepError: string | undefined;

    try {
      // Execute the block passing the cumulative context of all previous blocks
      const result = await executor.execute(node.config, context);
      output = result.output;
      
      if (result.error) {
        stepStatus = "failed";
        stepError = result.error;
        workflowStatus = "failed";
      } else {
        // Record output in context for future nodes to reference
        context[node.id] = output;
      }
    } catch (err: any) {
      stepStatus = "failed";
      stepError = err.message || "Unknown execution error";
      workflowStatus = "failed";
    }

    const durationMs = Date.now() - startTime;
    
    steps.push({
      nodeId: node.id,
      blockType: node.type,
      input: JSON.parse(JSON.stringify(node.config)), // Deep clone input configuration
      output,
      durationMs,
      status: stepStatus,
      error: stepError,
    });

    if (stepStatus === "failed") {
      // Stop execution on first block failure
      break;
    }
  }

  return {
    workflowId,
    startedAt,
    status: workflowStatus,
    steps,
  };
}

import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { executeWorkflow } from "./executors/engine";
import { callClaude } from "./executors/ai_helper";
import { BlockNode, WorkflowEdge } from "@shared/types";

const prisma = new PrismaClient();
export const apiRouter = Router();

// ==========================================
// RESILIENT IN-MEMORY HOT-SWAP DATABASE
// ==========================================
// Actively stores states in-memory if Prisma/Postgres is offline
const memoryWorkflows: Record<string, any> = {};
const memoryRuns: Record<string, any[]> = {};

async function isDatabaseOnline(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

// Ensure a default user exists in active Postgres
async function ensureDefaultUser() {
  const defaultUserId = "default_user_id";
  try {
    const user = await prisma.user.findUnique({ where: { id: defaultUserId } });
    if (!user) {
      await prisma.user.create({
        data: {
          id: defaultUserId,
          email: "developer@blockflow.dev",
          name: "Developer Admin",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
        },
      });
    }
  } catch {
    // Suppress Postgres exceptions during offline fallback modes
  }
  return defaultUserId;
}

/**
 * PHASE 5: RUN WORKFLOW
 * POST /api/workflows/run
 * Accepts: { workflowId?: string, nodes: BlockNode[], edges: WorkflowEdge[] }
 */
apiRouter.post("/workflows/run", async (req: Request, res: Response) => {
  const { workflowId, nodes, edges } = req.body;

  if (!nodes || !edges) {
    return res.status(400).json({
      data: null,
      error: "Missing nodes or edges in request body",
    });
  }

  try {
    const runWorkflowId = workflowId || "temporary_run";
    const runLog = await executeWorkflow(runWorkflowId, nodes, edges);

    // Save run details
    const dbOnline = await isDatabaseOnline();
    if (workflowId && workflowId !== "temporary_run") {
      const newRunItem = {
        id: `run_${Math.random().toString(36).substring(2, 9)}`,
        workflowId,
        durationMs: runLog.steps.reduce((sum, s) => sum + s.durationMs, 0),
        status: runLog.status,
        startedAt: new Date(runLog.startedAt),
        steps: runLog.steps.map((step) => ({
          nodeId: step.nodeId,
          blockType: step.blockType,
          input: step.input,
          output: step.output,
          durationMs: step.durationMs,
          status: step.status,
          error: step.error || null,
        })),
      };

      if (dbOnline) {
        try {
          const workflowExists = await prisma.workflow.findUnique({
            where: { id: workflowId },
          });

          if (workflowExists) {
            await prisma.workflowRun.create({
              data: {
                workflowId,
                durationMs: newRunItem.durationMs,
                status: newRunItem.status,
                startedAt: newRunItem.startedAt,
                steps: {
                  create: newRunItem.steps,
                },
              },
            });
          }
        } catch (dbErr: any) {
          console.warn("⚠️ Failed to write run logs to Postgres, using memory write:", dbErr.message);
          if (!memoryRuns[workflowId]) memoryRuns[workflowId] = [];
          memoryRuns[workflowId].unshift(newRunItem);
        }
      } else {
        // Save in-memory directly
        console.log("💾 Offline Mode: Logged run history to In-Memory Hot-Swap DB.");
        if (!memoryRuns[workflowId]) memoryRuns[workflowId] = [];
        memoryRuns[workflowId].unshift(newRunItem);
      }
    }

    return res.status(200).json({
      data: runLog,
      error: null,
    });
  } catch (err: any) {
    return res.status(500).json({
      data: null,
      error: err.message || "Failed to execute workflow graph",
    });
  }
});

/**
 * PHASE 7: SAVE WORKFLOW
 * POST /api/workflows/save
 * Accepts: { id: string, name: string, nodes: BlockNode[], edges: WorkflowEdge[] }
 */
apiRouter.post("/workflows/save", async (req: Request, res: Response) => {
  const { id, name, nodes, edges } = req.body;

  if (!id || !name || !nodes || !edges) {
    return res.status(400).json({
      data: null,
      error: "Missing id, name, nodes, or edges in payload",
    });
  }

  try {
    const dbOnline = await isDatabaseOnline();
    let savedWorkflow = null;

    if (dbOnline) {
      try {
        const userId = await ensureDefaultUser();
        savedWorkflow = await prisma.workflow.upsert({
          where: { id },
          update: {
            name,
            nodes: nodes as any,
            edges: edges as any,
            updatedAt: new Date(),
          },
          create: {
            id,
            name,
            nodes: nodes as any,
            edges: edges as any,
            userId,
          },
        });
      } catch (dbErr: any) {
        console.warn("⚠️ Upsert to Postgres failed, falling back to In-Memory Hot-Swap DB:", dbErr.message);
      }
    }

    if (!savedWorkflow) {
      // In-Memory Fallback
      savedWorkflow = {
        id,
        name,
        nodes,
        edges,
        userId: "default_user_id",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryWorkflows[id] = savedWorkflow;
      console.log(`💾 Offline Mode: Successfully saved workflow "${name}" to In-Memory Hot-Swap DB.`);
    }

    return res.status(200).json({
      data: savedWorkflow,
      error: null,
    });
  } catch (err: any) {
    return res.status(500).json({
      data: null,
      error: err.message || "Failed to save workflow state",
    });
  }
});

/**
 * PHASE 6: NATURAL LANGUAGE GENERATOR
 * POST /api/workflows/generate
 * Accepts: { prompt: string }
 */
apiRouter.post("/workflows/generate", async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({
      data: null,
      error: "Missing or invalid prompt string",
    });
  }

  const blockTypes = [
    "trigger_schedule",
    "trigger_webhook",
    "trigger_email",
    "action_http",
    "action_email",
    "action_slack",
    "ai_summarise",
    "ai_classify",
    "ai_generate",
    "logic_if",
    "logic_loop",
    "logic_filter",
  ];

  const systemPrompt = `You are a workflow builder assistant. Given a user's description, return a JSON object with { nodes: BlockNode[], edges: WorkflowEdge[] } using only these block types: [${blockTypes.join(
    ", "
  )}]. Positions should be laid out left to right with 220px spacing (y position around 250). Return only valid JSON, no explanation. Do not wrap in markdown code blocks like \\\`\\\`\\\`json. Output raw JSON object starting with { and ending with }. Ensure all node configs have appropriate default variables or parameters reflecting the prompt request. Example: Schedule trigger configurations, Slack channel or target email addresses.`;

  try {
    const rawResult = await callClaude(systemPrompt, prompt);
    let cleanedResult = rawResult.trim();
    
    // Safety check if LLM still wraps in markdown fences
    if (cleanedResult.startsWith("```")) {
      cleanedResult = cleanedResult.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    }

    const workflowData = JSON.parse(cleanedResult);

    return res.status(200).json({
      data: workflowData,
      error: null,
    });
  } catch (err: any) {
    return res.status(500).json({
      data: null,
      error: err.message || "Failed to parse generated workflow AI response",
    });
  }
});

/**
 * GET RUN HISTORY
 * GET /api/workflows/:id/runs
 */
apiRouter.get("/workflows/:id/runs", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const dbOnline = await isDatabaseOnline();
    let runs = [];

    if (dbOnline) {
      try {
        runs = await prisma.workflowRun.findMany({
          where: { workflowId: id },
          orderBy: { startedAt: "desc" },
          include: {
            steps: true,
          },
        });
      } catch {
        runs = memoryRuns[id] || [];
      }
    } else {
      runs = memoryRuns[id] || [];
    }

    return res.status(200).json({
      data: runs,
      error: null,
    });
  } catch (err: any) {
    return res.status(500).json({
      data: null,
      error: err.message || "Failed to fetch run logs history",
    });
  }
});

/**
 * GET WORKFLOW DETAILS
 * GET /api/workflows/:id
 */
apiRouter.get("/workflows/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const dbOnline = await isDatabaseOnline();
    let workflow = null;

    if (dbOnline) {
      try {
        workflow = await prisma.workflow.findUnique({
          where: { id },
        });
      } catch {
        workflow = memoryWorkflows[id] || null;
      }
    } else {
      workflow = memoryWorkflows[id] || null;
    }

    if (!workflow) {
      return res.status(404).json({
        data: null,
        error: "Workflow not found",
      });
    }

    return res.status(200).json({
      data: workflow,
      error: null,
    });
  } catch (err: any) {
    return res.status(500).json({
      data: null,
      error: err.message || "Failed to retrieve workflow details",
    });
  }
});

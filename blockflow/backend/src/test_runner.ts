import { executeWorkflow } from "./executors/engine";
import { BlockNode, WorkflowEdge } from "@shared/types";

async function runTestPipeline() {
  console.log("⚡ Starting Blockflow Execution Engine Test Pipeline...");

  // Define visual workflow graph (Schedule -> AI Summarise -> Slack Alert)
  const nodes: BlockNode[] = [
    {
      id: "node_1",
      type: "trigger_schedule",
      label: "Morning Timer",
      position: { x: 100, y: 250 },
      config: {
        frequency: "daily",
        time: "09:00",
        timezone: "UTC",
      },
    },
    {
      id: "node_2",
      type: "ai_summarise",
      label: "AI Briefing",
      position: { x: 350, y: 250 },
      config: {
        inputVariable: "Status log: All systems online. Gateway responding in 14ms. Core processors running at 22% CPU capacity. Critical tasks executed safely.",
        tone: "brief",
        maxSentences: 1,
      },
    },
    {
      id: "node_3",
      type: "action_slack",
      label: "Slack Alert",
      position: { x: 600, y: 250 },
      config: {
        channel: "#system-alerts",
        message: "⚡ Daily Report Status Summary: {{node_2.summary}} (Scheduled: {{node_1.frequency}} at {{node_1.time}})",
      },
    },
  ];

  const edges: WorkflowEdge[] = [
    { id: "edge_1_2", source: "node_1", target: "node_2" },
    { id: "edge_2_3", source: "node_2", target: "node_3" },
  ];

  try {
    const started = Date.now();
    // Run the engine
    const runLog = await executeWorkflow("test_workflow_id", nodes, edges);
    const duration = Date.now() - started;

    console.log("\n==================================================");
    console.log("🎉 PIPELINE EXECUTION SUCCESSFUL!");
    console.log(`⏱️  Total Engine Duration: ${duration}ms`);
    console.log(`📊 Pipeline Overall Status: ${runLog.status.toUpperCase()}`);
    console.log("==================================================\n");

    runLog.steps.forEach((step, idx) => {
      console.log(`[Step ${idx + 1}] Node: "${step.nodeId}" (${step.blockType})`);
      console.log(`⏱️  Duration: ${step.durationMs}ms`);
      console.log(`🟢 Status: ${step.status.toUpperCase()}`);
      console.log("📥 Input Config:", JSON.stringify(step.input, null, 2));
      console.log("📤 Output Data:", JSON.stringify(step.output, null, 2));
      if (step.error) {
        console.log(`❌ Error: ${step.error}`);
      }
      console.log("--------------------------------------------------");
    });

  } catch (err: any) {
    console.error("❌ Test Pipeline execution failed with exception:", err.message);
  }
}

// Boot the test runner
runTestPipeline();

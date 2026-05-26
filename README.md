# ⚡ Blockflow — The Visual, AI-Orchestrated Workflow Engine for Non-Coders

[![System Architecture](https://img.shields.io/badge/Architecture-Clean%20Monorepo-violet?style=flat-square)](#)
[![Stack](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TS%20%2B%20React%20Flow%20v12-blue?style=flat-square)](#)
[![Backend](https://img.shields.io/badge/Backend-Node%20%2B%20Express%20%2B%20TS-emerald?style=flat-square)](#)
[![DB](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20Resilient%20Hotswap-amber?style=flat-square)](#)

Blockflow is a premium, high-fidelity **visual drag-and-drop workflow builder** engineered to democratize application development and process automation. Designed specifically for non-coders, Blockflow combines a gorgeous, dark-themed interactive node canvas with the cognitive power of **Anthropic Claude AI** and a robust execution graph backend to let anyone orchestrate complex software applications without writing a single line of code.

---

## 💎 The Business Pitch: Why Acquire Blockflow?

### 1. Massive Target Addressable Market (TAM)
Automation is currently locked behind technical bottlenecks. Enterprises spend billions annually on developer resources for simple APIs integrations. Blockflow bridges this gap by enabling **product managers, operations specialists, and business analysts** to build, test, and ship automation pipelines in minutes instead of weeks.

### 2. Built for AI-Native Orchestration
Blockflow is not just another basic Zapier clone. It is engineered from the ground up for the **AI era**. With built-in AI summarizers, text generators, classification classifiers, and an **NL-to-Workflow compiler**, users describe their goals in natural language (e.g., *"fetch payment receipts, compile a brief summary of invoice totals, and notify the accounting channel in Slack"*), and Blockflow synthesizes the fully functional, node-connected pipeline instantly.

### 3. Highly Resilient Enterprise Architecture
Unlike fragile startups, Blockflow features a **Hot-Swap Fault-Tolerant Database layer**. If PostgreSQL undergoes maintenance or connection timeouts, Blockflow’s backend instantly swaps transaction state routing to an active in-memory database cache. Workflows, run logs, and modifications continue to operate seamlessly, offering **zero-downtime reliability** for critical operations.

---

## 🛠️ Core Capabilities & Product Features

| Feature | Description | Business Value |
| :--- | :--- | :--- |
| **Visual Flow Canvas (React Flow v12)** | Responsive dark-mode interface (`bg-zinc-950`) with snapping grids, custom card nodes, color-coded categories, and animated edges. | **Premium User Experience** that wows clients and drives high product retention. |
| **Smart Settings drawer** | Interactive config slide-in panel featuring a **Variables Inserter** allowing nodes to inject data outputs from any previous step (`{{nodeId.property}}`). | **Low Cognitive Load**: Simplifies data passing so non-coders can build advanced multi-step flows. |
| **NL-to-Workflow Synthesis** | Natural-language input synthesizing visual nodes on-screen using staggered fade-in animations. | **Unmatched Time-to-Value**: Drives massive engagement by letting users manifest pipelines in seconds. |
| **Kahn's Sort Graph Engine** | Backend execution controller sorting graphs topologically, detecting cyclic loops, and running steps concurrently. | **Computational Precision**: Handles complex branched logic and loops flawlessly. |
| **Runs History & Replay Replay** | Replays runs step-by-step, glowing nodes green (success) or red (failed) based on execution log history. | **Visual Debugging**: Allows users to inspect and troubleshoot workflows interactively. |

---

## 🧱 The Technical Architecture

```mermaid
graph TD
    A[Vite + React 19 Frontend] -->|REST API| B[Express + TS Server]
    B -->|Kahn's Topo Sort| C[Execution Engine]
    C -->|Variable Interpolator| D[Modular Block Executors]
    D -->|Anthropic API| E[Claude LLM Client]
    D -->|HTTP Request| F[External REST APIs]
    B -->|Offline Resilient ORM| G{Database Layer}
    G -->|Postgres Active| H[(PostgreSQL Database)]
    G -->|Postgres Offline| I[(In-Memory Caching DB)]
```

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + `@xyflow/react` (React Flow v12). Zero custom CSS, optimized for modern high-performance client rendering.
- **Backend**: Node.js + Express + TypeScript + Prisma ORM.
- **Database**: PostgreSQL (Prisma), fully protected by our redundant offline caching layer.
- **AI Integrations**: Built-in prompt engineering controllers linking to the Anthropic Claude Sonnet API.

---

## 🚀 Quickstart: Run the MVP Locally

Follow these quick commands to spin up the entire monorepo stack:

### 1. Setup Environment
Rename or create `.env` under `blockflow/backend/.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blockflow?schema=public"
PORT=3000
# Optional: Fallback mock engines will handle AI operations if key is left blank
ANTHROPIC_API_KEY=""
```

### 2. Start Backend Server
```bash
cd blockflow/backend
npm install
node node_modules/ts-node/dist/bin.js src/server.ts
```
*Console output will display:*
`🚀 Blockflow backend running on http://localhost:3000`

### 3. Start Frontend UI
```bash
cd blockflow/frontend
npm install
npm run dev
```
*Console output will display:*
`VITE ready in 481 ms`
`➜ Local: http://127.0.0.1:5173/`

---

## 📈 The Growth & Scale Roadmap (Investor Deck Addition)

1. **Enterprise Workspaces**: Row-level tenant security, SSO integration, team access permissions, and shared workflow asset repositories.
2. **Premium Block Marketplace**: Allow third-party developers to publish custom action/trigger blocks (e.g. Stripe, Salesforce, HubSpot integrations), creating a new **marketplace revenue share stream**.
3. **Dedicated Edge Execution**: Run trigger/action pipelines globally closer to customer webhooks using serverless Cloudflare Workers, keeping total latency under **15ms**.

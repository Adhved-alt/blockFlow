import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { apiRouter } from "./routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Main API Router prefix
app.use("/api", apiRouter);

// Health check endpoint
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

// Global error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("🔥 Server Error:", err.stack || err.message || err);
  res.status(500).json({
    data: null,
    error: err.message || "Internal server error occurred",
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Blockflow backend running on http://localhost:${PORT}`);
});

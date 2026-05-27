import { startScheduler } from "./scheduler";
import { worker } from "./worker";

console.log("[collector] Starting Data Collection Worker...");

// Start the scheduler for cron-based triggers
startScheduler();

// Graceful shutdown
async function shutdown(signal: string) {
  console.log(`[collector] Received ${signal}, shutting down gracefully...`);

  try {
    await worker.close();
    console.log("[collector] Worker closed");
  } catch (err) {
    console.error("[collector] Error closing worker:", err);
  }

  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

console.log("[collector] Worker is running. Waiting for scheduled jobs...");

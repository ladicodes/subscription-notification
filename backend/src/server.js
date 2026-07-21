const http = require("http");
const app = require("./app");
const env = require("./config/environment");
const { connectDatabase, disconnectDatabase } = require("./config/database");

let server;

const shutdown = async (signal) => {
  console.info(`${signal} received. Shutting down gracefully.`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
};

const start = async () => {
  await connectDatabase();
  server = http.createServer(app);
  server.listen(env.PORT, () => {
    console.info(`SubPilot API listening on port ${env.PORT}`);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", async (reason) => {
  console.error("Unhandled rejection", reason);
  await shutdown("unhandledRejection");
});
process.on("uncaughtException", async (error) => {
  console.error("Uncaught exception", error);
  await shutdown("uncaughtException");
});

if (require.main === module) {
  start().catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
}

module.exports = { start };

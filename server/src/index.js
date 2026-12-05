const app = require("./app");
const env = require("./config/env");
const { ensureDatabaseReady } = require("../db/bootstrap");

async function start() {
  await ensureDatabaseReady();
  app.listen(env.port, () => {
    console.log(`API server listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const { errorHandler } = require("./middleware/errors");

const metaRoutes = require("./routes/metaRoutes");
const reportRoutes = require("./routes/reportRoutes");
const staffRoutes = require("./routes/staffRoutes");
const orgRoutes = require("./routes/orgRoutes");
const coordinatorRoutes = require("./routes/coordinatorRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { registerOrganization } = require("./controllers/orgController");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

// Minimal non-identifying request log (never logs bodies, IPs, or query strings)
app.use((req, res, next) => {
  res.on("finish", () => {
    if (env.nodeEnv !== "test") {
      console.log(`${req.method} ${req.baseUrl}${req.path} ${res.statusCode}`);
    }
  });
  next();
});

// Prevent caching sensitive responses
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/meta", metaRoutes);
app.use("/api/reports", reportRoutes);
app.post("/api/organizations/register", registerOrganization);
app.use("/api/staff", staffRoutes);
app.use("/api/org", orgRoutes);
app.use("/api/coordinator", coordinatorRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

module.exports = app;

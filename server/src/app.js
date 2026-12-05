const fs = require("fs");
const path = require("path");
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
const aiRoutes = require("./routes/aiRoutes");
const { registerOrganization } = require("./controllers/orgController");

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
      },
    },
  })
);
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
app.use("/api/ai", aiRoutes);

// Serve built React frontend when client/dist exists (for single-service deployment)
const clientDist = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(path.join(clientDist, "index.html"))) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use(errorHandler);

module.exports = app;

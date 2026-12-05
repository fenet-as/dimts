const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const env = require("../config/env");

function signSurvivorToken(reportId) {
  return jwt.sign({ sub: reportId, type: "survivor" }, env.jwtSecret, { expiresIn: "30m" });
}

function signStaffToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      type: "staff",
      role: user.role,
      organizationId: user.organization_id || null,
      email: user.email,
      name: user.full_name,
    },
    env.jwtSecret,
    { expiresIn: "8h" }
  );
}

function requireSurvivor(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Session expired" } });
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.type !== "survivor") {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Session expired" } });
    }
    req.survivorReportId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Session expired" } });
  }
}

function requireStaff(allowedRoles) {
  return (req, res, next) => {
    const cookieToken = req.cookies?.staff_token;
    const header = req.headers.authorization || "";
    const bearerToken = header.startsWith("Bearer ") ? header.slice(7) : null;
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } });
    }
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      if (payload.type !== "staff" || (allowedRoles && !allowedRoles.includes(payload.role))) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } });
      }
      req.staff = {
        id: payload.sub,
        role: payload.role,
        organizationId: payload.organizationId,
        email: payload.email,
        name: payload.name,
      };
      return next();
    } catch {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Session expired" } });
    }
  };
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many login attempts. Please wait." } },
});

module.exports = {
  signSurvivorToken,
  signStaffToken,
  requireSurvivor,
  requireStaff,
  loginLimiter,
};

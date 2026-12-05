const bcrypt = require("bcrypt");
const pool = require("../config/db");
const { signStaffToken } = require("../middleware/auth");

async function staffLogin(req, res, next) {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!cleanEmail || !password) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Invalid email or password" } });
  }

  try {
    const userRes = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.organization_id, u.is_active,
              o.verification_status AS org_verification_status
       FROM staff_users u
       LEFT JOIN organizations o ON o.id = u.organization_id
       WHERE LOWER(u.email) = $1`,
      [cleanEmail]
    );

    if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
      await bcrypt.compare(String(password), "$2b$10$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ01234");
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Invalid email or password" } });
    }

    const user = userRes.rows[0];
    const ok = await bcrypt.compare(String(password), user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Invalid email or password" } });
    }

    if (user.role === "org_staff" && user.org_verification_status !== "verified") {
      return res.status(403).json({
        error: {
          code: "ORG_PENDING",
          message: "Your organization is awaiting administrator verification.",
        },
      });
    }

    const token = signStaffToken(user);
    const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
    res.cookie("staff_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      maxAge: 8 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      role: user.role,
      name: user.full_name,
      organizationId: user.organization_id,
      email: user.email,
    });
  } catch (err) {
    return next(err);
  }
}

function staffLogout(req, res) {
  res.clearCookie("staff_token");
  res.status(200).json({ ok: true });
}

function getMe(req, res) {
  res.status(200).json(req.staff);
}

module.exports = { staffLogin, staffLogout, getMe };

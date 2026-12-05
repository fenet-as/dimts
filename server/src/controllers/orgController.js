const bcrypt = require("bcrypt");
const pool = require("../config/db");
const { getConsentedReferralDetail } = require("../services/consent");
const { writeAuditLog } = require("../services/audit");

async function registerOrganization(req, res, next) {
  const {
    name,
    description = "",
    contactPhone,
    contactEmail,
    password,
    addressHint = "",
    hours = "Mon–Fri, 09:00–17:00",
    services = [],
    areaIds = [],
  } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Organization name is required." } });
  }
  if (!contactEmail || !String(contactEmail).trim()) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Staff contact email is required." } });
  }
  if (!password || String(password).length < 4) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Staff password (at least 4 characters) is required." } });
  }
  if (!Array.isArray(services) || services.length === 0) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Please select at least one service." } });
  }
  if (!Array.isArray(areaIds) || areaIds.length === 0) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Please select at least one area served." } });
  }

  const cleanEmail = String(contactEmail).trim().toLowerCase();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const existingStaff = await client.query(
      `SELECT id FROM staff_users WHERE LOWER(email) = $1`,
      [cleanEmail]
    );
    if (existingStaff.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        error: { code: "EMAIL_EXISTS", message: "A staff account with this email already exists." },
      });
    }

    const orgRes = await client.query(
      `INSERT INTO organizations (
         name, name_am, description, description_am,
         contact_phone, contact_email, address_hint, hours,
         verification_status, is_available
       )
       VALUES ($1, $1, $2, $2, $3, $4, $5, $6, 'pending', TRUE)
       RETURNING id`,
      [String(name).trim(), description, contactPhone || null, cleanEmail, addressHint, hours]
    );

    const orgId = orgRes.rows[0].id;
    for (const svc of [...new Set(services)]) {
      await client.query(
        `INSERT INTO organization_services (organization_id, service_type) VALUES ($1, $2)`,
        [orgId, svc]
      );
    }
    for (const aid of [...new Set(areaIds)]) {
      await client.query(
        `INSERT INTO organization_areas (organization_id, area_id) VALUES ($1, $2)`,
        [orgId, aid]
      );
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    await client.query(
      `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
       VALUES ($1, $2, $3, 'org_staff', $4)`,
      [`${String(name).trim()} Staff`, cleanEmail, passwordHash, orgId]
    );

    await client.query("COMMIT");
    return res.status(201).json({ status: "pending", id: orgId });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function listOrgReferrals(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.service_type AS service,
         r.status,
         r.created_at AS "createdAt",
         r.updated_at AS "updatedAt",
         CASE WHEN c.share_area THEN a.id END AS area_id,
         CASE WHEN c.share_area THEN a.name END AS area_name,
         CASE WHEN c.share_area THEN a.name_am END AS area_name_am
       FROM referrals r
       JOIN consents c ON c.referral_id = r.id AND c.withdrawn_at IS NULL
       JOIN reports rep ON rep.id = r.report_id
       LEFT JOIN areas a ON a.id = rep.area_id
       WHERE r.organization_id = $1
       ORDER BY r.created_at DESC`,
      [req.staff.organizationId]
    );

    const rows = result.rows.map((row) => ({
      id: row.id,
      service: row.service,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      area: row.area_id ? { id: row.area_id, name: row.area_name, name_am: row.area_name_am } : null,
    }));

    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

async function getOrgReferralDetail(req, res, next) {
  try {
    const detail = await getConsentedReferralDetail(pool, req.staff.organizationId, req.params.id);
    if (!detail) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    await writeAuditLog(pool, {
      actorId: req.staff.id,
      actorRole: req.staff.role,
      actorLabel: req.staff.email,
      action: "REFERRAL_DETAIL_READ",
      targetType: "referral",
      targetId: detail.id,
    });

    return res.status(200).json(detail);
  } catch (err) {
    return next(err);
  }
}

async function actOnOrgReferral(req, res, next) {
  const { action, note = "" } = req.body || {};
  const map = { accept: "accepted", reject: "rejected", clarify: "clarification_requested" };
  const nextStatus = map[action];
  if (!nextStatus) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid action" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const check = await client.query(
      `SELECT r.status
       FROM referrals r
       JOIN consents c ON c.referral_id = r.id AND c.withdrawn_at IS NULL
       WHERE r.id = $1 AND r.organization_id = $2`,
      [req.params.id, req.staff.organizationId]
    );

    if (check.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    const prevStatus = check.rows[0].status;
    await client.query(`UPDATE referrals SET status = $2, updated_at = NOW() WHERE id = $1`, [
      req.params.id,
      nextStatus,
    ]);
    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, actor_id, from_status, to_status, note)
       VALUES ($1, 'org_staff', $2, $3, $4, $5)`,
      [req.params.id, req.staff.id, prevStatus, nextStatus, note || null]
    );

    await client.query("COMMIT");
    return res.status(200).json({ status: nextStatus });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function updateOrgReferralStatus(req, res, next) {
  const { status, note = "" } = req.body || {};
  if (!["in_progress", "resolved"].includes(status)) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid status" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const check = await client.query(
      `SELECT r.status
       FROM referrals r
       JOIN consents c ON c.referral_id = r.id AND c.withdrawn_at IS NULL
       WHERE r.id = $1 AND r.organization_id = $2`,
      [req.params.id, req.staff.organizationId]
    );

    if (check.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    const prevStatus = check.rows[0].status;
    await client.query(`UPDATE referrals SET status = $2, updated_at = NOW() WHERE id = $1`, [
      req.params.id,
      status,
    ]);
    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, actor_id, from_status, to_status, note)
       VALUES ($1, 'org_staff', $2, $3, $4, $5)`,
      [req.params.id, req.staff.id, prevStatus, status, note || null]
    );

    await client.query("COMMIT");
    return res.status(200).json({ status });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function getOrgProfile(req, res, next) {
  try {
    const orgRes = await pool.query(
      `SELECT id, name, name_am, description, description_am, contact_phone, contact_email, address_hint, hours
       FROM organizations
       WHERE id = $1`,
      [req.staff.organizationId]
    );
    if (orgRes.rows.length === 0) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Organization not found" } });
    }

    const svcRes = await pool.query(
      `SELECT service_type FROM organization_services WHERE organization_id = $1`,
      [req.staff.organizationId]
    );
    const areaRes = await pool.query(
      `SELECT area_id FROM organization_areas WHERE organization_id = $1`,
      [req.staff.organizationId]
    );

    return res.status(200).json({
      ...orgRes.rows[0],
      services: svcRes.rows.map((r) => r.service_type),
      areaIds: areaRes.rows.map((r) => r.area_id),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateOrgProfile(req, res, next) {
  const { name, contact_phone, hours, services, areaIds } = req.body || {};
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE organizations
       SET name = COALESCE($2, name),
           contact_phone = COALESCE($3, contact_phone),
           hours = COALESCE($4, hours),
           updated_at = NOW()
       WHERE id = $1`,
      [req.staff.organizationId, name, contact_phone, hours]
    );

    if (Array.isArray(services)) {
      await client.query(`DELETE FROM organization_services WHERE organization_id = $1`, [
        req.staff.organizationId,
      ]);
      for (const svc of [...new Set(services)]) {
        await client.query(
          `INSERT INTO organization_services (organization_id, service_type) VALUES ($1, $2)`,
          [req.staff.organizationId, svc]
        );
      }
    }

    if (Array.isArray(areaIds)) {
      await client.query(`DELETE FROM organization_areas WHERE organization_id = $1`, [
        req.staff.organizationId,
      ]);
      for (const aid of [...new Set(areaIds)]) {
        await client.query(
          `INSERT INTO organization_areas (organization_id, area_id) VALUES ($1, $2)`,
          [req.staff.organizationId, aid]
        );
      }
    }

    await client.query("COMMIT");
    return getOrgProfile(req, res, next);
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  registerOrganization,
  listOrgReferrals,
  getOrgReferralDetail,
  actOnOrgReferral,
  updateOrgReferralStatus,
  getOrgProfile,
  updateOrgProfile,
};

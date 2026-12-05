const pool = require("../config/db");
const { writeAuditLog } = require("../services/audit");

async function getQueue(req, res, next) {
  try {
    await writeAuditLog(pool, {
      actorId: req.staff.id,
      actorRole: req.staff.role,
      actorLabel: req.staff.email,
      action: "QUEUE_LIST_READ",
      targetType: "coordinator_queue",
      targetId: "all",
    });

    // Strictly omit description and contact info (COO / P06)
    const result = await pool.query(
      `SELECT
         cq.id,
         cq.reason,
         cq.state,
         cq.created_at AS "createdAt",
         a.id AS area_id,
         a.name AS area_name,
         a.name_am AS area_name_am,
         ARRAY(
           SELECT rsn.service_type
           FROM report_support_needs rsn
           WHERE rsn.report_id = cq.report_id
         ) AS services
       FROM coordinator_queue cq
       JOIN reports rep ON rep.id = cq.report_id
       LEFT JOIN areas a ON a.id = rep.area_id
       WHERE cq.state IN ('open', 'assigned')
       ORDER BY cq.created_at DESC`
    );

    const rows = result.rows.map((row) => ({
      id: row.id,
      reason: row.reason,
      state: row.state,
      createdAt: row.createdAt,
      area: row.area_id ? { id: row.area_id, name: row.area_name, name_am: row.area_name_am } : null,
      services: row.services || [],
    }));

    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

async function getCandidates(req, res, next) {
  const serviceFilter = req.query.service || "";
  try {
    await writeAuditLog(pool, {
      actorId: req.staff.id,
      actorRole: req.staff.role,
      actorLabel: req.staff.email,
      action: "QUEUE_ITEM_VIEWED",
      targetType: "coordinator_queue",
      targetId: req.params.id,
    });

    const orgsRes = await pool.query(
      `SELECT
         o.id,
         o.name,
         o.name_am,
         o.description,
         o.contact_phone,
         ARRAY(SELECT os.service_type FROM organization_services os WHERE os.organization_id = o.id) AS services,
         ARRAY(
           SELECT a.name
           FROM organization_areas oa
           JOIN areas a ON a.id = oa.area_id
           WHERE oa.organization_id = o.id
         ) AS "areaNames"
       FROM organizations o
       WHERE o.verification_status = 'verified'
         AND o.is_available = TRUE
         AND (
           $1 = ''
           OR EXISTS (
             SELECT 1 FROM organization_services os2
             WHERE os2.organization_id = o.id AND os2.service_type = $1
           )
         )
       ORDER BY o.name`,
      [serviceFilter]
    );

    return res.status(200).json(orgsRes.rows);
  } catch (err) {
    return next(err);
  }
}

async function proposeReferral(req, res, next) {
  const { organizationId, service } = req.body || {};
  if (!organizationId || !service) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Organization and service required" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const qRes = await client.query(`SELECT report_id FROM coordinator_queue WHERE id = $1`, [
      req.params.id,
    ]);
    if (qRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Queue item not found" } });
    }

    const reportId = qRes.rows[0].report_id;
    const refRes = await client.query(
      `INSERT INTO referrals (report_id, organization_id, service_type, status, created_by_coordinator)
       VALUES ($1, $2, $3, 'pending_consent', $4)
       ON CONFLICT (report_id, organization_id, service_type) DO UPDATE SET updated_at = NOW()
       RETURNING id, status`,
      [reportId, organizationId, service, req.staff.id]
    );

    const referral = refRes.rows[0];
    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, actor_id, from_status, to_status, note)
       VALUES ($1, 'coordinator', $2, NULL, 'pending_consent', 'Proposed by coordinator; waiting for survivor consent')`,
      [referral.id, req.staff.id]
    );

    await client.query(
      `UPDATE coordinator_queue SET assigned_to = $2, state = 'assigned' WHERE id = $1`,
      [req.params.id, req.staff.id]
    );

    await writeAuditLog(client, {
      actorId: req.staff.id,
      actorRole: req.staff.role,
      actorLabel: req.staff.email,
      action: "REFERRAL_PROPOSED",
      targetType: "referral",
      targetId: referral.id,
    });

    await client.query("COMMIT");
    return res.status(201).json(referral);
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function getFollowups(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         o.name AS "organizationName",
         r.service_type AS service,
         r.status,
         r.created_at AS "createdAt"
       FROM referrals r
       JOIN organizations o ON o.id = r.organization_id
       WHERE r.created_by_coordinator IS NOT NULL
       ORDER BY r.created_at DESC`
    );
    return res.status(200).json(result.rows);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getQueue, getCandidates, proposeReferral, getFollowups };

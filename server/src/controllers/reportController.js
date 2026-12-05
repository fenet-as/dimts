const bcrypt = require("bcrypt");
const { randomInt } = require("crypto");
const pool = require("../config/db");
const env = require("../config/env");
const { signSurvivorToken } = require("../middleware/auth");
const { findMatches } = require("../services/matching");

const CASE_CODE_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const VALID_SERVICES = new Set(["medical", "legal", "psychological", "shelter", "protection", "unsure"]);

function generateCaseCode() {
  const pick = () => CASE_CODE_CHARS[randomInt(0, CASE_CODE_CHARS.length)];
  const block = (n) => Array.from({ length: n }, pick).join("");
  return `${block(4)}-${block(4)}-${block(2)}`;
}

async function createReport(req, res, next) {
  const {
    categoryId = null,
    description = "",
    images = [],
    areaId,
    services,
    language = "am",
    pin,
  } = req.body || {};

  if (!areaId || !Array.isArray(services) || services.length === 0) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Area and services are required" } });
  }

  if (!["am", "en"].includes(language) || services.some((s) => !VALID_SERVICES.has(s))) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid language or services" } });
  }

  if (typeof pin !== "string" || !/^\d{6}$/.test(pin)) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "PIN must be 6 digits" } });
  }

  if (description && (typeof description !== "string" || description.length > 2000)) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Description too long" } });
  }

  if (!Array.isArray(images) || images.length > 4) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Up to 4 images allowed" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const caseCode = generateCaseCode();
    const pinHash = await bcrypt.hash(pin, 10);
    const uniqueServices = [...new Set(services)];
    const { matches, needsCoordinator } = await findMatches(client, areaId, uniqueServices);
    const reportStatus = needsCoordinator ? "in_coordinator_queue" : "open";

    const repRes = await client.query(
      `INSERT INTO reports (case_code, pin_hash, category_id, area_id, description, language, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, case_code`,
      [caseCode, pinHash, categoryId || null, areaId, description || null, language, reportStatus]
    );

    const reportId = repRes.rows[0].id;

    for (const svc of uniqueServices) {
      await client.query(
        `INSERT INTO report_support_needs (report_id, service_type) VALUES ($1, $2)`,
        [reportId, svc]
      );
    }

    for (const img of images) {
      if (img && typeof img.dataUrl === "string" && img.dataUrl.startsWith("data:image/")) {
        await client.query(
          `INSERT INTO report_images (report_id, file_name, data_url) VALUES ($1, $2, $3)`,
          [reportId, String(img.name || "image").slice(0, 255), img.dataUrl]
        );
      }
    }

    if (needsCoordinator) {
      const areaRes = await client.query(`SELECT name FROM areas WHERE id = $1`, [areaId]);
      const areaName = areaRes.rows[0]?.name || "selected area";
      const reason = uniqueServices.includes("unsure")
        ? "Survivor selected I am not sure"
        : `No automatic match for one or more services in ${areaName}`;
      await client.query(
        `INSERT INTO coordinator_queue (report_id, reason, state)
         VALUES ($1, $2, 'open')
         ON CONFLICT (report_id) DO NOTHING`,
        [reportId, reason]
      );
    }

    await client.query("COMMIT");

    const token = signSurvivorToken(reportId);
    return res.status(201).json({
      caseCode: repRes.rows[0].case_code,
      token,
      needsCoordinator,
      matches,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function survivorLogin(req, res, next) {
  const { caseCode, pin } = req.body || {};
  const normalized = String(caseCode || "").trim().toUpperCase();
  const pinStr = String(pin || "").trim();

  if (!normalized || !pinStr) {
    return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid case code or PIN" } });
  }

  try {
    const repRes = await pool.query(
      `SELECT id, pin_hash, failed_pin_attempts, locked_until
       FROM reports
       WHERE UPPER(case_code) = $1`,
      [normalized]
    );

    if (repRes.rows.length === 0) {
      // Constant-time-ish dummy compare to reduce enumeration timing differences
      await bcrypt.compare(pinStr, "$2b$10$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ01234");
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid case code or PIN" } });
    }

    const rep = repRes.rows[0];
    if (rep.locked_until && new Date(rep.locked_until) > new Date()) {
      return res.status(429).json({ error: { code: "LOCKED", message: "Too many tries" } });
    }

    const ok = await bcrypt.compare(pinStr, rep.pin_hash);
    if (!ok) {
      const nextAttempts = (rep.failed_pin_attempts || 0) + 1;
      const locked = nextAttempts >= 5;
      await pool.query(
        `UPDATE reports
         SET failed_pin_attempts = $1,
             locked_until = CASE WHEN $2 THEN NOW() + INTERVAL '15 minutes' ELSE NULL END
         WHERE id = $3`,
        [nextAttempts, locked, rep.id]
      );
      if (locked) {
        return res.status(429).json({ error: { code: "LOCKED", message: "Too many tries" } });
      }
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid case code or PIN" } });
    }

    await pool.query(
      `UPDATE reports SET failed_pin_attempts = 0, locked_until = NULL WHERE id = $1`,
      [rep.id]
    );

    const token = signSurvivorToken(rep.id);
    return res.status(200).json({ token });
  } catch (err) {
    return next(err);
  }
}

async function getMyReport(req, res, next) {
  try {
    const repRes = await pool.query(
      `SELECT r.id, r.case_code AS "caseCode", r.status, r.description, r.category_id,
              r.created_at AS "createdAt", r.updated_at AS "updatedAt",
              ic.code AS "categoryCode", ic.label_en AS "categoryEn", ic.label_am AS "categoryAm",
              a.name AS "areaName", a.name_am AS "areaNameAm",
              (SELECT COUNT(*)::int FROM report_images ri WHERE ri.report_id = r.id) AS "imageCount",
              EXISTS(SELECT 1 FROM coordinator_queue cq WHERE cq.report_id = r.id AND cq.state = 'open') AS "inCoordinatorQueue"
       FROM reports r
       LEFT JOIN areas a ON a.id = r.area_id
       LEFT JOIN incident_categories ic ON ic.id = r.category_id
       WHERE r.id = $1`,
      [req.survivorReportId]
    );

    if (repRes.rows.length === 0) {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Session expired" } });
    }

    const rep = repRes.rows[0];
    const svcRes = await pool.query(
      `SELECT service_type FROM report_support_needs WHERE report_id = $1`,
      [rep.id]
    );
    const imgRes = await pool.query(
      `SELECT id, file_name AS name, data_url AS "dataUrl"
       FROM report_images
       WHERE report_id = $1
       ORDER BY created_at ASC`,
      [rep.id]
    );

    const refRes = await pool.query(
      `SELECT
         ref.id,
         ref.organization_id AS "organizationId",
         o.name AS "organizationName",
         o.name_am AS "organizationNameAm",
         o.contact_phone AS "organizationPhone",
         o.hours AS "organizationHours",
         o.address_hint AS "organizationAddress",
         ref.service_type AS service,
         ref.status,
         ref.updated_at AS "updatedAt",
         (ref.created_by_coordinator IS NOT NULL) AS "createdByCoordinator",
         (c.id IS NOT NULL AND c.withdrawn_at IS NULL) AS "hasActiveConsent",
         (c.id IS NOT NULL AND c.withdrawn_at IS NULL AND c.share_contact AND c.contact_value_enc IS NOT NULL) AS "hasSharedContact",
         CASE WHEN c.share_contact THEN c.contact_method END AS "sharedContactMethod"
       FROM referrals ref
       JOIN organizations o ON o.id = ref.organization_id
       LEFT JOIN consents c ON c.referral_id = ref.id
       WHERE ref.report_id = $1
       ORDER BY ref.created_at DESC`,
      [rep.id]
    );

    const referralIds = refRes.rows.map((r) => r.id);
    const eventsByReferral = {};
    if (referralIds.length > 0) {
      const evRes = await pool.query(
        `SELECT referral_id AS "referralId", actor_type AS "actorType",
                from_status AS "fromStatus", to_status AS "toStatus",
                note, created_at AS "createdAt"
         FROM referral_events
         WHERE referral_id = ANY($1)
         ORDER BY created_at ASC`,
        [referralIds]
      );
      for (const ev of evRes.rows) {
        if (!eventsByReferral[ev.referralId]) eventsByReferral[ev.referralId] = [];
        eventsByReferral[ev.referralId].push({
          actorType: ev.actorType,
          fromStatus: ev.fromStatus,
          toStatus: ev.toStatus,
          note: ev.note,
          createdAt: ev.createdAt,
        });
      }
    }

    const referrals = refRes.rows.map((ref) => ({
      ...ref,
      events: eventsByReferral[ref.id] || [],
    }));

    return res.status(200).json({
      id: rep.id,
      caseCode: rep.caseCode,
      status: rep.status,
      createdAt: rep.createdAt,
      updatedAt: rep.updatedAt,
      areaName: rep.areaName,
      areaNameAm: rep.areaNameAm,
      category: rep.category_id
        ? {
            id: rep.category_id,
            code: rep.categoryCode,
            labelEn: rep.categoryEn,
            labelAm: rep.categoryAm,
          }
        : null,
      description: rep.description || "",
      images: imgRes.rows,
      services: svcRes.rows.map((r) => r.service_type),
      hasDescription: Boolean(rep.description),
      imageCount: rep.imageCount,
      hasCategory: Boolean(rep.category_id),
      inCoordinatorQueue: rep.inCoordinatorQueue,
      referrals,
    });
  } catch (err) {
    return next(err);
  }
}

async function requestCoordinatorHelp(req, res, next) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`UPDATE reports SET status = 'in_coordinator_queue', updated_at = NOW() WHERE id = $1`, [
      req.survivorReportId,
    ]);
    await client.query(
      `INSERT INTO coordinator_queue (report_id, reason, state)
       VALUES ($1, 'Survivor requested coordinator assistance', 'open')
       ON CONFLICT (report_id) DO NOTHING`,
      [req.survivorReportId]
    );
    await client.query("COMMIT");
    return res.status(200).json({ queued: true });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function createReferrals(req, res, next) {
  const selections = Array.isArray(req.body?.selections) ? req.body.selections : [];
  if (selections.length === 0) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Selections required" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let createdCount = 0;

    for (const sel of selections) {
      const c = sel.consent || {};
      const refRes = await client.query(
        `INSERT INTO referrals (report_id, organization_id, service_type, status)
         VALUES ($1, $2, $3, 'sent')
         ON CONFLICT (report_id, organization_id, service_type) DO NOTHING
         RETURNING id`,
        [req.survivorReportId, sel.organizationId, sel.service]
      );

      if (refRes.rows.length === 0) continue;
      const referralId = refRes.rows[0].id;
      createdCount += 1;

      const hasContact = Boolean(c.contact && c.contactValue && String(c.contactValue).trim());
      await client.query(
        `INSERT INTO consents (
           referral_id, share_category, share_description, share_images, share_area,
           share_contact, contact_method, contact_value_enc
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7,
           CASE WHEN $6 AND $8 <> '' THEN pgp_sym_encrypt($8, $9) ELSE NULL END
         )`,
        [
          referralId,
          Boolean(c.category),
          Boolean(c.description),
          Boolean(c.images),
          c.area !== false,
          hasContact,
          hasContact ? c.contactMethod || "phone" : null,
          hasContact ? String(c.contactValue).trim() : "",
          env.fieldEncryptionKey,
        ]
      );

      await client.query(
        `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
         VALUES ($1, 'survivor', 'pending_consent', 'sent', 'Consent granted by survivor')`,
        [referralId]
      );
    }

    if (createdCount > 0) {
      await client.query(
        `UPDATE reports SET status = 'matched', updated_at = NOW() WHERE id = $1 AND status = 'open'`,
        [req.survivorReportId]
      );
    }

    await client.query("COMMIT");
    return res.status(201).json({ createdCount });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function grantProposalConsent(req, res, next) {
  const referralId = req.params.id;
  const c = req.body || {};

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const refRes = await client.query(
      `UPDATE referrals
       SET status = 'sent', updated_at = NOW()
       WHERE id = $1 AND report_id = $2
       RETURNING id`,
      [referralId, req.survivorReportId]
    );

    if (refRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    const hasContact = Boolean(c.contact && c.contactValue && String(c.contactValue).trim());
    await client.query(
      `INSERT INTO consents (
         referral_id, share_category, share_description, share_images, share_area,
         share_contact, contact_method, contact_value_enc
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7,
         CASE WHEN $6 AND $8 <> '' THEN pgp_sym_encrypt($8, $9) ELSE NULL END
       )
       ON CONFLICT (referral_id) DO UPDATE SET
         share_category = EXCLUDED.share_category,
         share_description = EXCLUDED.share_description,
         share_images = EXCLUDED.share_images,
         share_area = EXCLUDED.share_area,
         share_contact = EXCLUDED.share_contact,
         contact_method = EXCLUDED.contact_method,
         contact_value_enc = EXCLUDED.contact_value_enc,
         withdrawn_at = NULL,
         granted_at = NOW()`,
      [
        referralId,
        Boolean(c.category),
        Boolean(c.description),
        Boolean(c.images),
        c.area !== false,
        hasContact,
        hasContact ? c.contactMethod || "phone" : null,
        hasContact ? String(c.contactValue).trim() : "",
        env.fieldEncryptionKey,
      ]
    );

    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
       VALUES ($1, 'survivor', 'pending_consent', 'sent', 'Survivor consented to coordinator proposal')`,
      [referralId]
    );

    await client.query("COMMIT");
    return res.status(200).json({ status: "sent" });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function shareReferralContact(req, res, next) {
  const referralId = req.params.id;
  const { contactMethod = "phone", contactValue = "" } = req.body || {};
  const cleanValue = String(contactValue).trim();
  if (!cleanValue) {
    return res.status(400).json({ error: { code: "BAD_REQUEST", message: "Contact value required" } });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const check = await client.query(
      `SELECT r.status
       FROM referrals r
       JOIN consents c ON c.referral_id = r.id AND c.withdrawn_at IS NULL
       WHERE r.id = $1 AND r.report_id = $2`,
      [referralId, req.survivorReportId]
    );

    if (check.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    await client.query(
      `UPDATE consents
       SET share_contact = TRUE,
           contact_method = $2,
           contact_value_enc = pgp_sym_encrypt($3, $4)
       WHERE referral_id = $1`,
      [referralId, contactMethod, cleanValue, env.fieldEncryptionKey]
    );

    await client.query(
      `UPDATE referrals SET updated_at = NOW() WHERE id = $1`,
      [referralId]
    );

    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
       VALUES ($1, 'survivor', $2, $2, 'Survivor shared contact method after organization received case')`,
      [referralId, check.rows[0].status]
    );

    await client.query("COMMIT");
    return res.status(200).json({ shared: true });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function withdrawConsent(req, res, next) {
  const referralId = req.params.id;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const prevRes = await client.query(
      `SELECT status FROM referrals WHERE id = $1 AND report_id = $2`,
      [referralId, req.survivorReportId]
    );
    if (prevRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Referral not found" } });
    }

    const prevStatus = prevRes.rows[0].status;
    await client.query(
      `UPDATE consents SET withdrawn_at = NOW() WHERE referral_id = $1`,
      [referralId]
    );
    await client.query(
      `UPDATE referrals SET status = 'withdrawn', updated_at = NOW() WHERE id = $1`,
      [referralId]
    );
    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
       VALUES ($1, 'survivor', $2, 'withdrawn', 'Consent withdrawn by survivor')`,
      [referralId, prevStatus]
    );

    await client.query("COMMIT");
    return res.status(200).json({ status: "withdrawn" });
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function deleteMyReport(req, res, next) {
  try {
    await pool.query(`DELETE FROM reports WHERE id = $1`, [req.survivorReportId]);
    return res.status(200).json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReport,
  survivorLogin,
  getMyReport,
  requestCoordinatorHelp,
  createReferrals,
  grantProposalConsent,
  shareReferralContact,
  withdrawConsent,
  deleteMyReport,
};

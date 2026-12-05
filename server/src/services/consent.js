const env = require("../config/env");

// Consent-enforced read layer: organizations never query reports directly
async function getConsentedReferralDetail(dbClient, organizationId, referralId) {
  const detailRes = await dbClient.query(
    `SELECT
       r.id,
       r.service_type AS service,
       r.status,
       r.created_at AS "createdAt",
       r.updated_at AS "updatedAt",
       c.share_images,
       r.report_id,
       CASE WHEN c.share_category THEN ic.label_en END AS category_label_en,
       CASE WHEN c.share_category THEN ic.label_am END AS category_label_am,
       CASE WHEN c.share_description THEN rep.description END AS description,
       CASE WHEN c.share_area THEN a.name END AS area_name,
       CASE WHEN c.share_area THEN a.name_am END AS area_name_am,
       CASE WHEN c.share_contact THEN c.contact_method END AS "contactMethod",
       CASE WHEN c.share_contact AND c.contact_value_enc IS NOT NULL
            THEN pgp_sym_decrypt(c.contact_value_enc, $3)
       END AS "contactValue"
     FROM referrals r
     JOIN consents c ON c.referral_id = r.id AND c.withdrawn_at IS NULL
     JOIN reports rep ON rep.id = r.report_id
     LEFT JOIN incident_categories ic ON ic.id = rep.category_id
     LEFT JOIN areas a ON a.id = rep.area_id
     WHERE r.organization_id = $1 AND r.id = $2`,
    [organizationId, referralId, env.fieldEncryptionKey]
  );

  if (detailRes.rows.length === 0) {
    return null;
  }

  const row = detailRes.rows[0];

  let images = null;
  if (row.share_images) {
    const imgRes = await dbClient.query(
      `SELECT id, file_name AS name, data_url AS "dataUrl"
       FROM report_images
       WHERE report_id = $1
       ORDER BY created_at ASC`,
      [row.report_id]
    );
    images = imgRes.rows;
  }

  const eventsRes = await dbClient.query(
    `SELECT id, actor_type AS "actorType", from_status AS "fromStatus",
            to_status AS "toStatus", note, created_at AS "createdAt"
     FROM referral_events
     WHERE referral_id = $1
     ORDER BY created_at ASC`,
    [referralId]
  );

  return {
    id: row.id,
    service: row.service,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    category: row.category_label_en
      ? { label_en: row.category_label_en, label_am: row.category_label_am }
      : null,
    description: row.description || null,
    images,
    area: row.area_name ? { name: row.area_name, name_am: row.area_name_am } : null,
    contactMethod: row.contactMethod || null,
    contactValue: row.contactValue || null,
    events: eventsRes.rows,
  };
}

module.exports = { getConsentedReferralDetail };

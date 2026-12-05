// Pure matching service (no HTTP dependency; reusable by web or USSD)

async function findMatches(dbClient, areaId, services) {
  const matches = [];
  let hasMissingService = false;

  for (const service of services) {
    if (service === "unsure") {
      hasMissingService = true;
      continue;
    }

    const result = await dbClient.query(
      `SELECT
         o.id,
         o.name,
         o.name_am,
         o.description,
         o.description_am,
         o.contact_phone,
         o.address_hint,
         o.hours
       FROM organizations o
       JOIN organization_services os ON os.organization_id = o.id
       JOIN organization_areas oa ON oa.organization_id = o.id
       WHERE o.verification_status = 'verified'
         AND o.is_available = TRUE
         AND os.service_type = $1
         AND (
           oa.area_id = $2
           OR oa.area_id = (SELECT parent_id FROM areas WHERE id = $2)
         )
       GROUP BY o.id
       ORDER BY o.name`,
      [service, areaId]
    );

    if (result.rows.length === 0) {
      hasMissingService = true;
    }

    matches.push({
      service,
      organizations: result.rows,
    });
  }

  return {
    matches,
    needsCoordinator: hasMissingService || services.includes("unsure"),
  };
}

module.exports = { findMatches };

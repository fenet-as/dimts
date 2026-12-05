const pool = require("../config/db");

async function findMatchingOrganizations(serviceTypes, areaId, db=pool) {
    const query = `
        SELECT DISTINCT
            o.id,
            o.name,
            os.service_type
        FROM organizations o
        JOIN organization_services os
            ON o.id = os.organization_id
        JOIN organization_areas oa
            ON o.id = oa.organization_id
        WHERE o.verification_status = 'verified'
          AND o.is_available = TRUE
          AND oa.area_id = $2
          AND os.service_type = ANY($1::varchar[])
        ORDER BY o.name;
    `;

    const result = await db.query(query, [serviceTypes, areaId]);

    return result.rows;
}

module.exports = { findMatchingOrganizations };
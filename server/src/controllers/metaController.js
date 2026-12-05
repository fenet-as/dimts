const pool = require("../config/db");

const SERVICES = [
  { id: "medical", icon: "stethoscope" },
  { id: "legal", icon: "scale" },
  { id: "psychological", icon: "heart-handshake" },
  { id: "shelter", icon: "house" },
  { id: "protection", icon: "shield" },
];

async function getMeta(req, res, next) {
  try {
    const categories = await pool.query(
      `SELECT id, code, label_en, label_am
       FROM incident_categories
       WHERE is_active = TRUE
       ORDER BY code = 'prefer_not_to_say', code = 'other', label_en`
    );

    const areas = await pool.query(
      `SELECT id, name, name_am, parent_id
       FROM areas
       ORDER BY parent_id NULLS FIRST, name`
    );

    res.status(200).json({
      services: SERVICES,
      areas: areas.rows,
      categories: categories.rows,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMeta };

const pool = require("../config/db");

const getMeta = async (req, res) => {
    try {
        const categories = await pool.query(
            "SELECT id, name FROM incident_categories ORDER BY name"
        );

        const areas = await pool.query(
            "SELECT id, name, parent_id FROM areas ORDER BY name"
        );

        const services = [
            "medical",
            "legal",
            "psychological",
            "shelter",
            "protection",
            "unsure"
        ];

        res.status(200).json({
            success: true,
            data: {
                categories: categories.rows,
                areas: areas.rows,
                services
            }
        });

    } catch (error) {
        console.error("Metadata error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve metadata"
        });
    }
};

module.exports = { getMeta };
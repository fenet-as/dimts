const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { randomBytes, randomInt } = require("crypto");

const submitReport = async (req, res) => {
    const {
        category_id,
        area_id,
        description,
        language,
        support_needs
    } = req.body;

    if (!category_id || !area_id || !Array.isArray(support_needs)) {
        return res.status(400).json({
            success: false,
            message: "Required information is missing"
        });
    }

    if (
        !["am", "en"].includes(language || "am") ||
        support_needs.length === 0 ||
        support_needs.some(service =>
            !["medical", "legal", "psychological", "shelter", "protection", "unsure"].includes(service)
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid language or support needs"
        });
    }

    if (description && (
        typeof description !== "string" ||
        description.length > 2000
    )) {
        return res.status(400).json({
            success: false,
            message: "Invalid description"
        });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const caseCode = `ENAT-${randomBytes(5).toString("hex").toUpperCase()}`;
        const pin = String(randomInt(0, 1000000)).padStart(6, "0");
        const pinHash = await bcrypt.hash(pin, 12);

        const reportResult = await client.query(
            `INSERT INTO reports
            (case_code, pin_hash, category_id, area_id, description, language)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, case_code, created_at`,
            [
                caseCode,
                pinHash,
                category_id,
                area_id,
                description || null,
                language || "am"
            ]
        );

        const report = reportResult.rows[0];

        for (const service of [...new Set(support_needs)]) {
            await client.query(
                `INSERT INTO report_support_needs (report_id, service)
                 VALUES ($1, $2)`,
                [report.id, service]
            );
        }

        await client.query("COMMIT");

        return res.status(201).json({
            success: true,
            message: "Report submitted successfully",
            data: {
                case_code: report.case_code,
                pin,
                created_at: report.created_at
            }
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Report submission error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to submit report"
        });

    } finally {
        client.release();
    }
};

module.exports = { submitReport };
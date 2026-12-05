
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { randomBytes, randomInt } = require("crypto");

const {
    findMatchingOrganizations
} = require("../services/organizationMatching");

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

    const allowedServices = [
        "medical",
        "legal",
        "psychological",
        "shelter",
        "protection",
        "unsure"
    ];

    if (
        !["am", "en"].includes(language || "am") ||
        support_needs.length === 0 ||
        support_needs.some(service => !allowedServices.includes(service))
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

    let client;

    try {
        client = await pool.connect();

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

        const uniqueNeeds = [...new Set(support_needs)];

        for (const service of uniqueNeeds) {
            await client.query(
                `INSERT INTO report_support_needs
                (report_id, service_type)
                VALUES ($1, $2)`,
                [report.id, service]
            );
        }

        let matchedOrganizations = [];
        let queueReason = null;

        if (uniqueNeeds.includes("unsure")) {
            queueReason = "survivor_unsure";
        } else {
            matchedOrganizations = await findMatchingOrganizations(
                uniqueNeeds,
                area_id,
                client
            );

            const matchedServices = [
                ...new Set(
                    matchedOrganizations.map(org => org.service_type)
                )
            ];

            const unmatchedServices = uniqueNeeds.filter(
                service => !matchedServices.includes(service)
            );

            if (unmatchedServices.length > 0) {
                queueReason = "no_matching_organization";
            }
        }

        if (queueReason) {
            await client.query(
                `INSERT INTO coordinator_queue
                (report_id, reason, status)
                VALUES ($1, $2, 'open')`,
                [report.id, queueReason]
            );
        }

        await client.query("COMMIT");

        return res.status(201).json({
            success: true,
            message: "Report submitted successfully",
            data: {
                case_code: report.case_code,
                pin,
                created_at: report.created_at,
                matched_organizations: matchedOrganizations,
                coordinator_review_required: Boolean(queueReason)
            }
        });

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Report submission error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to submit report"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};

module.exports = { submitReport };

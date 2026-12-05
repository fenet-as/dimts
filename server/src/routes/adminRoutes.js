const express = require("express");
const router = express.Router();
const {
  listOrganizations,
  verifyOrganization,
  getAuditLogs,
} = require("../controllers/adminController");
const { requireStaff } = require("../middleware/auth");

router.use(requireStaff(["admin"]));

router.get("/organizations", listOrganizations);
router.patch("/organizations/:id/verify", verifyOrganization);
router.get("/audit-logs", getAuditLogs);

module.exports = router;

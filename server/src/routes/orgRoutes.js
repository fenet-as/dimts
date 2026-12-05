const express = require("express");
const router = express.Router();
const {
  listOrgReferrals,
  getOrgReferralDetail,
  actOnOrgReferral,
  updateOrgReferralStatus,
  getOrgProfile,
  updateOrgProfile,
} = require("../controllers/orgController");
const { requireStaff } = require("../middleware/auth");

router.use(requireStaff(["org_staff"]));

router.get("/referrals", listOrgReferrals);
router.get("/referrals/:id", getOrgReferralDetail);
router.patch("/referrals/:id", actOnOrgReferral);
router.patch("/referrals/:id/status", updateOrgReferralStatus);
router.get("/profile", getOrgProfile);
router.put("/profile", updateOrgProfile);

module.exports = router;

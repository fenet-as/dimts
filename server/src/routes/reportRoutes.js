const express = require("express");
const router = express.Router();
const {
  createReport,
  survivorLogin,
  getMyReport,
  requestCoordinatorHelp,
  createReferrals,
  grantProposalConsent,
  shareReferralContact,
  withdrawConsent,
  deleteMyReport,
} = require("../controllers/reportController");
const { requireSurvivor, loginLimiter } = require("../middleware/auth");

router.post("/", createReport);
router.post("/login", loginLimiter, survivorLogin);
router.get("/me", requireSurvivor, getMyReport);
router.post("/me/coordinator-help", requireSurvivor, requestCoordinatorHelp);
router.post("/me/referrals", requireSurvivor, createReferrals);
router.post("/me/referrals/:id/consent", requireSurvivor, grantProposalConsent);
router.patch("/me/referrals/:id/contact", requireSurvivor, shareReferralContact);
router.delete("/me/referrals/:id/consent", requireSurvivor, withdrawConsent);
router.delete("/me", requireSurvivor, deleteMyReport);

module.exports = router;

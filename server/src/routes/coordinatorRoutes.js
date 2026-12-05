const express = require("express");
const router = express.Router();
const {
  getQueue,
  getCandidates,
  proposeReferral,
  getFollowups,
} = require("../controllers/coordinatorController");
const { requireStaff } = require("../middleware/auth");

router.use(requireStaff(["coordinator"]));

router.get("/queue", getQueue);
router.get("/queue/:id/candidates", getCandidates);
router.post("/queue/:id/referrals", proposeReferral);
router.get("/followups", getFollowups);

module.exports = router;

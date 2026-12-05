const express = require("express");
const router = express.Router();
const { staffLogin, staffLogout, getMe } = require("../controllers/staffController");
const { requireStaff, loginLimiter } = require("../middleware/auth");

router.post("/login", loginLimiter, staffLogin);
router.post("/logout", staffLogout);
router.get("/me", requireStaff(["org_staff", "coordinator", "admin"]), getMe);

module.exports = router;

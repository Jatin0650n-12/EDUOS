const express = require("express");
const router = express.Router();
router.use(require('../middlewares/resume-owner'));
const { extractTextFromResume } = require("../controllers/extractController");

router.get("/:id", extractTextFromResume);

module.exports = router;

const express = require("express");
const { signupMigrant, getMigrantDetails, uploadMigrantRecord } = require("../controllers/migrantController");
const multer = require("multer");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", signupMigrant); // Signup
router.get("/:phone", getMigrantDetails); // Get Migrant Details
router.post("/:phone/records", upload.single("image"), uploadMigrantRecord); // Upload Record

module.exports = router;

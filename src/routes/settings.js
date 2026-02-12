const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

const DEFAULT_SETTINGS = {
  commissionPercentage: 10,
  autoApproveOrganizers: false,
  autoApproveEvents: false,
  maintenanceMode: false,
};

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("settings").findOne({});
    if (!doc) return res.json(DEFAULT_SETTINGS);

    return res.json({
      commissionPercentage: Number(doc.commissionPercentage ?? DEFAULT_SETTINGS.commissionPercentage),
      autoApproveOrganizers: Boolean(
        doc.autoApproveOrganizers ?? DEFAULT_SETTINGS.autoApproveOrganizers,
      ),
      autoApproveEvents: Boolean(doc.autoApproveEvents ?? DEFAULT_SETTINGS.autoApproveEvents),
      maintenanceMode: Boolean(doc.maintenanceMode ?? DEFAULT_SETTINGS.maintenanceMode),
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch settings" });
  }
});

module.exports = router;


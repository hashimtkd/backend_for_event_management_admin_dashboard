const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toOrganizer(doc) {
  return {
    id: String(doc.id ?? doc._id),
    name: doc.name ?? "",
    email: doc.email ?? "",
    status: doc.status ?? "pending",
    joinDate: doc.joinDate ?? null,
    totalEvents: Number(doc.totalEvents ?? 0),
  };
}

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection("organizers").find({}).toArray();
    res.json(docs.map(toOrganizer));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch organizers" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("organizers").findOne({ id: req.params.id });
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(toOrganizer(doc));
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch organizer" });
  }
});

module.exports = router;


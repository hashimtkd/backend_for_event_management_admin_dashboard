const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toEvent(doc) {
  return {
    id: String(doc.id ?? doc._id),
    title: doc.title ?? "",
    organizerName: doc.organizerName ?? "",
    date: doc.date ?? null,
    location: doc.location ?? "",
    ticketPrice: Number(doc.ticketPrice ?? 0),
    status: doc.status ?? "pending",
  };
}

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection("events").find({}).toArray();
    res.json(docs.map(toEvent));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("events").findOne({ id: req.params.id });
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(toEvent(doc));
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch event" });
  }
});

module.exports = router;


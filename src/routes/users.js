const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toUser(doc) {
  return {
    id: String(doc.id ?? doc._id),
    name: doc.name ?? "",
    email: doc.email ?? "",
    joinDate: doc.joinDate ?? null,
    totalBookings: Number(doc.totalBookings ?? 0),
    status: doc.status ?? "active",
  };
}

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection("users").find({}).toArray();
    res.json(docs.map(toUser));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("users").findOne({ id: req.params.id });
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(toUser(doc));
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch user" });
  }
});

module.exports = router;


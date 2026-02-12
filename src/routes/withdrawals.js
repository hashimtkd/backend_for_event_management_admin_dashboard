const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toWithdrawal(doc) {
  return {
    id: String(doc.id ?? doc._id),
    organizerName: doc.organizerName ?? "",
    amount: Number(doc.amount ?? 0),
    requestDate: doc.requestDate ?? null,
    status: doc.status ?? "pending",
  };
}

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection("withdrawals").find({}).toArray();
    res.json(docs.map(toWithdrawal));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch withdrawals" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("withdrawals").findOne({ id: req.params.id });
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(toWithdrawal(doc));
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch withdrawal" });
  }
});

module.exports = router;


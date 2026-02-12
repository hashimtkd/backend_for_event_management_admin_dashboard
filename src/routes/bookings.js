const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toBooking(doc) {
  return {
    id: String(doc.id ?? doc._id),
    eventName: doc.eventName ?? "",
    userName: doc.userName ?? "",
    date: doc.date ?? null,
    amount: Number(doc.amount ?? 0),
    status: doc.status ?? "pending",
    paymentStatus: doc.paymentStatus ?? "unpaid",
  };
}

router.get("/", async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection("bookings").find({}).toArray();
    res.json(docs.map(toBooking));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await getDb();
    const doc = await db.collection("bookings").findOne({ id: req.params.id });
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(toBooking(doc));
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch booking" });
  }
});

module.exports = router;


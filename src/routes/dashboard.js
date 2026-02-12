const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

router.get("/stats", async (_req, res) => {
  try {
    const db = await getDb();

    const [
      totalUsers,
      totalOrganizers,
      pendingOrganizers,
      activeEvents,
      totalBookings,
      pendingWithdrawals,
      revenueAgg,
    ] = await Promise.all([
      db.collection("users").countDocuments({}),
      db.collection("organizers").countDocuments({}),
      db.collection("organizers").countDocuments({ status: "pending" }),
      db.collection("events").countDocuments({ status: "active" }),
      db.collection("bookings").countDocuments({}),
      db.collection("withdrawals").countDocuments({ status: "pending" }),
      db
        .collection("bookings")
        .aggregate([
          // Only sum paid bookings (aligns with plan suggestion)
          { $match: { paymentStatus: "paid" } },
          { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
        ])
        .toArray(),
    ]);

    const totalRevenue = Number(revenueAgg?.[0]?.totalRevenue ?? 0);

    res.json({
      totalUsers,
      totalOrganizers,
      pendingOrganizers,
      activeEvents,
      totalBookings,
      totalRevenue,
      pendingWithdrawals,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
});

module.exports = router;


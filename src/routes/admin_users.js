const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

function toAdminUser(doc) {
    return {
        id: String(doc.id ?? doc._id),
        name: doc.name ?? "",
        email: doc.email ?? "",
        role: doc.role ?? "admin",
        createdAt: doc.createdAt ?? null,
    };
}

router.get("/", async (_req, res) => {
    try {
        const db = await getDb();
        const docs = await db.collection("admin_users").find({}).toArray();
        res.json(docs.map(toAdminUser));
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch admin users" });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const db = await getDb();
        const doc = await db.collection("admin_users").findOne({ id: req.params.id });
        if (!doc) return res.status(404).json({ message: "Not found" });
        return res.json(toAdminUser(doc));
    } catch (err) {
        return res.status(500).json({ message: "Failed to fetch admin user" });
    }
});

module.exports = router;

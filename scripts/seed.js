require("dotenv").config();

const { MongoClient } = require("mongodb");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/admin_dashboard";
const DB_NAME = "admin_dashboard";

function isoDaysAgo(days) {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString();
}

async function seed() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(DB_NAME);

  const users = [
    {
      id: "u1",
      name: "Alice Johnson",
      email: "alice@example.com",
      joinDate: isoDaysAgo(120),
      totalBookings: 3,
      status: "active",
    },
    {
      id: "u2",
      name: "Bob Smith",
      email: "bob@example.com",
      joinDate: isoDaysAgo(60),
      totalBookings: 1,
      status: "active",
    },
    {
      id: "u3",
      name: "Charlie Davis",
      email: "charlie@example.com",
      joinDate: isoDaysAgo(10),
      totalBookings: 0,
      status: "blocked",
    },
  ];

  const organizers = [
    {
      id: "o1",
      name: "Sunrise Events",
      email: "sunrise@org.com",
      status: "approved",
      joinDate: isoDaysAgo(200),
      totalEvents: 2,
    },
    {
      id: "o2",
      name: "Night Owl Productions",
      email: "nightowl@org.com",
      status: "pending",
      joinDate: isoDaysAgo(14),
      totalEvents: 0,
    },
  ];

  const events = [
    {
      id: "e1",
      title: "Tech Conference 2026",
      organizerName: "Sunrise Events",
      date: isoDaysAgo(3),
      location: "New York",
      ticketPrice: 99.99,
      status: "active",
    },
    {
      id: "e2",
      title: "Music Festival",
      organizerName: "Sunrise Events",
      date: isoDaysAgo(-20),
      location: "Los Angeles",
      ticketPrice: 149.0,
      status: "pending",
    },
  ];

  const bookings = [
    {
      id: "b1",
      eventName: "Tech Conference 2026",
      userName: "Alice Johnson",
      date: isoDaysAgo(2),
      amount: 99.99,
      status: "confirmed",
      paymentStatus: "paid",
    },
    {
      id: "b2",
      eventName: "Tech Conference 2026",
      userName: "Bob Smith",
      date: isoDaysAgo(1),
      amount: 99.99,
      status: "pending",
      paymentStatus: "unpaid",
    },
    {
      id: "b3",
      eventName: "Tech Conference 2026",
      userName: "Alice Johnson",
      date: isoDaysAgo(1),
      amount: 99.99,
      status: "confirmed",
      paymentStatus: "paid",
    },
  ];

  const withdrawals = [
    {
      id: "w1",
      organizerName: "Sunrise Events",
      amount: 500,
      requestDate: isoDaysAgo(7),
      status: "pending",
    },
    {
      id: "w2",
      organizerName: "Sunrise Events",
      amount: 250,
      requestDate: isoDaysAgo(30),
      status: "approved",
    },
  ];

  const settings = {
    commissionPercentage: 10,
    autoApproveOrganizers: false,
    autoApproveEvents: false,
    maintenanceMode: false,
  };

  const adminUsers = [
    {
      id: "a1",
      email: "admin@admin.com",
      name: "Admin",
      role: "admin",
      // Dev-only (plaintext). The login route supports `passwordHash` as plaintext for now.
      passwordHash: "admin123",
    },
  ];

  await Promise.all([
    db.collection("users").deleteMany({}),
    db.collection("organizers").deleteMany({}),
    db.collection("events").deleteMany({}),
    db.collection("bookings").deleteMany({}),
    db.collection("withdrawals").deleteMany({}),
    db.collection("settings").deleteMany({}),
    db.collection("admin_users").deleteMany({}),
  ]);

  await Promise.all([
    db.collection("users").insertMany(users),
    db.collection("organizers").insertMany(organizers),
    db.collection("events").insertMany(events),
    db.collection("bookings").insertMany(bookings),
    db.collection("withdrawals").insertMany(withdrawals),
    db.collection("settings").insertOne(settings),
    db.collection("admin_users").insertMany(adminUsers),
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed completed.");
  // eslint-disable-next-line no-console
  console.log("Admin login:", { email: "admin@admin.com", password: "admin123" });

  await client.close();
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", err);
  process.exit(1);
});

require('dotenv').config();

const { getDb, closeMongo } = require('../src/db/mongo');

function isoDaysAgo(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

async function upsertManyById(collection, docs) {
  if (!docs.length) return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };

  const ops = docs.map((doc) => {
    if (!doc || typeof doc.id !== 'string' || !doc.id.trim()) {
      throw new Error(`All seeded docs must have a non-empty string "id" (collection: ${collection.collectionName})`);
    }
    return {
      replaceOne: {
        filter: { id: doc.id },
        replacement: doc,
        upsert: true,
      },
    };
  });

  const res = await collection.bulkWrite(ops, { ordered: false });
  return {
    matchedCount: res.matchedCount || 0,
    modifiedCount: res.modifiedCount || 0,
    upsertedCount: (res.upsertedCount || 0) + (res.insertedCount || 0),
  };
}

async function upsertSingleton(collection, { filter, doc }) {
  const res = await collection.replaceOne(filter, doc, { upsert: true });
  return {
    matchedCount: res.matchedCount || 0,
    modifiedCount: res.modifiedCount || 0,
    upsertedCount: res.upsertedCount || 0,
  };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const reset = args.has('--reset');

  const db = await getDb();

  const collections = [
    'users',
    'organizers',
    'events',
    'bookings',
    'withdrawals',
    'settings',
    'admin_users',
  ];

  if (reset) {
    await Promise.all(collections.map((name) => db.collection(name).deleteMany({})));
  }

  // ---- admin_users (dev-only plaintext password) ----
  const adminUsers = [
    {
      id: 'admin-1',
      email: 'admin@admin.com',
      name: 'Admin',
      role: 'admin',
      password: 'admin123',
      createdAt: new Date().toISOString(),
    },
  ];

  // ---- users ----
  const users = [
    {
      id: 'u1',
      name: 'Ayesha Khan',
      email: 'ayesha@example.com',
      joinDate: isoDaysAgo(90),
      totalBookings: 4,
      status: 'active',
    },
    {
      id: 'u2',
      name: 'Hassan Ali',
      email: 'hassan@example.com',
      joinDate: isoDaysAgo(45),
      totalBookings: 2,
      status: 'active',
    },
    {
      id: 'u3',
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      joinDate: isoDaysAgo(12),
      totalBookings: 0,
      status: 'blocked',
    },
  ];

  // ---- organizers ----
  const organizers = [
    {
      id: 'o1',
      name: 'Peak Events',
      email: 'contact@peakevents.com',
      status: 'approved',
      joinDate: isoDaysAgo(120),
      totalEvents: 3,
    },
    {
      id: 'o2',
      name: 'City Entertainment',
      email: 'hello@cityentertainment.com',
      status: 'pending',
      joinDate: isoDaysAgo(7),
      totalEvents: 0,
    },
  ];

  // ---- events ----
  const events = [
    {
      id: 'e1',
      title: 'Tech Conference 2026',
      organizerName: 'Peak Events',
      date: isoDaysAgo(-14), // in the future
      location: 'Karachi Expo Center',
      ticketPrice: 2500,
      status: 'active',
    },
    {
      id: 'e2',
      title: 'Food Festival Weekend',
      organizerName: 'Peak Events',
      date: isoDaysAgo(-30),
      location: 'Lahore Fort Grounds',
      ticketPrice: 1200,
      status: 'active',
    },
    {
      id: 'e3',
      title: 'Local Music Night',
      organizerName: 'City Entertainment',
      date: isoDaysAgo(-5),
      location: 'Islamabad Arena',
      ticketPrice: 1800,
      status: 'pending',
    },
  ];

  // ---- bookings ----
  const bookings = [
    {
      id: 'b1',
      eventName: 'Tech Conference 2026',
      userName: 'Ayesha Khan',
      date: isoDaysAgo(3),
      amount: 2500,
      status: 'confirmed',
      paymentStatus: 'paid',
    },
    {
      id: 'b2',
      eventName: 'Food Festival Weekend',
      userName: 'Hassan Ali',
      date: isoDaysAgo(10),
      amount: 1200,
      status: 'confirmed',
      paymentStatus: 'paid',
    },
    {
      id: 'b3',
      eventName: 'Local Music Night',
      userName: 'Ayesha Khan',
      date: isoDaysAgo(1),
      amount: 1800,
      status: 'pending',
      paymentStatus: 'unpaid',
    },
  ];

  // ---- withdrawals ----
  const withdrawals = [
    {
      id: 'w1',
      organizerName: 'Peak Events',
      amount: 5000,
      requestDate: isoDaysAgo(6),
      status: 'approved',
    },
    {
      id: 'w2',
      organizerName: 'City Entertainment',
      amount: 1800,
      requestDate: isoDaysAgo(2),
      status: 'pending',
    },
  ];

  // ---- settings (singleton doc) ----
  const settingsDoc = {
    commissionPercentage: 10,
    autoApproveOrganizers: false,
    autoApproveEvents: false,
    maintenanceMode: false,
    updatedAt: new Date().toISOString(),
  };

  // Ensure email normalization aligns with login logic
  adminUsers.forEach((u) => {
    u.email = String(u.email || '').trim().toLowerCase();
  });

  const results = {};
  results.admin_users = await upsertManyById(db.collection('admin_users'), adminUsers);
  results.users = await upsertManyById(db.collection('users'), users);
  results.organizers = await upsertManyById(db.collection('organizers'), organizers);
  results.events = await upsertManyById(db.collection('events'), events);
  results.bookings = await upsertManyById(db.collection('bookings'), bookings);
  results.withdrawals = await upsertManyById(db.collection('withdrawals'), withdrawals);
  results.settings = await upsertSingleton(db.collection('settings'), {
    filter: { _id: 'app_settings' },
    doc: { _id: 'app_settings', ...settingsDoc },
  });

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
  // eslint-disable-next-line no-console
  console.table(
    Object.entries(results).map(([name, r]) => ({
      collection: name,
      matched: r.matchedCount,
      modified: r.modifiedCount,
      upserted: r.upsertedCount,
    }))
  );

  // Helpful reminder for dev login
  // eslint-disable-next-line no-console
  console.log('Dev admin login: admin@admin.com / admin123');
  if (reset) {
    // eslint-disable-next-line no-console
    console.log('Note: --reset was used (collections cleared before seeding).');
  }
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMongo();
  });


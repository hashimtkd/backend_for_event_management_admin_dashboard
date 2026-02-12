const { MongoClient } = require('mongodb');

let client;
let db;

async function connectToMongo() {
  if (db) return db;

  const uri =
    process.env.MONGODB_URI || 'mongodb://localhost:27017/admin_dashboard';

  client = new MongoClient(uri);
  await client.connect();

  // If the URI includes a db name, MongoClient will use it; otherwise default here.
  db = client.db();
  return db;
}

async function getDb() {
  return await connectToMongo();
}

async function closeMongo() {
  if (!client) return;
  await client.close();
  client = undefined;
  db = undefined;
}

module.exports = {
  getDb,
  closeMongo,
};

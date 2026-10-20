// One-time migration: existing NotificationTemplate docs were uniquely keyed
// by `status` alone (customer-only). Adding employee templates requires a
// compound (recipient, status) key, so this backfills `recipient: "customer"`
// on existing docs and swaps the old unique `status_1` index for the new one.
require("dotenv").config();
const mongoose = require("mongoose");
const NotificationTemplate = require("../src/models/NotificationTemplate");

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const result = await NotificationTemplate.updateMany(
    { recipient: { $exists: false } },
    { $set: { recipient: "customer" } }
  );
  console.log(`Backfilled recipient on ${result.modifiedCount} document(s)`);

  const indexes = await NotificationTemplate.collection.indexes();
  const legacyIndex = indexes.find(
    (idx) => idx.name === "status_1" || (idx.unique && Object.keys(idx.key).join() === "status")
  );
  if (legacyIndex) {
    await NotificationTemplate.collection.dropIndex(legacyIndex.name);
    console.log(`Dropped legacy index: ${legacyIndex.name}`);
  } else {
    console.log("No legacy status_1 index found, skipping drop");
  }

  await NotificationTemplate.syncIndexes();
  console.log("Synced indexes");

  await mongoose.disconnect();
  console.log("Done.");
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});

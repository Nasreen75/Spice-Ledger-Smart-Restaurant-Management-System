// cleanupDuplicates.js
// Keeps only ONE document per "id" field, deletes all other duplicates.
// Which document is kept: the first one in each id group (sorted by _id) is kept.

const mongoose = require("mongoose");

// ⚠️ Put the SAME MONGO_URI here that you're using in server.js
// (e.g. if it's process.env.MONGO_URI, paste the same string from your .env file here)
const MONGO_URI = "mongodb+srv://vempallinasreen645_db_user:OlUN5fShjRfHgiZB@cluster0.7r4qytz.mongodb.net/spiceledger?appName=Cluster0";

async function cleanupDuplicates() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db;
    const collection = db.collection("menus"); // change collection name if needed

    // Group documents by "id" field, find groups that have duplicates
    const duplicates = await collection.aggregate([
      {
        $group: {
          _id: "$id",
          docs: { $push: "$_id" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ]).toArray();

    let totalDeleted = 0;

    for (const group of duplicates) {
      const idsToDelete = group.docs.slice(1); // keep the first one, delete the rest
      const result = await collection.deleteMany({ _id: { $in: idsToDelete } });
      totalDeleted += result.deletedCount;
      console.log(`id ${group._id}: removed ${result.deletedCount} duplicate(s)`);
    }

    console.log(`\n🎉 Total ${totalDeleted} duplicate documents removed.`);

    const remaining = await collection.countDocuments();
    console.log(`📋 Collection now has ${remaining} items total.`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

cleanupDuplicates();
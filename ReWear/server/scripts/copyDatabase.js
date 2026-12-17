// Copies every collection from one MongoDB database to another, for example from this
// computer to MongoDB Atlas before going live. Photos are not copied: they stay on Cloudinary.
//
//   PowerShell, from the server folder:
//     $env:TO_URI = "mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/ReWear"
//     npm run copy-db
//
// FROM_URI defaults to the local database (mongodb://127.0.0.1:27017/ReWear).
// It stops if the target already holds documents, unless you add --replace
// (which empties each target collection before copying into it).
import mongoose from "mongoose";

const FROM_URI = process.env.FROM_URI || "mongodb://127.0.0.1:27017/ReWear";
const TO_URI = process.env.TO_URI;
const replace = process.argv.includes("--replace");

// Shows where a database is without printing its password
const describe = (uri) => uri.replace(/\/\/[^@/]*@/, "//***@").replace(/\?.*$/, "");

if (!TO_URI) {
  console.error('Set TO_URI first, e.g. $env:TO_URI = "mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/ReWear"');
  process.exit(1);
}
if (TO_URI === FROM_URI) {
  console.error("TO_URI is the same as FROM_URI: nothing to copy.");
  process.exit(1);
}

const from = await mongoose.createConnection(FROM_URI).asPromise();
const to = await mongoose.createConnection(TO_URI).asPromise();
console.log(`From ${describe(FROM_URI)} (database ${from.db.databaseName})`);
console.log(`To   ${describe(TO_URI)} (database ${to.db.databaseName})`);

try {
  const names = (await from.db.listCollections().toArray()).map((c) => c.name).filter((n) => !n.startsWith("system."));

  const busy = [];
  for (const name of names) {
    const n = await to.db.collection(name).estimatedDocumentCount();
    if (n > 0) busy.push(`${name} (${n})`);
  }
  if (busy.length && !replace) {
    console.error(`The target already has data in: ${busy.join(", ")}.`);
    console.error("Nothing was copied. Run again with --replace to overwrite those collections.");
    process.exitCode = 1;
  } else {
    let total = 0;
    for (const name of names) {
      const docs = await from.db.collection(name).find().toArray();
      if (replace) await to.db.collection(name).deleteMany({});
      if (docs.length) {
        // Unordered in batches, so one bad document can't stop the rest
        for (let i = 0; i < docs.length; i += 500) {
          await to.db.collection(name).insertMany(docs.slice(i, i + 500), { ordered: false });
        }
      }
      total += docs.length;
      console.log(`  ${name.padEnd(16)} ${String(docs.length).padStart(5)} copied`);
    }
    console.log(`Done: ${total} documents in ${names.length} collections. Indexes are created by the API when it starts.`);
  }
} finally {
  await from.close();
  await to.close();
}

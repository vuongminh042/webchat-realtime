import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';

export async function removeLegacyPhoneData(usersCollection) {
  const updateResult = await usersCollection.updateMany(
    { phone: { $exists: true } },
    { $unset: { phone: '' } }
  );
  const indexes = await usersCollection.indexes();
  const phoneIndexes = indexes.filter((index) => Object.hasOwn(index.key || {}, 'phone'));
  const droppedIndexes = [];

  for (const index of phoneIndexes) {
    await usersCollection.dropIndex(index.name);
    droppedIndexes.push(index.name);
  }

  return {
    modifiedCount: updateResult.modifiedCount,
    droppedIndexes,
  };
}

async function runMigration() {
  if (process.env.CONFIRM_PHONE_DATA_REMOVAL !== 'YES') {
    throw new Error(
      'Set CONFIRM_PHONE_DATA_REMOVAL=YES after backing up the database to run this irreversible migration.'
    );
  }

  const { connectDatabase, disconnectDatabase } = await import('../src/config/database.js');
  try {
    await connectDatabase();
    const result = await removeLegacyPhoneData(mongoose.connection.collection('users'));
    console.info(
      `Removed phone data from ${result.modifiedCount} user document(s); dropped index(es): ${
        result.droppedIndexes.join(', ') || 'none'
      }.`
    );
  } finally {
    await disconnectDatabase();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  runMigration().catch((error) => {
    console.error('Phone data migration failed:', error);
    process.exitCode = 1;
  });
}

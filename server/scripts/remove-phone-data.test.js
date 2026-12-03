import assert from 'node:assert/strict';
import test from 'node:test';
import { removeLegacyPhoneData } from './remove-phone-data.js';

test('removes legacy phone fields and indexes without touching other indexes', async () => {
  const calls = [];
  const usersCollection = {
    updateMany: async (...args) => {
      calls.push(['updateMany', ...args]);
      return { modifiedCount: 2 };
    },
    indexes: async () => [
      { name: '_id_', key: { _id: 1 } },
      { name: 'email_1', key: { email: 1 } },
      { name: 'phone_1', key: { phone: 1 } },
    ],
    dropIndex: async (name) => calls.push(['dropIndex', name]),
  };

  const result = await removeLegacyPhoneData(usersCollection);

  assert.deepEqual(calls, [
    ['updateMany', { phone: { $exists: true } }, { $unset: { phone: '' } }],
    ['dropIndex', 'phone_1'],
  ]);
  assert.deepEqual(result, { modifiedCount: 2, droppedIndexes: ['phone_1'] });
});

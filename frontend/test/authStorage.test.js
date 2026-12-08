import test from 'node:test';
import assert from 'node:assert/strict';
import { readSavedAuth } from '../src/context/authStorage.js';

function createStorage(values = {}) {
  const data = new Map(Object.entries(values));
  return {
    getItem: (key) => data.get(key) || null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
    has: (key) => data.has(key)
  };
}

test('stored authentication restores only when token and customer are both present', () => {
  const customer = { name: 'Test Customer', email: 'test@example.com', role: 'customer' };
  const storage = createStorage({
    swiftparcel_token: 'valid-token',
    swiftparcel_customer: JSON.stringify(customer)
  });

  assert.deepEqual(readSavedAuth(storage), { token: 'valid-token', customer });
});

test('missing token clears the mismatched stored customer', () => {
  const storage = createStorage({
    swiftparcel_customer: JSON.stringify({ name: 'Test', email: 'test@example.com', role: 'customer' })
  });

  assert.equal(readSavedAuth(storage), null);
  assert.equal(storage.has('swiftparcel_customer'), false);
});

test('missing customer clears the mismatched token', () => {
  const storage = createStorage({ swiftparcel_token: 'orphaned-token' });

  assert.equal(readSavedAuth(storage), null);
  assert.equal(storage.has('swiftparcel_token'), false);
});

test('malformed or incomplete customer JSON clears both authentication keys', () => {
  for (const customerValue of ['{broken', JSON.stringify({ role: 'customer' })]) {
    const storage = createStorage({
      swiftparcel_token: 'orphaned-token',
      swiftparcel_customer: customerValue
    });

    assert.equal(readSavedAuth(storage), null);
    assert.equal(storage.has('swiftparcel_token'), false);
    assert.equal(storage.has('swiftparcel_customer'), false);
  }
});

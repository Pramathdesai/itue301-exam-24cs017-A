require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const hubs = [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
    { name: 'Mumbai Central', city: 'Mumbai', pincode: '400001', isOperational: true },
    { name: 'Pune Hub', city: 'Pune', pincode: '411001', isOperational: true },
    { name: 'Rajkot Hub', city: 'Rajkot', pincode: '360001', isOperational: true }
  ];
  const operations = hubs.map((hub) => ({
    updateOne: {
      filter: { name: hub.name },
      update: { $set: hub },
      upsert: true
    }
  }));
  const result = await Hub.bulkWrite(operations);
  console.log(
    `Seeded hubs: ${result.upsertedCount} added, ${result.modifiedCount} updated.`
  );
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});

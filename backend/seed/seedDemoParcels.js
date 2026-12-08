require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

async function seedDemoParcels() {
  const email = process.argv[2];
  if (!email) {
    throw new Error('Provide an existing customer email: npm run seed:demo -- customer@example.com');
  }

  await mongoose.connect(process.env.MONGO_URI);
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() });
  if (!customer || customer.role !== 'customer') {
    throw new Error('The supplied email must belong to an existing customer account.');
  }

  const hubs = await Hub.find({ isOperational: true });
  const hubsByCity = new Map(hubs.map((hub) => [hub.city, hub]));
  const parcels = [
    { trackingId: 'SPDEMO0001', origin: 'Ahmedabad', destinationCity: 'Surat', weightKg: 1.5, serviceType: 'standard', status: 'booked' },
    { trackingId: 'SPDEMO0002', origin: 'Surat', destinationCity: 'Mumbai', weightKg: 2, serviceType: 'express', status: 'in-transit' },
    { trackingId: 'SPDEMO0003', origin: 'Pune', destinationCity: 'Rajkot', weightKg: 4, serviceType: 'standard', status: 'out-for-delivery' },
    { trackingId: 'SPDEMO0004', origin: 'Mumbai', destinationCity: 'Ahmedabad', weightKg: 3, serviceType: 'express', status: 'delivered' },
    { trackingId: 'SPDEMO0005', origin: 'Ahmedabad', destinationCity: 'Pune', weightKg: 0.5, serviceType: 'standard', status: 'cancelled' }
  ];

  const operations = parcels.map((item) => {
    const originHub = hubsByCity.get(item.origin);
    if (!originHub) {
      throw new Error(`Operational origin hub not found for ${item.origin}. Run npm run seed:hubs first.`);
    }
    const baseCharge = 50 + 20 * item.weightKg;
    const charge = Math.round(item.serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
    const record = {
      trackingId: item.trackingId,
      customerId: customer._id,
      originHubId: originHub._id,
      destinationCity: item.destinationCity,
      weightKg: item.weightKg,
      serviceType: item.serviceType,
      charge,
      status: item.status
    };
    return {
      updateOne: {
        filter: { trackingId: item.trackingId },
        update: { $set: record },
        upsert: true
      }
    };
  });

  const result = await Parcel.bulkWrite(operations);
  console.log(
    `Demo parcels: ${result.upsertedCount} added, ${result.modifiedCount} updated for ${customer.email}.`
  );
}

seedDemoParcels()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

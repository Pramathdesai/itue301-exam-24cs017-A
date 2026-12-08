const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

exports.bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist.' });
    }
    if (!hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational.' });
    }

    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown'
    });

    return res.status(201).json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
};

exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    return res.json({ success: true, parcels });
  } catch (error) {
    next(error);
  }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    return res.json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
};

exports.updateParcelStatus = async (req, res, next) => {
  try {
    const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }
    if (parcel.status === 'cancelled' || parcel.status === 'delivered') {
      return res.status(400).json({ success: false, message: 'This parcel status can no longer be changed.' });
    }
    const currentIndex = flow.indexOf(parcel.status);
    const requestedStatus = req.body.status;
    if (!flow.includes(requestedStatus) || flow[currentIndex + 1] !== requestedStatus) {
      return res.status(400).json({ success: false, message: 'Invalid status transition.' });
    }
    parcel.status = requestedStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    return res.json({ success: true, parcel });
  } catch (error) {
    next(error);
  }
};

exports.getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });
    return res.json({ success: true, parcels });
  } catch (error) {
    next(error);
  }
};

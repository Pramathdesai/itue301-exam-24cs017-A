module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required.' });
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be numeric.' });
  }
  if (weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be between 0.1 and 30.' });
  }
  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express.' });
  }
  next();
};

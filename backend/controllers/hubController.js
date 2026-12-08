const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const cache = new NodeCache({ stdTTL: 60 });

exports.getHubs = async (req, res, next) => {
  try {
    const cached = cache.get('hubs:all');
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ name: 1 });
    cache.set('hubs:all', hubs);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, hubs });
  } catch (error) {
    next(error);
  }
};

exports.updateHub = async (req, res, next) => {
  try {
    if (typeof req.body.isOperational !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isOperational must be a boolean.' });
    }
    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { isOperational: req.body.isOperational },
      { new: true, runValidators: true }
    );
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found.' });
    }
    cache.del('hubs:all');
    return res.json({ success: true, hub });
  } catch (error) {
    next(error);
  }
};

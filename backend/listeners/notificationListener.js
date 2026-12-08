const parcelEvents = require('../events/parcelEvents');

let registered = false;

module.exports = function registerNotificationListener() {
  if (registered) return;
  registered = true;
  parcelEvents.on('parcel-booked', (payload) => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()} Tracking ID: ${payload.trackingId}`);
      setTimeout(() => {
        try {
          console.log(`[NOTIFY] done ${new Date().toISOString()} Tracking ID: ${payload.trackingId}`);
          console.log(`[NOTIFY] destination: ${payload.destinationCity}, email: ${payload.customerEmail}`);
        } catch (error) {
          console.error('[NOTIFY] Listener error:', error.message);
        }
      }, 2000);
    } catch (error) {
      console.error('[NOTIFY] Listener error:', error.message);
    }
  });
};

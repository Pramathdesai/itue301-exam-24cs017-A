module.exports = function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
};

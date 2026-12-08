require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const registerNotificationListener = require('./listeners/notificationListener');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(requestLogger);
app.use(express.json({ limit: '100kb' }));
app.use(cors());

registerNotificationListener();

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(PORT, () => {
    console.log(`[SERVER] SwiftParcel backend listening on port ${PORT}`);
  }))
  .catch((error) => {
    console.error('[DB] MongoDB connection failed:', error.message);
    process.exit(1);
  });

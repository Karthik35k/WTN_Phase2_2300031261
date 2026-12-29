const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const config = require('./config/env');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/health', (req, res) =>
  res.json({
    service: 'notification-service',
    status: 'ok',
    port: config.PORT,
    smtpConfigured: Boolean(config.EMAIL.host && config.EMAIL.user && config.EMAIL.pass),
  })
);
app.use('/api/notifications', notificationRoutes);

app.use((err, req, res, next) => {
  console.error('[NotificationService Error]', err);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

connectDB().then(() => {
  app.listen(config.PORT, () => console.log(`[NotificationService] Running on http://localhost:${config.PORT}`));
});

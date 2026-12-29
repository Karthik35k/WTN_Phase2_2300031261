const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const config = require('./config/env');
const { uploadDir } = require('./config/cloudinary');
const propertyRoutes = require('./routes/propertyRoutes');

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/health', (req, res) =>
  res.json({
    service: 'property-service',
    status: 'ok',
    port: config.PORT,
    storage: config.CLOUDINARY.enabled ? 'cloudinary' : 'local-disk',
  })
);

app.use('/api/properties', propertyRoutes);

app.use((err, req, res, next) => {
  console.error('[PropertyService Error]', err);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

connectDB().then(() => {
  app.listen(config.PORT, () => console.log(`[PropertyService] Running on http://localhost:${config.PORT}`));
});

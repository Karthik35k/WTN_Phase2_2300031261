const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const config = require('./config/env');
const searchRoutes = require('./routes/searchRoutes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/health', (req, res) => res.json({ service: 'search-service', status: 'ok', port: config.PORT }));
app.use('/api/search', searchRoutes);

app.use((err, req, res, next) => {
  console.error('[SearchService Error]', err);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

connectDB().then(() => {
  app.listen(config.PORT, () => console.log(`[SearchService] Running on http://localhost:${config.PORT}`));
});

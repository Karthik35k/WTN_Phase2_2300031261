const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const config = require('./config/env');
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/health', (req, res) => res.json({ service: 'user-service', status: 'ok', port: config.PORT }));
app.use('/api/users', userRoutes);

app.use((err, req, res, next) => {
  console.error('[UserService Error]', err);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal server error' });
});

connectDB().then(() => {
  app.listen(config.PORT, () => console.log(`[UserService] Running on http://localhost:${config.PORT}`));
});

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('./config/env');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(morgan('dev'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Proxy factory preserving full path via pathFilter so body streams (including multipart) stay intact
const makeProxy = (target, pathPrefix) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: (path) => `${pathPrefix}${path}`,
    proxyTimeout: 30000,
    timeout: 30000,
    on: {
      error: (err, req, res) => {
        console.error(`[Gateway Proxy Error] ${pathPrefix} -> ${target}:`, err.message);
        if (!res.headersSent) {
          res.status(502).json({
            success: false,
            message: `Upstream service unavailable (${pathPrefix})`,
            error: err.message,
          });
        }
      },
    },
  });

// Microservice proxy routes (mounted BEFORE express.json so bodies stream through untouched)
app.use('/api/auth', makeProxy(config.SERVICES.auth, '/api/auth'));
app.use('/api/users', makeProxy(config.SERVICES.user, '/api/users'));
app.use('/api/properties', makeProxy(config.SERVICES.property, '/api/properties'));
app.use('/uploads', makeProxy(config.SERVICES.property, '/uploads'));
app.use('/api/search', makeProxy(config.SERVICES.search, '/api/search'));
app.use('/api/enquiries', makeProxy(config.SERVICES.enquiry, '/api/enquiries'));
app.use('/api/visits', makeProxy(config.SERVICES.visit, '/api/visits'));
app.use('/api/notifications', makeProxy(config.SERVICES.notification, '/api/notifications'));

// Parse JSON only for gateway-owned endpoints below
app.use(express.json());

// Admin middleware for gateway aggregation endpoint
const requireAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// Aggregated health check across all 7 microservices
app.get('/api/health', async (req, res) => {
  const entries = Object.entries(config.SERVICES);
  const results = await Promise.all(
    entries.map(async ([name, url]) => {
      try {
        const r = await axios.get(`${url}/health`, { timeout: 3000 });
        return [name, { status: 'up', url, details: r.data }];
      } catch (err) {
        return [name, { status: 'down', url, error: err.message }];
      }
    })
  );
  const services = Object.fromEntries(results);
  const allUp = results.every(([, info]) => info.status === 'up');
  res.status(allUp ? 200 : 207).json({
    success: allUp,
    gateway: 'up',
    timestamp: new Date().toISOString(),
    services,
  });
});

// Admin Overview - orchestrates REST calls to User, Property, Enquiry & Visit services
app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  const headers = { 'x-internal-key': config.INTERNAL_SERVICE_KEY };
  try {
    const [userStats, propStats, enquiryStats, visitStats] = await Promise.all([
      axios.get(`${config.SERVICES.user}/api/users/internal/stats`, { headers, timeout: 8000 }),
      axios.get(`${config.SERVICES.property}/api/properties/internal/stats`, { headers, timeout: 8000 }),
      axios.get(`${config.SERVICES.enquiry}/api/enquiries/internal/stats`, { headers, timeout: 8000 }),
      axios.get(`${config.SERVICES.visit}/api/visits/internal/stats`, { headers, timeout: 8000 }),
    ]);

    const activities = [
      ...(userStats.data.data.recentUsers || []).map((u) => ({
        type: 'user',
        title: `New ${u.role} registered: ${u.name}`,
        subtitle: u.email,
        timestamp: u.createdAt,
      })),
      ...(propStats.data.data.recentProperties || []).map((p) => ({
        type: 'property',
        title: `Property listed: ${p.title}`,
        subtitle: `${p.listingType === 'buy' ? 'For Sale' : 'For Rent'} • ${p.location?.city || ''}`,
        timestamp: p.createdAt,
      })),
      ...(enquiryStats.data.data.recentEnquiries || []).map((e) => ({
        type: 'enquiry',
        title: `New enquiry from ${e.customerName}`,
        subtitle: `Status: ${e.status}`,
        timestamp: e.createdAt,
      })),
      ...(visitStats.data.data.recentVisits || []).map((v) => ({
        type: 'visit',
        title: `Site visit ${v.status.toLowerCase()} for ${v.visitDate} ${v.visitTime}`,
        subtitle: v.property?.title || 'Property Visit',
        timestamp: v.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 15);

    res.json({
      success: true,
      data: {
        users: userStats.data.data,
        properties: propStats.data.data,
        enquiries: enquiryStats.data.data,
        visits: visitStats.data.data,
        recentActivities: activities,
      },
    });
  } catch (err) {
    console.error('[Admin Overview Error]', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to aggregate admin overview statistics',
      error: err.message,
    });
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    service: 'Real Estate Property Management System - API Gateway',
    status: 'running',
    health: '/api/health',
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.listen(config.PORT, () => {
  console.log(`[API Gateway] Running on http://localhost:${config.PORT}`);
});

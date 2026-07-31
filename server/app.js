const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// ---------------- Security headers ----------------
app.use(helmet());

// ---------------- CORS ----------------
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// ---------------- Body & cookie parsing ----------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ---------------- Sanitization against NoSQL injection & XSS ----------------
app.use(mongoSanitize());
app.use(xss());

// ---------------- Logging ----------------
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ---------------- Global rate limiting ----------------
app.use('/api', apiLimiter);

// ---------------- Routes ----------------
app.use('/api/v1', routes);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Job Hunt API — see /api/v1/health' });
});

// ---------------- 404 + error handling (must be last) ----------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Catch programmer errors (undefined variable access etc.) that happen
// outside the Express request/response cycle.
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err);
  process.exit(1);
});

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`[Server] Job Hunt API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Catch unhandled promise rejections (e.g. failed DB queries not wrapped
  // in asyncHandler) and shut down gracefully instead of leaving the
  // process in a corrupted state.
  process.on('unhandledRejection', (err) => {
    console.error('[FATAL] Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    console.log('[Server] SIGTERM received. Shutting down gracefully.');
    server.close(() => process.exit(0));
  });
};

startServer();

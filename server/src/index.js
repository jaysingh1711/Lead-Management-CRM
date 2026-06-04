require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { initRepository } = require('./repositories/leadRepository');
const leadRoutes = require('./routes/leadRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all requests (crucial for local cross-port communication)
app.use(cors());

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dynamic DB Startup
async function startServer() {
  try {
    // 1. Connect to Database (dynamically selects SQLite/MongoDB)
    const { dbType, sequelizeInstance } = await connectDB();

    // 2. Initialize Lead Repository with correct database driver
    initRepository(dbType, sequelizeInstance);

    // 3. API Health Check Route
    app.get('/api/health', (req, res) => {
      res.status(200).json({ status: 'OK', database: dbType });
    });

    // 4. Register Lead routes
    app.use('/api/leads', leadRoutes);

    // 5. Catch-all undefined routes
    app.use((req, res) => {
      res.status(404).json({ success: false, message: 'Resource not found' });
    });

    // 6. Global error handler middleware
    app.use((err, req, res, next) => {
      console.error('Unhandled Server Error:', err.stack);
      res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        errors: err.errors || undefined
      });
    });

    // 7. Start listening
    app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(` CRM Server started on port ${PORT}`);
      console.log(` API Endpoint: http://localhost:${PORT}/api/leads`);
      console.log(` Database:     ${dbType.toUpperCase()}`);
      console.log(`========================================`);
    });

  } catch (error) {
    console.error('CRITICAL: Server failed to start:', error);
    process.exit(1);
  }
}

startServer();

require('dotenv').config();
require('express-async-errors');
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await connectDB("mongodb://localhost:27017/fyp_backend");
    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();

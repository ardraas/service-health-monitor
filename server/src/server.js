require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const startScheduler = require('./services/scheduler');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startScheduler();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
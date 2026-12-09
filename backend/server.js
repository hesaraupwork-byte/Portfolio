require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Setup Port
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`Database Connection Error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = app;

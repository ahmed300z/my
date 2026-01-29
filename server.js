require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Import database and models
const { sequelize, models, syncDatabase } = require('./models/sequelize');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection and sync
sequelize.authenticate()
  .then(() => {
    console.log('MySQL connected successfully');
    return syncDatabase();
  })
  .catch(err => {
    console.error('MySQL connection error:', err);
    process.exit(1);
  });

// Routes
app.use('/api/auth', require('./routes/auth-sequelize'));
app.use('/api/users', require('./routes/users'));
app.use('/api/products', require('./routes/products-sequelize'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/stores', require('./routes/stores-sequelize'));
app.use('/api/vendor-application', require('./routes/vendor-application'));
app.use('/api/admin', require('./routes/admin/vendor-approval'));

// Demo routes for when MongoDB is not available
app.use('/api/demo', require('./routes/demo'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

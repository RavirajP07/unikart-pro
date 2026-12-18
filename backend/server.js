const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// Connect to MongoDB
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/unikart-pro';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected to Pro Database');
    app.listen(PORT, () => console.log(`Pro Server running on port ${PORT}`));
  })
  .catch(err => console.error(err));

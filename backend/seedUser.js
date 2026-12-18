const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = 'mongodb://127.0.0.1:27017/unikart-pro';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to DB. Creating temp user...');
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    await User.create({
      name: 'Test Student',
      email: '12345678@student.annauniv.edu',
      registerNumber: '12345678',
      phone: '9999999999',
      password: hashedPassword,
      isVerified: true // Bypassing OTP
    });

    console.log('Temp user created successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

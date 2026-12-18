const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://127.0.0.1:27017/unikart-pro';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to DB. Clearing users...');
    await mongoose.connection.db.dropDatabase();
    console.log('Database dropped successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

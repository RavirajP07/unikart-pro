const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    registerNumber: { type: String, required: true, unique: true },
    email: { 
      type: String, 
      required: true, 
      unique: true,
      match: [/^[0-9]+@student\.annauniv\.edu$/, 'Must be a valid Anna University email']
    },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    
    // EDGE CASE HANDLING FIELDS
    strikes: { type: Number, default: 0 }, 
    isBanned: { type: Boolean, default: false },
    activeOrdersCount: { type: Number, default: 0 },
    
    // OTP VERIFICATION
    isVerified: { type: Boolean, default: false },
    emailOtp: { type: String, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

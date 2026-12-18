const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    itemDetails: { type: String, required: true },
    storeName: { type: String, enum: ['Gurunath', 'Kotturpuram Juice', 'Other'], required: true },
    estimatedPrice: { type: Number, required: true },
    tip: { type: Number, required: true },
    deliveryLocation: { type: String, default: 'Main Hostel Gate' },
    
    // THE PRO WORKFLOW FIELDS
    status: {
      type: String,
      enum: [
        'Pending',            // Posted by customer, waiting for someone
        'Accepted',           // Buyer accepted, heading to store
        'Awaiting Payment',   // Buyer uploaded QR, waiting for customer
        'Item Bought',        // Customer paid, buyer has item
        'Arrived at Hostel',  // Buyer is outside, 10-min timer starts
        'Delivered',          // OTP verified
        'Cancelled'           // Something went wrong
      ],
      default: 'Pending'
    },
    
    // SECURITY & EDGE CASE FIELDS
    qrCodeUrl: { type: String, default: null }, // Uploaded via Cloudinary
    itemPhotoUrl: { type: String, default: null }, // Photo proof of right item
    deliveryOtp: { type: String, required: true }, // 4-digit PIN generated on creation
    
    // TIMEOUTS
    acceptedAt: { type: Date, default: Date.now },
    paymentDeadline: { type: Date }, // If customer doesn't pay in 5 mins
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

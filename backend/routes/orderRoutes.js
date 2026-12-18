const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  createRequest,
  getPendingRequests,
  getMyRequests,
  getMyDeliveries,
  acceptRequest,
  cancelRequest,
  uploadQrCode,
  confirmPayment,
  markArrived,
  completeDelivery
} = require('../controllers/orderController');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

const protect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized' });
      }
      if (req.user.isBanned) {
        return res.status(403).json({ message: 'Account is banned' });
      }
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    return res.status(401).json({ message: 'No token provided' });
  }
};

router.post('/create', protect, createRequest);
router.get('/pending', protect, getPendingRequests);
router.get('/my-requests', protect, getMyRequests);
router.get('/my-deliveries', protect, getMyDeliveries);
router.post('/:orderId/accept', protect, acceptRequest);
router.post('/:orderId/cancel', protect, cancelRequest);
router.post('/:orderId/upload-qr', protect, uploadQrCode);
router.post('/:orderId/confirm-payment', protect, confirmPayment);
router.post('/:orderId/arrived', protect, markArrived);
router.post('/:orderId/complete', protect, completeDelivery);

module.exports = router;

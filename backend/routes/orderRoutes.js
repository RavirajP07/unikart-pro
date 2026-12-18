const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createRequest, getPendingRequests, getMyDeliveries, acceptRequest, completeDelivery } = require('../controllers/orderController');

const protect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, 'secret_key');
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    res.status(401).json({ message: 'No token provided' });
  }
};

router.post('/create', protect, createRequest);
router.get('/pending', protect, getPendingRequests);
router.get('/my-deliveries', protect, getMyDeliveries);
router.post('/:orderId/accept', protect, acceptRequest);
router.post('/:orderId/complete', protect, completeDelivery);

module.exports = router;

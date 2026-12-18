const Order = require('../models/Order');
const User = require('../models/User');

const generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

exports.createRequest = async (req, res) => {
  try {
    const { itemDetails, storeName, estimatedPrice, tip } = req.body;
    const newOrder = await Order.create({
      customer: req.user.id,
      itemDetails,
      storeName,
      estimatedPrice,
      tip,
      status: 'Pending',
      deliveryOtp: generateOtp()
    });
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPendingRequests = async (req, res) => {
  try {
    const pendingOrders = await Order.find({ status: 'Pending' }).populate('customer', 'name');
    res.status(200).json(pendingOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.id, status: { $ne: 'Delivered' } }).populate('customer', 'name phone');
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const buyerId = req.user.id;

    const order = await Order.findById(orderId);
    if (!order || order.status !== 'Pending') {
      return res.status(400).json({ message: 'Order is no longer available' });
    }
    if (order.customer.toString() === buyerId) {
      return res.status(400).json({ message: 'You cannot deliver your own request' });
    }

    const activeOrders = await Order.countDocuments({ buyer: buyerId, status: { $ne: 'Delivered' } });
    if (activeOrders >= 2) return res.status(403).json({ message: 'Limit 2 active deliveries.' });

    order.buyer = buyerId;
    order.status = 'Accepted';
    order.acceptedAt = Date.now();
    await order.save();

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.completeDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { otp } = req.body;
    const order = await Order.findById(orderId);
    
    if (order.deliveryOtp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    order.status = 'Delivered';
    await order.save();
    res.status(200).json({ message: 'Delivery completed!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

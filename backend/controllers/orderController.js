const Order = require('../models/Order');

const generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

const emitOrderUpdate = (req, orderId, status) => {
  const io = req.app.get('io');
  if (io) {
    io.emit('orders:updated', { orderId, status });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const { itemDetails, storeName, estimatedPrice, tip, deliveryLocation } = req.body;

    const parsedPrice = Number(estimatedPrice);
    const parsedTip = Number(tip);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ message: 'estimatedPrice must be greater than 0' });
    }
    if (!Number.isFinite(parsedTip) || parsedTip < 0) {
      return res.status(400).json({ message: 'tip must be 0 or greater' });
    }

    const location =
      typeof deliveryLocation === 'string' && deliveryLocation.trim()
        ? deliveryLocation.trim()
        : 'Main Hostel Gate';

    const newOrder = await Order.create({
      customer: req.user.id,
      itemDetails,
      storeName,
      estimatedPrice: parsedPrice,
      tip: parsedTip,
      deliveryLocation: location,
      status: 'Pending',
      deliveryOtp: generateOtp()
    });

    emitOrderUpdate(req, newOrder._id, newOrder.status);
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPendingRequests = async (req, res) => {
  try {
    const { store, search, sort } = req.query;
    const query = { status: 'Pending' };

    if (store && store !== 'All') {
      query.storeName = store;
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      query.$or = [{ itemDetails: regex }, { deliveryLocation: regex }];
    }

    const sortOption = sort === 'tip_desc' ? { tip: -1, createdAt: -1 } : { createdAt: -1 };

    const pendingOrders = await Order.find(query)
      .sort(sortOption)
      .populate('customer', 'name strikes');

    res.status(200).json(pendingOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.id })
      .sort({ createdAt: -1 })
      .populate('buyer', 'name phone');

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({
      buyer: req.user.id,
      status: { $nin: ['Delivered', 'Cancelled'] }
    })
      .sort({ createdAt: -1 })
      .populate('customer', 'name phone strikes');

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

    const activeOrders = await Order.countDocuments({
      buyer: buyerId,
      status: { $nin: ['Delivered', 'Cancelled'] }
    });
    if (activeOrders >= 2) {
      return res.status(403).json({ message: 'Limit 2 active deliveries.' });
    }

    order.buyer = buyerId;
    order.status = 'Accepted';
    order.acceptedAt = Date.now();
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the customer can cancel this request' });
    }
    if (order.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled' });
    }

    order.status = 'Cancelled';
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.uploadQrCode = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { qrCodeUrl } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (!order.buyer || order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the assigned buyer can upload QR code' });
    }
    if (order.status !== 'Accepted') {
      return res.status(400).json({ message: 'QR code can only be uploaded when order is Accepted' });
    }
    if (!qrCodeUrl || typeof qrCodeUrl !== 'string' || !qrCodeUrl.trim()) {
      return res.status(400).json({ message: 'qrCodeUrl is required' });
    }

    order.qrCodeUrl = qrCodeUrl.trim();
    order.status = 'Awaiting Payment';
    order.paymentDeadline = new Date(Date.now() + 5 * 60 * 1000);
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the customer can confirm payment' });
    }
    if (order.status !== 'Awaiting Payment') {
      return res.status(400).json({ message: 'Order is not awaiting payment' });
    }

    order.status = 'Item Bought';
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markArrived = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (!order.buyer || order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the assigned buyer can mark arrival' });
    }
    if (order.status !== 'Item Bought' && order.status !== 'Accepted') {
      return res.status(400).json({ message: 'Order cannot be marked arrived from current status' });
    }

    order.status = 'Arrived at Hostel';
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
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

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (!order.buyer || order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the assigned buyer can complete delivery' });
    }
    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return res.status(400).json({ message: 'Order is already closed' });
    }
    if (order.deliveryOtp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    order.status = 'Delivered';
    order.completedAt = new Date();
    await order.save();

    emitOrderUpdate(req, order._id, order.status);
    res.status(200).json({ message: 'Delivery completed!', order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Order = require('../models/Order');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

// Helper to generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

async function sendOtpEmail({ email, name, emailOtp }) {
  if (!process.env.BREVO_API_KEY && (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
    const err = new Error('Email service is not configured on the server. Please add BREVO_API_KEY or EMAIL_USER and EMAIL_PASS.');
    err.statusCode = 503;
    throw err;
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #4f46e5;">Welcome to UniKart, ${name}!</h2>
      <p>Please use the following 6-digit OTP to verify your student email:</p>
      <h1 style="letter-spacing: 5px; background: #f4f4f5; padding: 10px; border-radius: 5px; display: inline-block;">${emailOtp}</h1>
      <p>This OTP is required to activate your account.</p>
    </div>
  `;

  if (process.env.BREVO_API_KEY) {
    const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'UniKart', email: process.env.EMAIL_USER },
        to: [{ email, name }],
        subject: `UniKart Verification Code: ${emailOtp}`,
        textContent: `Welcome to UniKart, ${name}! Your 6-digit verification OTP is: ${emailOtp}`,
        htmlContent
      })
    });
    if (!brevoRes.ok) {
      const errBody = await brevoRes.text();
      throw new Error(`Brevo API ${brevoRes.status}: ${errBody}`);
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: `"UniKart" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `UniKart Verification Code: ${emailOtp}`,
    html: htmlContent
  });
}

// Auth middleware for protected auth routes
const protectAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return res.status(401).json({ message: 'Not authorized' });
      if (user.isBanned) return res.status(403).json({ message: 'Account is banned' });
      req.user = user;
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  }
  return res.status(401).json({ message: 'No token provided' });
};

router.post('/register', async (req, res) => {
  let createdUserId = null;
  try {
    const { name, email, password, phone } = req.body;
    const registerNumber = email.split('@')[0];

    if (!process.env.BREVO_API_KEY && (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
      return res.status(503).json({
        error: 'Email service is not configured on the server. Please add BREVO_API_KEY (recommended on Render) or EMAIL_USER and EMAIL_PASS.'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const emailOtp = generateOtp();

    let user = existingUser;
    if (user) {
      user.name = name;
      user.phone = phone;
      user.password = hashedPassword;
      user.emailOtp = emailOtp;
      await user.save();
    } else {
      user = await User.create({
        name, email, registerNumber, password: hashedPassword, phone, emailOtp, isVerified: false
      });
      createdUserId = user._id;
    }

    try {
      await sendOtpEmail({ email, name, emailOtp });
    } catch (mailErr) {
      console.error('SMTP sendMail error:', mailErr);
      if (createdUserId) {
        await User.deleteOne({ _id: createdUserId });
      }
      const status = mailErr.statusCode || 502;
      return res.status(status).json({ error: `Failed to send OTP email: ${mailErr.message}` });
    }
    console.log(`Real Email successfully sent to ${email}`);

    res.status(201).json({ message: 'Registration initiated. OTP sent to your email!', email: user.email });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.isVerified) return res.status(400).json({ error: 'User is already verified' });

    const emailOtp = generateOtp();
    user.emailOtp = emailOtp;
    await user.save();

    await sendOtpEmail({ email: user.email, name: user.name, emailOtp });
    console.log(`Real Email OTP resent to ${email}`);

    res.status(200).json({ message: 'A new OTP has been sent to your email!' });
  } catch (error) {
    console.error('Resend OTP error:', error);
    const status = error.statusCode || 502;
    res.status(status).json({ error: error.message });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.isVerified) return res.status(400).json({ error: 'User is already verified' });
    if (user.emailOtp !== otp) return res.status(400).json({ error: 'Invalid OTP' });

    user.isVerified = true;
    user.emailOtp = null; // Clear OTP after success
    await user.save();

    res.status(200).json({ message: 'Account verified successfully! You can now login.' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    if (user.isBanned) return res.status(403).json({ message: 'Your account has been banned' });
    if (!user.isVerified) return res.status(401).json({ message: 'Please verify your email OTP before logging in' });

    if (await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
      res.json({ _id: user._id, name: user.name, email: user.email, token });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/me', protectAuth, async (req, res) => {
  try {
    const user = req.user;
    const [deliveryStats, postedOrdersCount] = await Promise.all([
      Order.aggregate([
        { $match: { buyer: user._id, status: 'Delivered' } },
        { $group: { _id: null, completedDeliveries: { $sum: 1 }, totalTipsEarned: { $sum: '$tip' } } }
      ]),
      Order.countDocuments({ customer: user._id })
    ]);

    const stats = deliveryStats[0] || { completedDeliveries: 0, totalTipsEarned: 0 };

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      registerNumber: user.registerNumber,
      phone: user.phone,
      strikes: user.strikes,
      isBanned: user.isBanned,
      activeOrdersCount: user.activeOrdersCount,
      createdAt: user.createdAt,
      completedDeliveries: stats.completedDeliveries,
      totalTipsEarned: stats.totalTipsEarned,
      postedOrdersCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

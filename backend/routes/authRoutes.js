const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// Helper to generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const registerNumber = email.split('@')[0];
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ error: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const emailOtp = generateOtp();

    const user = await User.create({ 
      name, email, registerNumber, password: hashedPassword, phone, emailOtp, isVerified: false 
    });

    // --- REAL EMAIL SENDING LOGIC ---
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_PASS  // Your Gmail App Password
      }
    });

    const mailOptions = {
      from: `"UniKart Pro" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify your UniKart Account',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #fc8019;">Welcome to UniKart, ${name}!</h2>
          <p>Please use the following 6-digit OTP to verify your student email:</p>
          <h1 style="letter-spacing: 5px; background: #f4f4f5; padding: 10px; border-radius: 5px; display: inline-block;">${emailOtp}</h1>
          <p>This OTP is required to activate your account.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Real Email successfully sent to ${email}`);

    res.status(201).json({ message: 'Registration initiated. OTP sent to your email!', email: user.email });
  } catch (error) {
    res.status(400).json({ error: error.message });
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
    if (!user.isVerified) return res.status(401).json({ message: 'Please verify your email OTP before logging in' });

    if (await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user._id }, 'secret_key', { expiresIn: '30d' });
      res.json({ _id: user._id, name: user.name, email: user.email, token });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;

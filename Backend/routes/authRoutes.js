const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        // --- Input Validation ---
        if (!name || !email || !password || !confirmPassword) {
            return res.status(400).json({ success: false, message: 'All fields are required.' });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
        }

        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match.' });
        }

        // --- Duplicate Email Check ---
        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }

        // --- Create User (password hashed via pre-save hook in model) ---
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful! You can now log in.',
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error('Register Error:', error);
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// @route   POST /api/auth/login
// @desc    Log in a user and start a session
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- Input Validation ---
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        // --- Find User ---
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        // --- Verify Password ---
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        // --- Create Session ---
        req.session.userId = user._id.toString();
        req.session.userName = user.name;
        req.session.userEmail = user.email;

        res.status(200).json({
            success: true,
            message: 'Login successful!',
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// @route   POST /api/auth/logout
// @desc    Destroy session and log out user
// @access  Private
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Could not log out. Please try again.' });
        }
        res.clearCookie('taskmanager.sid');
        res.status(200).json({ success: true, message: 'Logged out successfully.' });
    });
});

// @route   GET /api/auth/me
// @desc    Get current session user info
// @access  Private
router.get('/me', (req, res) => {
    if (req.session && req.session.userId) {
        res.status(200).json({
            success: true,
            user: {
                id: req.session.userId,
                name: req.session.userName,
                email: req.session.userEmail,
            },
        });
    } else {
        res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
});

module.exports = router;

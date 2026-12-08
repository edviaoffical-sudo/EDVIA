
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const router = express.Router();

// Gmail email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// STUDENT / INSTRUCTOR REGISTRATION
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide name, email and password'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        const selectedRole = role || 'student';

        if (!['student', 'instructor'].includes(selectedRole)) {
            return res.status(400).json({
                message: 'Invalid role selected'
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: selectedRole
        });

        const token = jwt.sign(
            {
                id: newUser._id,
                role: newUser.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({
            message: 'Registration failed'
        });
    }
});


// USER LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            message: 'Login failed'
        });
    }
});


// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Please provide your email address'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        // Same response whether account exists or not
        const successMessage =
            'If an account exists with this email, a password reset link will be sent.';

        if (!user) {
            return res.status(200).json({
                message: successMessage
            });
        }

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Store only the hashed token
        user.passwordResetToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Token expires in 15 minutes
        user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const frontendUrl =
            process.env.FRONTEND_URL || 'http://localhost:5173';

        const resetLink =
            `${frontendUrl}/reset-password/${resetToken}`;

        try {
            await transporter.sendMail({
                from: `"EDVIA Support" <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: 'EDVIA Password Reset',
                html: `
                    <div style="font-family: Arial; padding: 25px;">
                        <h2>EDVIA Password Reset</h2>
                        <p>Hello ${user.name},</p>
                        <p>We received a request to reset your EDVIA password.</p>
                        <p>Click the button below to create a new password.</p>
                        <a href="${resetLink}"
                           style="background:#5145b5;color:white;
                           padding:12px 20px;text-decoration:none;
                           border-radius:6px;display:inline-block;">
                           Reset Password
                        </a>
                        <p>This link expires in 15 minutes.</p>
                        <p>If you did not request this, ignore this email.</p>
                        <p>EDVIA Team</p>
                    </div>
                `
            });
        } catch (emailError) {
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            message: successMessage
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({
            message: 'Unable to process password reset request'
        });
    }
});


// RESET PASSWORD
router.post('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired password reset link'
            });
        }

        user.password = await bcrypt.hash(password, 10);

        // Remove reset token after successful password change
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: 'Password reset successful. Please log in with your new password.'
        });

    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({
            message: 'Password reset failed'
        });
    }
});

module.exports = router;

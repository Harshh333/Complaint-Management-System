const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const isProd = process.env.NODE_ENV === 'production';

async function registerUser(req, res) {
    try {
        const { name, password, email, rollNo, branch } = req.body;

        // Validation
        if (!name || !password || !email || !rollNo || !branch) {
            return res.status(400).json({
                message: "All fields are required"
            }); 
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }
        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                message: "Invalid input"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await userModel.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'student',
            rollNo: rollNo.trim(),
            branch: branch.trim()
        });

        // Never return password
        const safeUser = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            rollNo: user.rollNo,
            branch: user.branch
        };

        return res.status(201).json({
            message: "Registration successful",
            user: safeUser
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
}

async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const user = await userModel
            .findOne({ email: normalizedEmail })
            .select('+password');

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );
        res.cookie('token', token, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? 'none' : 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });
        const safeUser = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            rollNo: user.rollNo,
            branch: user.branch
        };
        return res.status(200).json({
            message: "Login successful",
            user: safeUser
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
}

async function getMe(req, res) {
    try {
        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function logoutUser(req, res) {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? 'none' : 'lax'
        });

        return res.status(200).json({
            message: "Logout successful"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Logout failed"
        });
    }
}

module.exports = { registerUser, loginUser, getMe, logoutUser };

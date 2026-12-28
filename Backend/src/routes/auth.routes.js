
const express = require('express');

const authController = require('../controllers/auth.Controller');

const { protect } = require('../middleware/auth.Middleware');

const router = express.Router();

router.post('/register', authController.registerUser);

router.post('/login', authController.loginUser);

router.get('/me', protect, authController.getMe);

router.post('/logout', authController.logoutUser);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    loginAdmin,
    getCurrentUser,
    logout,
} = require('../controllers/authController');
const { updateProfile, getProfile } = require('../controllers/userController');
const { authenticateUser } = require('../middleware/auth');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logout);

// Protected routes
router.get('/me', authenticateUser, getCurrentUser);
router.get('/profile', authenticateUser, getProfile);
router.put('/profile', authenticateUser, updateProfile);

// Admin routes
router.post('/admin/login', loginAdmin);

module.exports = router;

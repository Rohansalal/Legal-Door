const express = require('express');
const router = express.Router();
const {
    getUserDashboard,
    getAdminDashboard,
} = require('../controllers/dashboardController');
const { authenticateUser, authenticateAdmin } = require('../middleware/auth');

// User dashboard
router.get('/user', authenticateUser, getUserDashboard);

// Admin dashboard
router.get('/admin', authenticateAdmin, getAdminDashboard);

module.exports = router;

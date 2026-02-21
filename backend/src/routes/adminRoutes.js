const express = require('express');
const router = express.Router();
const {
    // Categories
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    // Services
    getAllServicesAdmin,
    createServiceAdmin,
    updateServiceAdmin,
    deleteServiceAdmin,
    getServicePlans,
    updateServicePlan,
    // Users
    getAllUsers,
    getUserById,
    deleteUser,
    // Stats
    getAdminStats,
    getGrowthAnalytics,
    getServicesAnalytics,
    getRevenueAnalytics,
    verifyAdmin,
    updateServicePlansBulk,
    getAdminProfile,
    updateAdminProfile,
} = require('../controllers/adminController');
const { authenticateAdmin } = require('../middleware/auth');

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================================
// DASHBOARD & ANALYTICS ROUTES
// ============================================
router.get('/dashboard/stats', getAdminStats); // Match frontend expectation
router.get('/stats', getAdminStats); // Keep for backward compatibility
router.get('/analytics/growth', getGrowthAnalytics);
router.get('/analytics/services', getServicesAnalytics);
router.get('/analytics/revenue', getRevenueAnalytics);

// ============================================
// AUTH VERIFICATION
// ============================================
router.get('/verify-token', verifyAdmin);
router.post('/verify-token', verifyAdmin); // Support POST just in case

// ============================================
// PROFILE ROUTES
// ============================================
router.get('/profile', getAdminProfile);
router.put('/profile', updateAdminProfile);

// ============================================
// CATEGORY ROUTES
// ============================================
router.get('/categories', getAllCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// ============================================
// SERVICE ROUTES
// ============================================
router.get('/services', getAllServicesAdmin);
router.post('/services', createServiceAdmin);
router.put('/services/:id', updateServiceAdmin);
router.delete('/services/:id', deleteServiceAdmin);

// Service Plans
router.get('/services/:serviceId/plans', getServicePlans);
router.put('/services/:serviceId/plans', updateServicePlansBulk); // Bulk update
router.put('/plans/:id', updateServicePlan); // Single update (keeping for backward compatibility)

// ============================================
// USER ROUTES
// ============================================
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.delete('/users/:id', deleteUser);

module.exports = router;

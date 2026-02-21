const express = require('express');
const router = express.Router();
const {
    getAllCategoriesWithServices,
    getAllServices,
    getServiceById,
    getServiceBySlug,
    getServicesByCategorySlug,
    getMyServices,
    selectService,
    getServicePlans,
    deleteUserService,
} = require('../controllers/serviceController');
const { authenticateUser } = require('../middleware/auth');

// Public routes
router.get('/categories', getAllCategoriesWithServices);
router.get('/', getAllServices);
router.get('/:id/plans', getServicePlans); // Get plans for a service (public)

// Protected routes
router.get('/my-services', authenticateUser, getMyServices);
router.post('/select', authenticateUser, selectService);
router.delete('/my-services/:id', authenticateUser, deleteUserService);

// Public dynamic routes
router.get('/slug/:slug', getServiceBySlug);
router.get('/category/:slug', getServicesByCategorySlug);
router.get('/:id', getServiceById);

module.exports = router;

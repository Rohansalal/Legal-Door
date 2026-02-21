const express = require('express');
const router = express.Router();
const {
    createOrder,
    verifyPayment,
    getUserPayments,
    getPaymentById,
    getAllPayments,
    getPaymentMethods,
    createPaymentForOrder,
    createManualPayment,
    verifyManualPayment
} = require('../controllers/paymentController');
const { authenticateUser, authenticateAdmin } = require('../middleware/auth');
const { upload } = require('../controllers/documentController'); // Reuse upload config

// User routes
router.get('/methods', authenticateUser, getPaymentMethods);
router.post('/create-order', authenticateUser, createOrder);
router.post('/create-order-payment', authenticateUser, createPaymentForOrder);
router.post('/manual-payment', authenticateUser, upload.single('file'), createManualPayment); // New Route
router.post('/verify', authenticateUser, verifyPayment);
router.get('/my-payments', authenticateUser, getUserPayments);
router.get('/:id', authenticateUser, getPaymentById);

// Admin routes
router.get('/', authenticateAdmin, getAllPayments);
router.post('/verify-manual', authenticateAdmin, verifyManualPayment);

module.exports = router;

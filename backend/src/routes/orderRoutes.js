
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const orderController = require('../controllers/orderController');
const { authenticateUser } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateUser);

router.post('/create', orderController.createOrder); // Init order from plan
router.get('/my-orders', orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);

// Order Flow Routes
router.post('/:id/documents', upload.single('document'), orderController.uploadOrderDocument);
router.post('/:id/requirements', orderController.submitRequirements);

module.exports = router;

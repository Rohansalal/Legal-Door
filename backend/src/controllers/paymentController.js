const prisma = require('../config/database');
const paymentService = require('../services/paymentService');

// Get active payment methods
const getPaymentMethods = async (req, res, next) => {
    try {
        const methods = paymentService.getActiveMethods();
        res.json(methods);
    } catch (error) {
        next(error);
    }
};

// Create payment order
const createOrder = async (req, res, next) => {
    try {
        const { serviceId, amount, provider = 'razorpay' } = req.body;
        const userId = req.user.userId;

        // Validation
        if (!serviceId) {
            return res.status(400).json({ error: 'Service ID is required' });
        }

        // Fetch Service details to get the authoritative price
        const service = await prisma.service.findUnique({
            where: { id: parseInt(serviceId) },
        });

        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        // Use price from DB. 
        // Note: If you have plans, logic would be needed here to select the plan price.
        // For now, defaulting to service.price.
        const finalAmount = service.price;

        if (!finalAmount) {
            return res.status(400).json({ error: 'Service price not available' });
        }

        // Create Order via Payment Service
        let paymentData;
        try {
            paymentData = await paymentService.createOrder(provider, {
                amount: finalAmount,
                receipt: `receipt_${Date.now()}_${userId}`
            });
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }

        // Create payment record in DB
        const payment = await prisma.payment.create({
            data: {
                userId,
                serviceId: parseInt(serviceId),
                amount: parseFloat(finalAmount),
                currency: 'INR',
                status: 'CREATED',
                orderId: paymentData.orderId,
            },
        });

        res.status(201).json({
            message: 'Order created successfully',
            payment,
            ...paymentData
        });
    } catch (error) {
        next(error);
    }
};

// Verify payment
const verifyPayment = async (req, res, next) => {
    try {
        const { paymentId, orderId, signature, provider = 'razorpay' } = req.body;
        const userId = req.user.userId;

        // Validation
        if (!paymentId || !orderId) {
            return res.status(400).json({ error: 'Payment ID and Order ID are required' });
        }

        // Find payment record
        const payment = await prisma.payment.findFirst({
            where: {
                orderId,
                userId,
            },
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        // Verify signature via Service
        const isValid = paymentService.verifySignature(provider, {
            orderId,
            paymentId,
            signature
        });

        if (!isValid) {
            await prisma.payment.update({
                where: { id: payment.id },
                data: { status: 'FAILED' },
            });
            return res.status(400).json({ error: 'Invalid payment signature' });
        }

        // Update payment status
        const updatedPayment = await prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: 'SUCCESS',
                paymentId,
            },
        });

        res.json({
            message: 'Payment verified successfully',
            payment: updatedPayment,
        });
    } catch (error) {
        next(error);
    }
};

// Get user payments
const getUserPayments = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const payments = await prisma.payment.findMany({
            where: { userId },
            include: {
                service: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            payments,
            count: payments.length,
        });
    } catch (error) {
        next(error);
    }
};

// Get payment by ID
const getPaymentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const payment = await prisma.payment.findFirst({
            where: {
                id: parseInt(id),
                userId,
            },
            include: {
                service: true,
            },
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        res.json({ payment });
    } catch (error) {
        next(error);
    }
};

// Get all payments (Admin only)
const getAllPayments = async (req, res, next) => {
    try {
        const payments = await prisma.payment.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                service: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            payments,
            count: payments.length,
        });
    } catch (error) {
        next(error);
    }
};

// Create manual payment (QR / Pay Later)
const createManualPayment = async (req, res, next) => {
    try {
        const { orderId, method } = req.body;
        const userId = req.user.userId;
        const proofFile = req.file;

        if (!orderId) {
            return res.status(400).json({ error: 'Order ID is required' });
        }

        // Fetch Order
        const order = await prisma.order.findUnique({
            where: { id: parseInt(orderId) }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        if (order.userId !== userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Handle Pay Later
        if (method === 'PAY_LATER') {
            await prisma.payment.create({
                data: {
                    userId,
                    orderRefId: order.id,
                    amount: parseFloat(order.totalAmount),
                    currency: 'INR',
                    status: 'PENDING', // Used to be PENDING_PAYMENT, but schema default CREATED. Let's use PENDING.
                    paymentId: 'PAY_LATER_' + Date.now(),
                }
            });

            // Update order status if not already
            await prisma.order.update({
                where: { id: order.id },
                data: { status: 'PENDING_PAYMENT' } // Using Order Status enum/string
            });

            return res.json({ message: 'Order set to Pay Later' });
        }

        // Handle QR / Manual Upload
        if (method === 'MANUAL_QR') {
            if (!proofFile) {
                return res.status(400).json({ error: 'Payment proof is required' });
            }

            const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
            const uploadRoot = isLambda ? '/tmp/uploads/documents' : path.join(__dirname, '../../uploads/documents');
            const proofUrl = `/uploads/documents/user_${userId}/${proofFile.filename}`;

            // Ensure directory exists - though Multer usually handles this, we map logical URL
            // The file is already physically saved by Multer middleware based on isLambda check.

            await prisma.payment.create({
                data: {
                    userId,
                    orderRefId: order.id,
                    amount: parseFloat(order.totalAmount),
                    currency: 'INR',
                    status: 'PENDING_VERIFICATION', // Custom status for admin to verify
                    paymentId: 'MANUAL_' + Date.now(),
                    paymentProof: proofUrl
                }
            });

            // Update order status
            await prisma.order.update({
                where: { id: order.id },
                data: { status: 'PROCESSING' } // Or VERIFYING
            });

            return res.json({ message: 'Payment submitted for verification', proofUrl });
        }

        res.status(400).json({ error: 'Invalid payment method' });

    } catch (error) {
        next(error);
    }
};

// Create payment for an existing Order (New Flow)
const createPaymentForOrder = async (req, res, next) => {
    try {
        const { orderId, provider = 'razorpay' } = req.body;
        const userId = req.user.userId;

        if (!orderId) {
            return res.status(400).json({ error: 'Order ID is required' });
        }

        // Fetch Order
        const order = await prisma.order.findUnique({
            where: { id: parseInt(orderId) }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        if (order.userId !== userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Create Order via Payment Service
        let paymentData;
        try {
            paymentData = await paymentService.createOrder(provider, {
                amount: order.totalAmount, // Use decimal from DB
                receipt: `receipt_${Date.now()}_${userId}_${order.orderNumber}`
            });
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }

        // Create Payment Record linked to OrderRef
        const payment = await prisma.payment.create({
            data: {
                userId,
                serviceId: null, // Service is linked via OrderItems now
                orderRefId: order.id,
                amount: parseFloat(order.totalAmount),
                currency: 'INR',
                status: 'CREATED',
                orderId: paymentData.orderId, // Razorpay Order ID
            },
        });

        res.status(201).json({
            message: 'Payment initiated successfully',
            payment,
            ...paymentData
        });

    } catch (error) {
        next(error);
    }
};

// ... existing createOrder ...

// Verify manual payment (Admin)
const verifyManualPayment = async (req, res, next) => {
    try {
        const { paymentId, status } = req.body;

        if (!paymentId || !status) {
            return res.status(400).json({ error: 'Payment ID and Status are required' });
        }

        const payment = await prisma.payment.findUnique({
            where: { id: parseInt(paymentId) },
            include: { orderRef: true }
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        const newStatus = status === 'APPROVE' ? 'SUCCESS' : 'FAILED';

        // Update Payment
        await prisma.payment.update({
            where: { id: payment.id },
            data: { status: newStatus }
        });

        // Update Order if Approved
        if (newStatus === 'SUCCESS' && payment.orderRefId) {
            await prisma.order.update({
                where: { id: payment.orderRefId },
                data: { status: 'ACTIVE' } // Set to ACTIVE so user sees it as assumed verified/started
            });
        }

        res.json({ message: `Payment ${newStatus.toLowerCase()}` });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    createPaymentForOrder,
    verifyPayment,
    getUserPayments,
    getPaymentById,
    getAllPayments,
    getPaymentMethods,
    createManualPayment,
    verifyManualPayment // Export new function
};

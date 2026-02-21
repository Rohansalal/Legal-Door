
const prisma = require('../config/database');

// Create a new order (Initiate Plan Selection)
const createOrder = async (req, res, next) => {
    try {
        const { serviceId, planId, notes } = req.body;
        const userId = req.user.userId;

        if (!serviceId || !planId) {
            return res.status(400).json({ error: 'Service ID and Plan ID are required' });
        }

        // 1. Fetch Plan details
        const plan = await prisma.servicePlan.findUnique({
            where: { id: parseInt(planId) },
            include: { service: true }
        });

        if (!plan) {
            return res.status(404).json({ error: 'Plan not found' });
        }

        if (plan.serviceId !== parseInt(serviceId)) {
            return res.status(400).json({ error: 'Plan does not belong to this service' });
        }

        // 2. Calculate Total Amount
        const totalAmount = plan.discountedPrice || plan.price;

        // 3. Create Order
        const order = await prisma.order.create({
            data: {
                userId,
                orderNumber: `ORD-${Date.now()}-${userId}`, // Simple generator
                totalAmount,
                status: 'PENDING_DOCUMENT',
                notes,
                items: {
                    create: {
                        serviceId: parseInt(serviceId),
                        planId: parseInt(planId),
                        serviceName: plan.service.name,
                        planType: plan.planType,
                        price: totalAmount
                    }
                }
            },
            include: {
                items: true
            }
        });

        res.status(201).json({
            message: 'Order initiated successfully',
            order
        });

    } catch (error) {
        next(error);
    }
};

// Get Order Details
const getOrderById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const order = await prisma.order.findUnique({
            where: { id: parseInt(id) },
            include: {
                items: { include: { service: true, plan: { include: { scopes: true } } } },
                documents: true,
                payments: true
            }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // Security check
        if (order.userId !== userId && req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json({ order });

    } catch (error) {
        next(error);
    }
};

// Get User Orders
const getUserOrders = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const orders = await prisma.order.findMany({
            where: { userId },
            include: {
                items: { include: { service: true, plan: true } },
                payments: true
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ orders });

    } catch (error) {
        next(error);
    }
};

// Upload Document for Order
const uploadOrderDocument = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Verify order exists and belongs to user
        const order = await prisma.order.findUnique({
            where: { id: parseInt(id) }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        if (order.userId !== userId && req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Save Document Record
        const document = await prisma.document.create({
            data: {
                userId,
                orderId: parseInt(id),
                fileName: file.originalname,
                fileType: file.mimetype,
                filePath: `/uploads/${file.filename}`
            }
        });

        res.status(201).json({
            message: 'Document uploaded successfully',
            document
        });

    } catch (error) {
        next(error);
    }
};

// Submit Requirements
const submitRequirements = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const { requirements } = req.body; // Expect JSON object

        // Verify order
        const order = await prisma.order.findUnique({
            where: { id: parseInt(id) }
        });

        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.userId !== userId) return res.status(403).json({ error: 'Access denied' });

        // Update Order with Requirements (in notes) and status
        // We will append to existing notes or replace if specific format
        const updatedNotes = JSON.stringify(requirements);

        const updatedOrder = await prisma.order.update({
            where: { id: parseInt(id) },
            data: {
                notes: updatedNotes,
                status: 'UNDER_REVIEW'
            }
        });

        res.json({
            message: 'Requirements submitted successfully',
            order: updatedOrder
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    getOrderById,
    getUserOrders,
    uploadOrderDocument,
    submitRequirements
};

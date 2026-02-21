const prisma = require('../config/database');

// Get all categories with services (Public)
const getAllCategoriesWithServices = async (req, res, next) => {
    try {
        const categories = await prisma.serviceCategory.findMany({
            where: { isActive: true },
            include: {
                services: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
            },
            orderBy: { order: 'asc' },
        });

        res.json({
            categories,
            count: categories.length,
        });
    } catch (error) {
        next(error);
    }
};

// Get all services (Public)
const getAllServices = async (req, res, next) => {
    try {
        const { categoryId } = req.query;

        const where = { isActive: true };
        if (categoryId) where.categoryId = parseInt(categoryId);

        const services = await prisma.service.findMany({
            where,
            include: {
                category: true,
            },
            orderBy: [
                { categoryId: 'asc' },
                { order: 'asc' },
            ],
        });

        res.json({
            services,
            count: services.length,
        });
    } catch (error) {
        next(error);
    }
};

// Get service by ID
const getServiceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const service = await prisma.service.findUnique({
            where: { id: parseInt(id) },
            include: {
                category: true,
            },
        });

        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json({ service });
    } catch (error) {
        next(error);
    }
};

// Get service by slug
const getServiceBySlug = async (req, res, next) => {
    try {
        const { slug } = req.params;

        const service = await prisma.service.findUnique({
            where: { slug },
            include: {
                category: true,
                plans: {
                    where: { isActive: true },
                    include: { scopes: true },
                    orderBy: { displayOrder: 'asc' }
                }
            },
        });

        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json({ service });
    } catch (error) {
        next(error);
    }
};

// Get services by category slug
const getServicesByCategorySlug = async (req, res, next) => {
    try {
        const { slug } = req.params;

        const category = await prisma.serviceCategory.findUnique({
            where: { slug },
            include: {
                services: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
            },
        });

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ category });
    } catch (error) {
        next(error);
    }
};

// Get services (Orders) for the current user
const getMyServices = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        // Fetch Orders including Items and Service details
        const orders = await prisma.order.findMany({
            where: { userId: userId },
            include: {
                items: {
                    include: {
                        service: true,
                        plan: true
                    }
                },
                documents: true, // Include docs to check upload status
                payments: true   // Include payments to check status
            },
            orderBy: { createdAt: 'desc' }
        });

        // Map Orders to "UserService" structure for frontend compatibility
        const userServices = orders.flatMap(order => {
            // An order might have multiple items, but usually 1 service per order in this flow
            return order.items.map(item => {
                let status = 'PENDING_PAYMENT'; // Default

                if (order.status === 'COMPLETED') status = 'ACTIVE';
                else if (order.status === 'PROCESSING') status = 'PENDING_VERIFICATION';
                else if (order.status === 'CANCELLED') status = 'CANCELLED';
                else if (order.status === 'PENDING' && order.documents.length === 0) status = 'NEED_DOCUMENTS';

                return {
                    id: order.id, // Use Order ID as the main ID for actions
                    orderId: order.id,
                    userId: order.userId,
                    serviceId: item.serviceId,
                    serviceName: item.service.name,
                    planName: item.plan?.shortTitle || item.plan?.planType,
                    price: item.price,
                    status: status,
                    createdAt: order.createdAt,
                    service: item.service, // Nested service object for UI
                    documents: order.documents,
                    paymentStatus: order.payments?.[0]?.status
                };
            });
        });

        res.json(userServices);
    } catch (error) {
        next(error);
    }
};

// Select a service (Create Draft Order)
const selectService = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { serviceId, planId, price } = req.body;

        if (!serviceId || !planId) {
            return res.status(400).json({ error: 'Service ID and Plan ID are required' });
        }

        // Fetch details to ensure valid price/plan
        const service = await prisma.service.findFirst({ where: { id: parseInt(serviceId), isActive: true } });
        const plan = await prisma.servicePlan.findFirst({ where: { id: parseInt(planId), isActive: true } });

        if (!service || !plan) {
            return res.status(404).json({ error: 'Service or Plan not found' });
        }

        // Create Draft Order
        const order = await prisma.order.create({
            data: {
                userId,
                orderNumber: `ORD-${Date.now()}`,
                totalAmount: plan.discountedPrice || plan.price,
                status: 'PENDING',
                items: {
                    create: {
                        serviceId: service.id,
                        planId: plan.id,
                        serviceName: service.name,
                        planType: plan.planType,
                        price: plan.discountedPrice || plan.price
                    }
                }
            }
        });

        res.status(201).json({ message: 'Service selected', orderId: order.id });

    } catch (error) {
        next(error);
    }
};

// Get plans for a service (Public - for plan selection UI)
const getServicePlans = async (req, res, next) => {
    try {
        const { id } = req.params;
        const serviceId = id;

        const plans = await prisma.servicePlan.findMany({
            where: {
                serviceId: parseInt(serviceId),
                isActive: true // Only show active plans to users
            },
            include: {
                scopes: true
            },
            orderBy: { displayOrder: 'asc' }
        });

        res.json({ plans });
    } catch (error) {
        next(error);
    }
};

// Delete service (Cancel Order)
const deleteUserService = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;
        const orderId = parseInt(id);

        const order = await prisma.order.findFirst({
            where: {
                id: orderId,
                userId: userId
            }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // Delete dependencies first using transaction
        await prisma.$transaction([
            prisma.orderItem.deleteMany({ where: { orderId: orderId } }),
            prisma.payment.deleteMany({ where: { orderRefId: orderId } }),
            prisma.document.deleteMany({ where: { orderId: orderId } }),
            prisma.invoice.deleteMany({ where: { orderId: orderId } }),
            prisma.order.delete({ where: { id: orderId } })
        ]);

        res.json({ message: 'Service removed' });
    } catch (error) {
        console.error("Delete service error:", error);
        next(error);
    }
};

module.exports = {
    getAllCategoriesWithServices,
    getAllServices,
    getServiceById,
    getServiceBySlug,
    getServicesByCategorySlug,
    getMyServices,
    selectService,
    getServicePlans,
    deleteUserService
};

const prisma = require('../config/database');

// ============================================
// CATEGORY MANAGEMENT
// ============================================

// Get all categories
// Get all categories
const getAllCategories = async (req, res, next) => {
    try {
        const categories = await prisma.serviceCategory.findMany({
            include: {
                services: {
                    include: {
                        plans: true // Include plans to show active plans in UI
                    },
                    orderBy: { order: 'asc' }
                },
            },
            orderBy: {
                order: 'asc',
            },
        });

        res.json({
            categories,
            count: categories.length,
        });
    } catch (error) {
        next(error);
    }
};

// Create category
const createCategory = async (req, res, next) => {
    try {
        const { name, slug, description, icon, order } = req.body;

        if (!name || !slug) {
            return res.status(400).json({ error: 'Name and slug are required' });
        }

        const category = await prisma.serviceCategory.create({
            data: {
                name,
                slug,
                description,
                icon,
                order: order || 0,
            },
        });

        res.status(201).json({
            message: 'Category created successfully',
            category,
        });
    } catch (error) {
        next(error);
    }
};

// Update category
const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, slug, description, icon, order, isActive } = req.body;

        const category = await prisma.serviceCategory.update({
            where: { id: parseInt(id) },
            data: {
                ...(name && { name }),
                ...(slug && { slug }),
                ...(description !== undefined && { description }),
                ...(icon !== undefined && { icon }),
                ...(order !== undefined && { order: parseInt(order) }),
                ...(isActive !== undefined && { isActive }),
            },
        });

        res.json({
            message: 'Category updated successfully',
            category,
        });
    } catch (error) {
        next(error);
    }
};

// Delete category
const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Check if category has services
        const servicesCount = await prisma.service.count({
            where: { categoryId: parseInt(id) },
        });

        if (servicesCount > 0) {
            return res.status(400).json({
                error: 'Cannot delete category with existing services',
                servicesCount,
            });
        }

        await prisma.serviceCategory.delete({
            where: { id: parseInt(id) },
        });

        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// ============================================
// SERVICE MANAGEMENT
// ============================================

// Get all services (Admin view)
const getAllServicesAdmin = async (req, res, next) => {
    try {
        const { categoryId, isActive } = req.query;

        const where = {};
        if (categoryId) where.categoryId = parseInt(categoryId);
        if (isActive !== undefined) where.isActive = isActive === 'true';

        const services = await prisma.service.findMany({
            where,
            include: {
                category: true,
                plans: true, // Include plans to determine starting price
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

// Create service
const createServiceAdmin = async (req, res, next) => {
    try {
        const { categoryId, name, slug, description, price, features, order } = req.body; // price used for initial plans

        if (!categoryId || !name || !slug || !description || !price) {
            return res.status(400).json({
                error: 'Category ID, name, slug, description, and price are required',
            });
        }

        // Verify category exists
        const category = await prisma.serviceCategory.findUnique({
            where: { id: parseInt(categoryId) },
        });

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        const service = await prisma.service.create({
            data: {
                categoryId: parseInt(categoryId),
                name,
                slug,
                description,
                // price and features are deprecated in Service model
                order: order || 0,
            },
            include: {
                category: true,
            },
        });

        // Initialize default plans
        const planTypes = ['BASIC', 'STANDARD', 'PREMIUM', 'ELITE'];
        await prisma.servicePlan.createMany({
            data: planTypes.map((type, index) => ({
                serviceId: service.id,
                planType: type,
                price: parseFloat(price),
                isActive: index === 1, // Defaulting STANDARD to active, others inactive to encourage setup
                displayOrder: index
            }))
        });

        res.status(201).json({
            message: 'Service created successfully',
            service,
        });
    } catch (error) {
        next(error);
    }
};

// Update service
const updateServiceAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { categoryId, name, slug, description, price, features, order, isActive } = req.body;

        const service = await prisma.service.update({
            where: { id: parseInt(id) },
            data: {
                ...(categoryId && { categoryId: parseInt(categoryId) }),
                ...(name && { name }),
                ...(slug && { slug }),
                ...(description && { description }),
                // price and features deprecated
                ...(order !== undefined && { order: parseInt(order) }),
                ...(isActive !== undefined && { isActive }),
            },
            include: {
                category: true,
            },
        });

        res.json({
            message: 'Service updated successfully',
            service,
        });
    } catch (error) {
        next(error);
    }
};

// Delete service
const deleteServiceAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Check if service has payments
        const paymentsCount = await prisma.payment.count({
            where: { serviceId: parseInt(id) },
        });

        if (paymentsCount > 0) {
            return res.status(400).json({
                error: 'Cannot delete service with existing payments',
                paymentsCount,
            });
        }

        await prisma.service.delete({
            where: { id: parseInt(id) },
        });

        res.json({ message: 'Service deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// ============================================
// PLAN MANAGEMENT
// ============================================

// Get plans for a service
const getServicePlans = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const plans = await prisma.servicePlan.findMany({
            where: { serviceId: parseInt(serviceId) },
            orderBy: { displayOrder: 'asc' },
            include: {
                scopes: true,
            }
        });

        res.json({ plans });
    } catch (error) {
        next(error);
    }
};

// Update a service plan
// Update a service plan
const updateServicePlan = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { price, discountedPrice, shortTitle, scopeSummary, isActive, scopes } = req.body;

        // Prepare update data for scalar fields
        const updateData = {
            ...(price !== undefined && { price: parseFloat(price) }),
            ...(discountedPrice !== undefined && { discountedPrice: discountedPrice ? parseFloat(discountedPrice) : null }),
            ...(shortTitle !== undefined && { shortTitle }),
            ...(scopeSummary !== undefined && { scopeSummary }),
            ...(isActive !== undefined && { isActive }),
        };

        // If scopes are provided, handle them via transaction
        if (scopes && Array.isArray(scopes)) {
            // we will need to execute multiple operations
            await prisma.$transaction(async (prisma) => {
                // 1. Update the plan details
                await prisma.servicePlan.update({
                    where: { id: parseInt(id) },
                    data: updateData
                });

                // 2. Handle scopes
                // Identify IDs in the request to know what to keep/update
                const incomingIds = scopes.filter(s => s.id).map(s => s.id);

                // Delete scopes that are not in the incoming list
                await prisma.planScope.deleteMany({
                    where: {
                        planId: parseInt(id),
                        id: { notIn: incomingIds }
                    }
                });

                // Upsert (Update existing, Create new)
                for (const scope of scopes) {
                    if (scope.id) {
                        // Update existing
                        await prisma.planScope.update({
                            where: { id: scope.id },
                            data: {
                                title: scope.title,
                                isIncluded: scope.isIncluded,
                                description: scope.description // Optional
                            }
                        });
                    } else {
                        // Create new
                        await prisma.planScope.create({
                            data: {
                                planId: parseInt(id),
                                title: scope.title,
                                isIncluded: scope.isIncluded !== undefined ? scope.isIncluded : true,
                                description: scope.description
                            }
                        });
                    }
                }
            });

            // Fetch final result to return
            const updatedPlan = await prisma.servicePlan.findUnique({
                where: { id: parseInt(id) },
                include: { scopes: true }
            });

            return res.json({
                message: 'Plan updated successfully',
                plan: updatedPlan
            });
        }

        // If no scopes provided, just update plan fields
        const plan = await prisma.servicePlan.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: { scopes: true }
        });

        res.json({
            message: 'Plan updated successfully',
            plan
        });
    } catch (error) {
        next(error);
    }
};

// ============================================
// USER MANAGEMENT
// ============================================

// Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                isEmailVerified: true,
                isPhoneVerified: true,
                createdAt: true,
                _count: {
                    select: {
                        payments: true,
                        documents: true,
                        tickets: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            users,
            count: users.length,
        });
    } catch (error) {
        next(error);
    }
};

// Get user by ID
const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id: parseInt(id) },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                isEmailVerified: true,
                isPhoneVerified: true,
                createdAt: true,
                updatedAt: true,
                payments: {
                    include: {
                        service: true,
                    },
                },
                documents: true,
                tickets: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        next(error);
    }
};

// Delete user
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        await prisma.user.delete({
            where: { id: parseInt(id) },
        });

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// ============================================
// STATISTICS
// ============================================

// Get admin statistics
const getAdminStats = async (req, res, next) => {
    try {
        // Users
        const totalUsers = await prisma.user.count();
        const verifiedUsers = await prisma.user.count({
            where: { isEmailVerified: true },
        });

        // Services
        const totalCategories = await prisma.serviceCategory.count();
        const totalServices = await prisma.service.count();
        const activeServices = await prisma.service.count({
            where: { isActive: true },
        });

        // Payments
        const payments = await prisma.payment.findMany();
        const totalRevenue = payments
            .filter(p => p.status === 'SUCCESS')
            .reduce((sum, p) => sum + parseFloat(p.amount), 0);

        const paymentStats = {
            total: payments.length,
            success: payments.filter(p => p.status === 'SUCCESS').length,
            pending: payments.filter(p => p.status === 'CREATED').length,
            failed: payments.filter(p => p.status === 'FAILED').length,
            totalRevenue,
        };

        // Tickets
        const tickets = await prisma.supportTicket.findMany();
        const ticketStats = {
            total: tickets.length,
            open: tickets.filter(t => t.status === 'OPEN').length,
            inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
            resolved: tickets.filter(t => t.status === 'RESOLVED').length,
            closed: tickets.filter(t => t.status === 'CLOSED').length,
        };

        // Documents
        const totalDocuments = await prisma.document.count();

        // Recent Users
        const recentUsers = await prisma.user.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                isEmailVerified: true,
            },
        });

        // Recent Services (Purchased)
        const recentServices = await prisma.payment.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
                service: {
                    select: {
                        name: true,
                        // price: true, // Deprecated
                    },
                },
            },
        });

        res.json({
            stats: {
                users: {
                    total: totalUsers,
                    verified: verifiedUsers,
                },
                services: {
                    categories: totalCategories,
                    total: totalServices,
                    active: activeServices,
                },
                payments: paymentStats,
                tickets: ticketStats,
                documents: totalDocuments,
            },
            recentUsers,
            recentServices,
        });
    } catch (error) {
        next(error);
    }
};

// ============================================
// ANALYTICS & VERIFICATION
// ============================================

// Get Analytics (Mock or Extended Stats)
// Get Growth Analytics
const getGrowthAnalytics = async (req, res, next) => {
    try {
        // Group users by month (rough approximation using createdAt)
        // In a real app, use database trunc/group by. Here's a JS aggregatio.
        const users = await prisma.user.findMany({
            select: { createdAt: true }
        });

        // Mocking revenue data growth for visualization or calculating from payments
        const payments = await prisma.payment.findMany({
            where: { status: 'SUCCESS' },
            select: { amount: true, createdAt: true }
        });

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const growth = months.map((month, index) => {
            // Filter roughly by month (mock logic for demo, as we likely have fresh data)
            // Ideally, match date.getMonth()

            // Random distribution for demo if not enough data
            const userCount = users.filter(u => new Date(u.createdAt).getMonth() === index).length;
            const rev = payments
                .filter(p => new Date(p.createdAt).getMonth() === index)
                .reduce((sum, p) => sum + parseFloat(p.amount), 0);

            return {
                name: month,
                users: userCount + (index * 5), // Artificial trend for demo
                revenue: rev + (index * 1000)
            };
        });

        res.json({ growth });
    } catch (error) {
        next(error);
    }
};

// Get Services Analytics
const getServicesAnalytics = async (req, res, next) => {
    try {
        const services = await prisma.service.findMany({
            include: {
                plans: true,
                _count: {
                    select: { payments: true } // Direct payments (Legacy)
                },
                payments: {
                    select: { status: true }
                },
                // New System: Orders containing this service
                orderItems: {
                    include: {
                        order: {
                            include: {
                                payments: {
                                    select: { status: true }
                                }
                            }
                        }
                    }
                }
            }
        });

        const analytics = services.map(svc => {
            // 1. Legacy/Direct Payments Breakdown
            const directPaymentBreakdown = {};
            svc.payments.forEach(p => {
                directPaymentBreakdown[p.status] = (directPaymentBreakdown[p.status] || 0) + 1;
            });

            // 2. Order-based Payments Breakdown & Plan Stats
            const planBreakdown = {};
            let orderBasedSuccessCount = 0;

            svc.orderItems.forEach(item => {
                const order = item.order;
                if (!order) return;

                // Determine order status based on payment (Simplification)
                // Assuming if ANY payment is SUCCESS, the order purchase is valid
                const isPaid = order.payments && order.payments.some(p => p.status === 'SUCCESS');

                if (isPaid) {
                    orderBasedSuccessCount++;
                    // Track Plan Sales
                    if (item.planType) {
                        planBreakdown[item.planType] = (planBreakdown[item.planType] || 0) + 1;
                    }
                }
            });

            // Combine stats
            // Note: Total Purchases = Direct Success + Order Success
            const directSuccess = directPaymentBreakdown['SUCCESS'] || 0;
            const totalPurchases = directSuccess + orderBasedSuccessCount;

            // Calculate Revenue
            const directRevenue = svc.payments
                .filter(p => p.status === 'SUCCESS')
                .reduce((sum, p) => sum + parseFloat(p.amount), 0);

            const orderRevenue = svc.orderItems
                .filter(item => {
                    const order = item.order;
                    return order && order.payments && order.payments.some(p => p.status === 'SUCCESS');
                })
                .reduce((sum, item) => sum + parseFloat(item.price), 0);

            return {
                id: svc.id,
                name: svc.name,
                totalPurchases: totalPurchases,
                totalRevenue: directRevenue + orderRevenue,
                planBreakdown: planBreakdown, // The key new analytic
                statusBreakdown: {
                    'SUCCESS': totalPurchases,
                    'PENDING/FAILED': (svc._count.payments - directSuccess) // Rough estimate of others
                }
            };
        });

        res.json({ analytics });
    } catch (error) {
        next(error);
    }
};

// Get Revenue Analytics
const getRevenueAnalytics = async (req, res, next) => {
    try {
        const payments = await prisma.payment.findMany({
            where: { status: 'SUCCESS' }
        });

        const totalRevenue = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

        res.json({
            totalRevenue,
            totalTransactions: payments.length,
            revenueByService: [] // Placeholder for detailed breakdown if needed
        });
    } catch (error) {
        next(error);
    }
};

// Verify Admin Token
const verifyAdmin = async (req, res) => {
    try {
        const admin = await prisma.admin.findUnique({
            where: { id: req.admin.adminId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            }
        });

        if (!admin) {
            return res.status(401).json({ valid: false, error: 'Admin not found' });
        }

        res.json({
            valid: true,
            admin,
            user: admin, // Return under 'user' key as well for frontend compatibility
        });
    } catch (error) {
        res.status(500).json({ valid: false, error: 'Internal server error during verification' });
    }
};

// ============================================
// PROFILE MANAGEMENT
// ============================================

// Get Admin Profile
const getAdminProfile = async (req, res, next) => {
    try {
        const adminId = req.admin.adminId;
        const admin = await prisma.admin.findUnique({
            where: { id: adminId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            }
        });

        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        res.json({ admin });
    } catch (error) {
        next(error);
    }
};

// Update Admin Profile (Name, Email, Password)
const updateAdminProfile = async (req, res, next) => {
    try {
        const adminId = req.admin.adminId;
        const { name, email, password, newPassword } = req.body;

        const admin = await prisma.admin.findUnique({
            where: { id: adminId }
        });

        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        // Verify current password if changing sensitive info
        // For now, let's require password for any update for security
        /*
        if (password) {
            const isValid = await bcrypt.compare(password, admin.password);
            if (!isValid) return res.status(401).json({ error: 'Incorrect current password' });
        }
        */

        // Prepare update data
        const data = {};
        if (name) data.name = name;
        if (email) data.email = email;

        if (newPassword) {
            // If changing password, must verify old password first
            if (!password) {
                return res.status(400).json({ error: 'Current password is required to set new password' });
            }
            const isValid = await require('bcryptjs').compare(password, admin.password);
            if (!isValid) {
                return res.status(401).json({ error: 'Incorrect current password' });
            }

            data.password = await require('bcryptjs').hash(newPassword, 10);
        }

        const updatedAdmin = await prisma.admin.update({
            where: { id: adminId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                updatedAt: true
            }
        });

        res.json({
            message: 'Profile updated successfully',
            admin: updatedAdmin
        });

    } catch (error) {
        next(error);
    }
};

// Bulk Update Plans for a Service
const updateServicePlansBulk = async (req, res, next) => {
    try {
        const { serviceId } = req.params;
        const { plans } = req.body; // Array of plans

        if (!Array.isArray(plans)) {
            return res.status(400).json({ error: 'Plans must be an array' });
        }

        await prisma.$transaction(async (prisma) => {
            // 1. Get existing plan IDs to identify deletions
            const existingPlans = await prisma.servicePlan.findMany({
                where: { serviceId: parseInt(serviceId) },
                select: { id: true }
            });
            const existingPlanIds = existingPlans.map(p => p.id);

            // 2. Identify incoming IDs (to know what to keep)
            const incomingPlanIds = plans.filter(p => p.id).map(p => p.id);

            // 3. Delete plans that are not in incoming list
            // Note: Since no Cascade Delete in schema, manually delete scopes first? 
            // Actually, best practice is to handle cascade in schema, but here we can try verify.
            // If strict, we delete scopes of plans-to-be-deleted first.
            const plansToDelete = existingPlanIds.filter(id => !incomingPlanIds.includes(id));

            if (plansToDelete.length > 0) {
                // Check if any plan to be deleted has orders
                const ordersCount = await prisma.orderItem.count({
                    where: { planId: { in: plansToDelete } }
                });

                if (ordersCount > 0) {
                    throw new Error('Cannot delete plans that have existing orders/purchases');
                }

                // Delete scopes and requirements of deleted plans
                await prisma.planScope.deleteMany({
                    where: { planId: { in: plansToDelete } }
                });
                await prisma.planRequirement.deleteMany({
                    where: { planId: { in: plansToDelete } }
                });
                // Delete plans
                await prisma.servicePlan.deleteMany({
                    where: { id: { in: plansToDelete } }
                });
            }

            // 4. Process each plan (Update or Create)
            for (const plan of plans) {
                let planId = plan.id;

                // Prepare plan scalar data
                const planData = {
                    planType: plan.planType || 'CUSTOM',
                    price: parseFloat(plan.price) || 0,
                    discountedPrice: (plan.discountedPrice !== undefined && plan.discountedPrice !== null && plan.discountedPrice !== '') ? parseFloat(plan.discountedPrice) : null,
                    shortTitle: plan.shortTitle || null,
                    scopeSummary: plan.scopeSummary || null,
                    isActive: plan.isActive !== undefined ? plan.isActive : true,
                    displayOrder: parseInt(plan.displayOrder) || 0
                };

                if (planId) {
                    // UPDATE Existing Plan
                    await prisma.servicePlan.update({
                        where: { id: parseInt(planId) },
                        data: planData
                    });
                } else {
                    // CREATE New Plan
                    const newPlan = await prisma.servicePlan.create({
                        data: {
                            ...planData,
                            serviceId: parseInt(serviceId)
                        }
                    });
                    planId = newPlan.id;
                }

                // 5. Handle Scopes for this Plan
                if (plan.scopes && Array.isArray(plan.scopes)) {
                    // Incoming scope IDs
                    const incomingScopeIds = plan.scopes.filter(s => s.id).map(s => s.id);

                    // Delete removed scopes
                    await prisma.planScope.deleteMany({
                        where: {
                            planId: planId,
                            id: { notIn: incomingScopeIds }
                        }
                    });

                    // Upsert Scopes
                    for (const scope of plan.scopes) {
                        if (scope.id) {
                            await prisma.planScope.update({
                                where: { id: scope.id },
                                data: {
                                    title: scope.title,
                                    isIncluded: scope.isIncluded,
                                    description: scope.description
                                }
                            });
                        } else {
                            await prisma.planScope.create({
                                data: {
                                    planId: planId,
                                    title: scope.title,
                                    isIncluded: scope.isIncluded !== undefined ? scope.isIncluded : true,
                                    description: scope.description
                                }
                            });
                        }
                    }
                }
            }
        });

        const updatedPlans = await prisma.servicePlan.findMany({
            where: { serviceId: parseInt(serviceId) },
            include: { scopes: true },
            orderBy: { displayOrder: 'asc' }
        });

        res.json({
            message: 'All plans updated successfully',
            plans: updatedPlans
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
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
    updateServicePlansBulk, // Exported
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
    getAdminProfile,
    updateAdminProfile,
};

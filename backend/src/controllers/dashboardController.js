const prisma = require('../config/database');

// Get user dashboard data
const getUserDashboard = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        // Get user info
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                isEmailVerified: true,
                isPhoneVerified: true,
                createdAt: true,
            },
        });

        // Get payment stats
        const payments = await prisma.payment.findMany({
            where: { userId },
            include: {
                service: true,
            },
        });

        const totalSpent = payments
            .filter(p => p.status === 'SUCCESS')
            .reduce((sum, p) => sum + parseFloat(p.amount), 0);

        // Get document count
        const documentCount = await prisma.document.count({
            where: { userId },
        });

        // Get ticket stats
        const tickets = await prisma.supportTicket.findMany({
            where: { userId },
        });

        const ticketStats = {
            total: tickets.length,
            open: tickets.filter(t => t.status === 'OPEN').length,
            inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
            resolved: tickets.filter(t => t.status === 'RESOLVED').length,
            closed: tickets.filter(t => t.status === 'CLOSED').length,
        };

        // Recent activity
        const recentPayments = payments.slice(0, 5);
        const recentTickets = tickets.slice(0, 5);

        res.json({
            user,
            stats: {
                totalPayments: payments.length,
                successfulPayments: payments.filter(p => p.status === 'SUCCESS').length,
                totalSpent,
                documents: documentCount,
                tickets: ticketStats,
            },
            recentActivity: {
                payments: recentPayments,
                tickets: recentTickets,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get admin dashboard data
const getAdminDashboard = async (req, res, next) => {
    try {
        // Get user stats
        const totalUsers = await prisma.user.count();
        const verifiedUsers = await prisma.user.count({
            where: { isEmailVerified: true },
        });

        // Get payment stats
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

        // Get service stats
        const services = await prisma.service.findMany();

        // Get ticket stats
        const tickets = await prisma.supportTicket.findMany();
        const ticketStats = {
            total: tickets.length,
            open: tickets.filter(t => t.status === 'OPEN').length,
            inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
            resolved: tickets.filter(t => t.status === 'RESOLVED').length,
            closed: tickets.filter(t => t.status === 'CLOSED').length,
        };

        // Get document stats
        const totalDocuments = await prisma.document.count();

        // Recent activity
        const recentUsers = await prisma.user.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        const recentPayments = await prisma.payment.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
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
        });

        const recentTickets = await prisma.supportTicket.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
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
                payments: paymentStats,
                services: services.length,
                tickets: ticketStats,
                documents: totalDocuments,
            },
            recentActivity: {
                users: recentUsers,
                payments: recentPayments,
                tickets: recentTickets,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUserDashboard,
    getAdminDashboard,
};

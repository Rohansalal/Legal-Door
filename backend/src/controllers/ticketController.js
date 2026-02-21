const prisma = require('../config/database');

// Create support ticket
const createTicket = async (req, res, next) => {
    try {
        const { subject, message } = req.body;
        const userId = req.user.userId;

        // Validation
        if (!subject || !message) {
            return res.status(400).json({ error: 'Subject and message are required' });
        }

        const ticket = await prisma.supportTicket.create({
            data: {
                userId,
                subject,
                message,
                status: 'OPEN',
            },
        });

        res.status(201).json({
            message: 'Support ticket created successfully',
            ticket,
        });
    } catch (error) {
        next(error);
    }
};

// Get user tickets
const getUserTickets = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const tickets = await prisma.supportTicket.findMany({
            where: { userId },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            tickets,
            count: tickets.length,
        });
    } catch (error) {
        next(error);
    }
};

// Get ticket by ID
const getTicketById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const ticket = await prisma.supportTicket.findFirst({
            where: {
                id: parseInt(id),
                userId,
            },
        });

        if (!ticket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }

        res.json({ ticket });
    } catch (error) {
        next(error);
    }
};

// Get all tickets (Admin only)
const getAllTickets = async (req, res, next) => {
    try {
        const { status } = req.query;

        const where = status ? { status } : {};

        const tickets = await prisma.supportTicket.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json({
            tickets,
            count: tickets.length,
        });
    } catch (error) {
        next(error);
    }
};

// Update ticket status (Admin only)
const updateTicketStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, adminReply } = req.body;

        // Validation
        const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
            });
        }

        const ticket = await prisma.supportTicket.update({
            where: { id: parseInt(id) },
            data: {
                ...(status && { status }),
                ...(adminReply && { adminReply }),
            },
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
            message: 'Ticket updated successfully',
            ticket,
        });
    } catch (error) {
        next(error);
    }
};

// Delete ticket (Admin only)
const deleteTicket = async (req, res, next) => {
    try {
        const { id } = req.params;

        await prisma.supportTicket.delete({
            where: { id: parseInt(id) },
        });

        res.json({ message: 'Ticket deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTicket,
    getUserTickets,
    getTicketById,
    getAllTickets,
    updateTicketStatus,
    deleteTicket,
};

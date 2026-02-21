const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const { authenticateAdmin } = require('../middleware/auth');

// Get all consultations
router.get('/', authenticateAdmin, async (req, res, next) => {
    try {
        const { limit = 50, status } = req.query;

        const where = {};
        if (status) where.status = status;

        const consultations = await prisma.consultation.findMany({
            where,
            take: parseInt(limit),
            orderBy: { createdAt: 'desc' }
        });

        // Parse services JSON
        const formattedConsultations = consultations.map(c => {
            let services = [];
            try {
                services = JSON.parse(c.services);
            } catch (e) {
                services = []; // or keep as string if needed, but array is expected
            }
            return {
                ...c,
                services
            };
        });

        res.json(formattedConsultations);
    } catch (error) {
        next(error);
    }
});

// Create new consultation request (Public)
router.post('/', async (req, res, next) => {
    try {
        const {
            fullName, email, mobile, city, preferredContact,
            clientType, businessName, industry, annualTurnover,
            services, description
        } = req.body;

        const consultation = await prisma.consultation.create({
            data: {
                fullName,
                email,
                mobile,
                city,
                preferredContact,
                clientType,
                businessName,
                industry,
                annualTurnover,
                services: JSON.stringify(services || []), // Store as JSON string
                description: description || '',
                status: 'NEW'
            }
        });

        res.status(201).json({ message: 'Consultation request submitted successfully', ticketId: consultation.id });

    } catch (error) {
        next(error);
    }
});

// Delete consultation request
router.delete('/:id', authenticateAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        await prisma.consultation.delete({
            where: { id: parseInt(id) }
        });
        res.json({ message: 'Consultation request deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;

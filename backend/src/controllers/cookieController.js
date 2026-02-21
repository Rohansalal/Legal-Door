const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.saveCookieConsent = async (req, res) => {
    try {
        const { status, userAgent } = req.body;
        const ipAddress = req.ip || req.connection.remoteAddress;

        // Check if user is authenticated (added by auth middleware if present)
        const userId = req.user ? req.user.id : null;

        const consent = await prisma.cookieConsent.create({
            data: {
                status,
                userAgent,
                ipAddress,
                userId: userId ? parseInt(userId) : null
            }
        });

        res.status(201).json({
            success: true,
            message: 'Cookie consent saved',
            data: consent
        });
    } catch (error) {
        console.error('Error saving cookie consent:', error);
        res.status(500).json({
            success: false,
            message: 'Server error saving consent'
        });
    }
};

exports.getCookieConsent = async (req, res) => {
    try {
        // Only for authenticated users
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        const consent = await prisma.cookieConsent.findFirst({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });

        res.json({
            success: true,
            data: consent
        });
    } catch (error) {
        console.error('Error fetching cookie consent:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

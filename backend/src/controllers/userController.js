const prisma = require('../config/database');

// Update user profile
const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { name, phone, businessName, gstNumber, panNumber, address, city, state, pincode } = req.body;

        // Update User table (basic info)
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name: name,
                phone: phone,
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
            }
        });

        // Update or Create UserProfile table (extended info)
        const updatedProfile = await prisma.userProfile.upsert({
            where: { userId: userId },
            update: {
                businessName,
                gstNumber,
                panNumber,
                address,
                city,
                state,
                pincode,
            },
            create: {
                userId,
                businessName,
                gstNumber,
                panNumber,
                address,
                city,
                state,
                pincode,
            }
        });

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser,
            profile: updatedProfile
        });
    } catch (error) {
        next(error);
    }
};

// Get profile with extended data
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                profile: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Don't send password
        delete user.password;

        res.json({ user });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateProfile,
    getProfile
};

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'default_admin_jwt_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const ADMIN_JWT_EXPIRES_IN = process.env.ADMIN_JWT_EXPIRES_IN || '24h';

// Generate user token
const generateUserToken = (userId, email) => {
    return jwt.sign(
        { userId, email, type: 'user' },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

// Generate admin token
const generateAdminToken = (adminId, email, role) => {
    return jwt.sign(
        { adminId, email, role, type: 'admin' },
        ADMIN_JWT_SECRET,
        { expiresIn: ADMIN_JWT_EXPIRES_IN }
    );
};

// Verify user token
const verifyUserToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

// Verify admin token
const verifyAdminToken = (token) => {
    try {
        return jwt.verify(token, ADMIN_JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired admin token');
    }
};

module.exports = {
    generateUserToken,
    generateAdminToken,
    verifyUserToken,
    verifyAdminToken,
};

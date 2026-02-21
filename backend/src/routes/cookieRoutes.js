const express = require('express');
const router = express.Router();
const cookieController = require('../controllers/cookieController');
const { verifyUserToken } = require('../config/jwt'); // For optional auth

// Optional auth middleware
const optionalAuth = (req, res, next) => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
        if (token) {
            try {
                const decoded = verifyUserToken(token);
                req.user = { id: decoded.userId }; // Map jwt payload to req.user.id
            } catch (err) {
                // Token invalid, proceed as guest
            }
        }
    } catch (error) {
        // General error, proceed as guest
    }
    next();
};

// Route to save consent (public with optional auth)
router.post('/', optionalAuth, cookieController.saveCookieConsent);

// To get consent (authenticated only if needed, but for now allow public fetch too? No, usually localized to browser)
// If we want to sync across devices, we need auth.
router.get('/', optionalAuth, (req, res, next) => {
    if (!req.user) {
        // If not logged in, just return success false (no saved consent on server)
        return res.json({ success: true, data: null });
    }
    next();
}, cookieController.getCookieConsent);

module.exports = router;

const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { generateUserToken, generateAdminToken } = require('../config/jwt');

// User Registration
const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, phone, address, city, state, pincode } = req.body;

        // Validation - Only Name, Email, Password, Phone are required now
        if (!name || !email || !password || !phone) {
            return res.status(400).json({ error: 'Name, email, password and phone are required' });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user and profile in a transaction
        const user = await prisma.$transaction(async (tx) => {
            console.log('Starting registration transaction...');

            // Debug: Check if models are available on tx
            if (!tx.user || !tx.userProfile) {
                console.error('Prisma models missing on transaction client:', {
                    hasUser: !!tx.user,
                    hasUserProfile: !!tx.userProfile
                });
                throw new Error('Database configuration error: Models not found on transaction client. Please run "npx prisma generate"');
            }

            // 1. Create User
            console.log('Creating user:', email);
            const newUser = await tx.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    phone: phone,
                }
            });
            console.log('User created with ID:', newUser.id);

            // 2. Create UserProfile linked to User (Address fields are now optional)
            console.log('Creating user profile for user ID:', newUser.id);
            await tx.userProfile.create({
                data: {
                    userId: newUser.id,
                    address: address || null,
                    city: city || null,
                    state: state || null,
                    pincode: pincode || null
                }
            });
            console.log('User profile created successfully');

            return newUser;
        });

        // Generate token
        const token = generateUserToken(user.id, user.email);

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'lax' for dev, 'none' for prod
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(201).json({
            message: 'User registered successfully',
            user,
            token, // Keep sending token for backward compatibility if needed, but cookies are priority
        });
    } catch (error) {
        next(error);
    }
};

// User Login
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate token
        const token = generateUserToken(user.id, user.email);

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            },
            token,
        });
    } catch (error) {
        next(error);
    }
};

// Admin Login
const loginAdmin = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        console.log(`Attempting admin login for: ${email}`);

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find admin
        const admin = await prisma.admin.findUnique({
            where: { email },
        });

        if (!admin) {
            console.warn(`Admin login failed: No admin found with email ${email}`);
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, admin.password);

        if (!isValidPassword) {
            console.warn(`Admin login failed: Incorrect password for ${email}`);
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate token
        const token = generateAdminToken(admin.id, admin.email, admin.role);

        // Set cookie
        res.cookie('adminToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        console.log(`Admin ${email} logged in successfully`);

        res.json({
            message: 'Admin login successful',
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
            },
            token,
        });
    } catch (error) {
        console.error('Admin login error:', error);
        next(error);
    }
};

// Get current user
const getCurrentUser = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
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

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        next(error);
    }
};

// Logout
const logout = async (req, res) => {
    res.clearCookie('token');
    res.clearCookie('adminToken');
    res.json({ message: 'Logged out successfully' });
};

module.exports = {
    registerUser,
    loginUser,
    loginAdmin,
    getCurrentUser,
    logout,
};

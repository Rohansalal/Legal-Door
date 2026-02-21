require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL || 'admin@caavinash.in';
        const password = process.env.ADMIN_PASSWORD || 'admin123';
        const name = process.env.ADMIN_NAME || 'Admin';

        // Check if admin exists
        const existingAdmin = await prisma.admin.findUnique({
            where: { email },
        });

        if (existingAdmin) {
            console.log('❌ Admin already exists with email:', email);
            process.exit(1);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin
        const admin = await prisma.admin.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: 'SUPER_ADMIN',
            },
        });

        console.log('✅ Admin created successfully!');
        console.log('📧 Email:', admin.email);
        console.log('🔑 Password:', password);
        console.log('👤 Name:', admin.name);
        console.log('🎭 Role:', admin.role);
        console.log('\n⚠️  Please change the password after first login!');

        await prisma.$disconnect();
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        await prisma.$disconnect();
        process.exit(1);
    }
}

createAdmin();

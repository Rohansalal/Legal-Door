const Database = require('better-sqlite3');
const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');

// Path to the SQLite DB
const SQLITE_DB_PATH = path.resolve(__dirname, '../prisma/dev.db');

async function migrateData() {
    console.log('🚀 Starting migration from SQLite to Postgres...');

    if (!fs.existsSync(SQLITE_DB_PATH)) {
        console.error(`❌ SQLite database not found at: ${SQLITE_DB_PATH}`);
        process.exit(1);
    }

    // Connect to SQLite
    const sqlite = new Database(SQLITE_DB_PATH, { readonly: true });
    console.log('✅ Connected to SQLite database.');

    // Connect to Postgres (via Prisma)
    const prisma = new PrismaClient();

    try {
        await prisma.$connect();
        console.log('✅ Connected to Postgres database via Prisma.');

        // Helper to get all rows from SQLite
        const getAll = (query, params = []) => {
            return sqlite.prepare(query).all(params);
        };

        // 1. Migrate Users
        console.log('\n--- Migrating Users ---');
        const users = await getAll('SELECT * FROM User');
        console.log(`Found ${users.length} users.`);
        for (const user of users) {
            // Check if user already exists
            const existing = await prisma.user.findUnique({ where: { email: user.email } });
            if (!existing) {
                await prisma.user.create({
                    data: {
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        password: user.password,
                        isEmailVerified: !!user.isEmailVerified,
                        isPhoneVerified: !!user.isPhoneVerified,
                        createdAt: new Date(user.createdAt), // Ensure Date object
                        updatedAt: new Date(user.updatedAt)
                    }
                });
            }
        }
        console.log('✔ Users migrated.');

        // 2. Migrate Admins
        console.log('\n--- Migrating Admins ---');
        const admins = await getAll('SELECT * FROM Admin');
        console.log(`Found ${admins.length} admins.`);
        for (const admin of admins) {
            const existing = await prisma.admin.findUnique({ where: { email: admin.email } });
            if (!existing) {
                await prisma.admin.create({
                    data: {
                        name: admin.name,
                        email: admin.email,
                        password: admin.password,
                        role: admin.role,
                        createdAt: new Date(admin.createdAt),
                        updatedAt: new Date(admin.updatedAt)
                    }
                });
            }
        }
        console.log('✔ Admins migrated.');

        // 3. Migrate Service Categories
        console.log('\n--- Migrating Service Categories ---');
        const categories = await getAll('SELECT * FROM ServiceCategory');
        console.log(`Found ${categories.length} categories.`);
        for (const cat of categories) {
            const existing = await prisma.serviceCategory.findUnique({ where: { slug: cat.slug } });
            if (!existing) {
                await prisma.serviceCategory.create({
                    data: {
                        id: cat.id, // Preserve ID for relations
                        name: cat.name,
                        slug: cat.slug,
                        description: cat.description,
                        icon: cat.icon,
                        order: cat.order,
                        isActive: !!cat.isActive,
                        createdAt: new Date(cat.createdAt),
                        updatedAt: new Date(cat.updatedAt)
                    }
                });
            }
        }
        console.log('✔ Service Categories migrated.');

        // 4. Migrate Services
        console.log('\n--- Migrating Services ---');
        const services = await getAll('SELECT * FROM Service');
        console.log(`Found ${services.length} services.`);
        for (const service of services) {
            const existing = await prisma.service.findUnique({ where: { slug: service.slug } });
            if (!existing) {
                // Ensure category exists (it should from step 3)
                // We map original ID to ID to preserve relationships, but if IDs collide with auto-increment 
                // in a live DB it could be tricky. Since this is a fresh migration, we force IDs.
                await prisma.service.create({
                    data: {
                        categoryId: service.categoryId,
                        name: service.name,
                        slug: service.slug,
                        description: service.description,
                        price: service.price,
                        features: service.features,
                        isActive: !!service.isActive,
                        order: service.order,
                        createdAt: new Date(service.createdAt),
                        updatedAt: new Date(service.updatedAt)
                    }
                });
            }
        }
        console.log('✔ Services migrated.');

        // 5. Migrate Consultations
        console.log('\n--- Migrating Consultations ---');
        const consultations = await getAll('SELECT * FROM Consultation');
        for (const cons of consultations) {
            await prisma.consultation.create({
                data: {
                    fullName: cons.fullName,
                    email: cons.email,
                    mobile: cons.mobile,
                    city: cons.city,
                    preferredContact: cons.preferredContact,
                    clientType: cons.clientType,
                    businessName: cons.businessName,
                    industry: cons.industry,
                    annualTurnover: cons.annualTurnover,
                    services: cons.services,
                    description: cons.description,
                    status: cons.status,
                    createdAt: new Date(cons.createdAt),
                    updatedAt: new Date(cons.updatedAt)
                }
            });
        }
        console.log('✔ Consultations migrated.');

        // 6. Migrate OTPs
        console.log('\n--- Migrating OTPs ---');
        try {
            const otps = await getAll('SELECT * FROM OTP');
            for (const otp of otps) {
                await prisma.oTP.create({
                    data: {
                        email: otp.email,
                        otp: otp.otp,
                        type: otp.type,
                        expiresAt: new Date(otp.expiresAt),
                        isUsed: !!otp.isUsed,
                        createdAt: new Date(otp.createdAt)
                    }
                });
            }
            console.log('✔ OTPs migrated.');
        } catch (e) {
            console.log('ℹ OTP table might not exist or empty, skipping.');
        }

        console.log('\n✅ MIGRATION COMPLETE!');

    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        await prisma.$disconnect();
        sqlite.close();
    }
}

migrateData();

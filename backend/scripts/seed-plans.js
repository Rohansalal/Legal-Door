const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const plansData = {
    serviceSlug: 'itr-filing',
    plans: [
        { type: 'BASIC', price: 2500, displayOrder: 1 },
        { type: 'STANDARD', price: 5000, displayOrder: 2 },
        { type: 'PREMIUM', price: 7000, displayOrder: 3 },
        { type: 'ELITE', price: 8000, displayOrder: 4 }
    ],
    features: [
        { name: 'Presumptive Business-Profession (44AD/ADA)', includedIn: ['BASIC', 'STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Multiple Form16 /Multiple House', includedIn: ['STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Capital Gain /Commission income', includedIn: ['STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Tax payment assistance', includedIn: ['STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Pre-filling discussion/ Draft computation approval', includedIn: ['STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Post filling petty issues', includedIn: ['STANDARD', 'PREMIUM', 'ELITE'] },
        { name: 'Multiple Capital Gains /F&O /ESOP/Crypto', includedIn: ['PREMIUM', 'ELITE'] },
        { name: 'Directorship /Unlisted shares /Agri-income /Other incomes', includedIn: ['PREMIUM', 'ELITE'] },
        { name: 'Business Balance sheet', includedIn: ['PREMIUM', 'ELITE'] },
        { name: 'Year round tax & investment advisory', includedIn: ['PREMIUM', 'ELITE'] },
        { name: 'Income >1 crore/ Foreign Income/ Foreign Assets', includedIn: ['PREMIUM', 'ELITE'] },
        { name: 'Personal Balance sheet', includedIn: ['ELITE'] },
        { name: 'Advance tax compliances /Pre-computation', includedIn: ['ELITE'] },
        { name: 'AIS-TIS-26AS reconcilition & reporting', includedIn: ['ELITE'] }
    ]
};

async function seedPlans() {
    try {
        console.log('🌱 Starting Plans Seeding for ITR Filing...');

        // 1. Find the Service
        const service = await prisma.service.findUnique({
            where: { slug: plansData.serviceSlug }
        });

        if (!service) {
            console.error(`❌ Service with slug '${plansData.serviceSlug}' not found.`);
            return;
        }

        console.log(`✅ Found Service: ${service.name} (ID: ${service.id})`);

        // 2. Loop through Plans and Upsert
        for (const planInfo of plansData.plans) {
            console.log(`   Processing Plan: ${planInfo.type}`);

            // Upsert Plan
            const plan = await prisma.servicePlan.upsert({
                where: {
                    serviceId_planType: {
                        serviceId: service.id,
                        planType: planInfo.type
                    }
                },
                update: {
                    price: planInfo.price,
                    displayOrder: planInfo.displayOrder,
                    isActive: true
                },
                create: {
                    serviceId: service.id,
                    planType: planInfo.type,
                    price: planInfo.price,
                    displayOrder: planInfo.displayOrder,
                    isActive: true
                }
            });

            // 3. Upsert Scopes for this Plan
            console.log(`      Updating scopes...`);

            // Delete existing scopes to ensure clean slate (simplest approach for seed)
            await prisma.planScope.deleteMany({
                where: { planId: plan.id }
            });

            // Create new scopes
            const scopesToCreate = plansData.features.map(feature => ({
                planId: plan.id,
                title: feature.name,
                isIncluded: feature.includedIn.includes(planInfo.type)
            }));

            await prisma.planScope.createMany({
                data: scopesToCreate
            });
        }

        console.log('✅ Plans and Scopes seeded successfully!');

    } catch (error) {
        console.error('❌ Error seeding plans:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedPlans();

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const planTypes = ['BASIC', 'STANDARD', 'PREMIUM', 'ELITE'];

async function seedAllPlans() {
    try {
        console.log('🌱 Starting Global Plan Seeding...');

        // 1. Fetch all services
        const services = await prisma.service.findMany();
        console.log(`✅ Found ${services.length} services.`);

        for (const service of services) {
            console.log(`\nProcessing Service: ${service.name} (ID: ${service.id})`);

            // Base price from the service model (fallback to 1000 if 0/null)
            const basePrice = Number(service.price) || 1000;

            for (let i = 0; i < planTypes.length; i++) {
                const type = planTypes[i];
                let priceMultiplier = 1;

                // Simple price logic
                switch (type) {
                    case 'BASIC': priceMultiplier = 1; break;
                    case 'STANDARD': priceMultiplier = 1.5; break;
                    case 'PREMIUM': priceMultiplier = 2.5; break;
                    case 'ELITE': priceMultiplier = 4; break;
                }

                const estimatedPrice = Math.round(basePrice * priceMultiplier);

                // Check if plan exists
                const existingPlan = await prisma.servicePlan.findUnique({
                    where: {
                        serviceId_planType: {
                            serviceId: service.id,
                            planType: type
                        }
                    }
                });

                if (existingPlan) {
                    console.log(`   - ${type} plan already exists. Skipping.`);
                } else {
                    console.log(`   - Creating ${type} plan (Price: ${estimatedPrice})...`);
                    await prisma.servicePlan.create({
                        data: {
                            serviceId: service.id,
                            planType: type,
                            price: estimatedPrice,
                            displayOrder: i + 1,
                            isActive: true,
                            scopeSummary: `${type} plan for ${service.name}. Includes standard features.`
                        }
                    });
                }
            }
        }

        console.log('\n✅ All services now have default plans!');

    } catch (error) {
        console.error('❌ Error seeding plans:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedAllPlans();

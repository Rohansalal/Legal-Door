require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const servicesData = [
    {
        category: {
            name: 'Business Registration',
            slug: 'business-registration',
            description: 'Complete business registration services',
            icon: 'Building2',
            order: 1,
        },
        services: [
            { name: 'Proprietorship Registration', slug: 'proprietorship-registration', description: 'Register your proprietorship firm', price: 2999, order: 1 },
            { name: 'HUF Registration', slug: 'huf-registration', description: 'Hindu Undivided Family registration', price: 4999, order: 2 },
            { name: 'Partnership Firm', slug: 'partnership-firm', description: 'Partnership firm registration', price: 7999, order: 3 },
            { name: 'LLP Registration', slug: 'llp-registration', description: 'Limited Liability Partnership registration', price: 9999, order: 4 },
            { name: 'Private Limited Company', slug: 'private-limited-company', description: 'Private Limited Company registration', price: 14999, order: 5 },
            { name: 'One Person Company – OPC', slug: 'one-person-company', description: 'OPC registration services', price: 12999, order: 6 },
            { name: 'Public Limited Company', slug: 'public-limited-company', description: 'Public Limited Company registration', price: 24999, order: 7 },
            { name: 'Section 8 Company', slug: 'section-8-company', description: 'Non-profit company registration', price: 19999, order: 8 },
            { name: 'Trust Registration', slug: 'trust-registration', description: 'Trust registration services', price: 8999, order: 9 },
            { name: 'Society Registration', slug: 'society-registration', description: 'Society registration services', price: 8999, order: 10 },
        ],
    },
    {
        category: {
            name: 'Tax Registration',
            slug: 'tax-registration',
            description: 'Tax registration and compliance services',
            icon: 'FileText',
            order: 2,
        },
        services: [
            { name: 'GST Registration', slug: 'gst-registration', description: 'GST registration services', price: 1999, order: 1 },
            { name: 'PAN Application', slug: 'pan-application', description: 'PAN card application', price: 999, order: 2 },
            { name: 'TAN Application', slug: 'tan-application', description: 'TAN application services', price: 999, order: 3 },
        ],
    },
    {
        category: {
            name: 'Business Compliances',
            slug: 'business-compliances',
            description: 'Business compliance and regulatory services',
            icon: 'Shield',
            order: 3,
        },
        services: [
            { name: 'Book Keeping', slug: 'book-keeping', description: 'Professional book keeping services', price: 4999, order: 1 },
            { name: 'Book Supervision', slug: 'book-supervision', description: 'Book supervision and review', price: 6999, order: 2 },
            { name: 'ROC / MCA Compliance', slug: 'roc-mca-compliance', description: 'Complete ROC/MCA compliance', price: 9999, order: 3 },
            { name: 'Change in directors/KMP', slug: 'change-directors-kmp', description: 'Director/KMP change services', price: 5999, order: 4 },
            { name: 'Change in Registered office', slug: 'change-registered-office', description: 'Registered office change', price: 7999, order: 5 },
            { name: 'Annual filling-Company', slug: 'annual-filling-company', description: 'Annual company filings', price: 8999, order: 6 },
            { name: 'DIN', slug: 'din', description: 'Director Identification Number', price: 1999, order: 7 },
            { name: 'DIR3-KYC', slug: 'dir3-kyc', description: 'DIR-3 KYC filing', price: 1499, order: 8 },
            { name: 'DIR-WKYC', slug: 'dir-wkyc', description: 'DIR-WKYC filing', price: 1499, order: 9 },
            { name: 'Minutes Book', slug: 'minutes-book', description: 'Minutes book maintenance', price: 3999, order: 10 },
            { name: 'Statutory record', slug: 'statutory-record', description: 'Statutory record maintenance', price: 4999, order: 11 },
            { name: 'Annual filling-LLP', slug: 'annual-filling-llp', description: 'Annual LLP filings', price: 6999, order: 12 },
        ],
    },
    {
        category: {
            name: 'Tax Compliances',
            slug: 'tax-compliances',
            description: 'Tax compliance and filing services',
            icon: 'Calculator',
            order: 4,
        },
        services: [
            { name: 'Advance Tax Calculation', slug: 'advance-tax-calculation', description: 'Advance tax calculation services', price: 2999, order: 1 },
            { name: 'ITR Filing', slug: 'itr-filing', description: 'Income Tax Return filing', price: 1999, order: 2 },
            { name: 'TDS Return Filing', slug: 'tds-return-filing', description: 'TDS return filing services', price: 2499, order: 3 },
            { name: 'GST Return Filing', slug: 'gst-return-filing', description: 'GST return filing', price: 1999, order: 4 },
            { name: 'GST Annual Return', slug: 'gst-annual-return', description: 'GST annual return filing', price: 4999, order: 5 },
        ],
    },
    {
        category: {
            name: 'Audit & Assurance',
            slug: 'audit-assurance',
            description: 'Audit and assurance services',
            icon: 'ClipboardCheck',
            order: 5,
        },
        services: [
            { name: 'Statutory Audit', slug: 'statutory-audit', description: 'Statutory audit services', price: 19999, order: 1 },
            { name: 'Tax Audit', slug: 'tax-audit', description: 'Tax audit services', price: 14999, order: 2 },
            { name: 'GST Audit', slug: 'gst-audit', description: 'GST audit services', price: 12999, order: 3 },
            { name: 'Certification', slug: 'certification', description: 'Various certifications', price: 4999, order: 4 },
        ],
    },
    {
        category: {
            name: 'Other Registrations',
            slug: 'other-registrations',
            description: 'Other registration and licensing services',
            icon: 'FileCheck',
            order: 6,
        },
        services: [
            { name: 'FSSAI Registration', slug: 'fssai-registration', description: 'FSSAI license registration', price: 3999, order: 1 },
            { name: 'Trade License', slug: 'trade-license', description: 'Trade license registration', price: 4999, order: 2 },
            { name: 'Import Export Code (IEC)', slug: 'import-export-code', description: 'IEC registration', price: 3999, order: 3 },
            { name: 'Labour Registration / Factory License', slug: 'labour-registration', description: 'Labour and factory license', price: 9999, order: 4 },
            { name: 'Drug License', slug: 'drug-license', description: 'Drug license registration', price: 14999, order: 5 },
            { name: 'Pollution Control License (NOC)', slug: 'pollution-control-license', description: 'NOC for pollution control', price: 12999, order: 6 },
            { name: 'MSME Registration', slug: 'msme-registration', description: 'MSME/Udyam registration', price: 1999, order: 7 },
            { name: 'Digital Signature Certificate (DSC)', slug: 'digital-signature', description: 'Digital signature certificate', price: 1499, order: 8 },
            { name: 'PF Registration', slug: 'pf-registration', description: 'PF registration services', price: 4999, order: 9 },
            { name: 'ESI Registration', slug: 'esi-registration', description: 'ESI registration services', price: 4999, order: 10 },
            { name: 'Copyright Registration', slug: 'copyright-registration', description: 'Copyright registration', price: 9999, order: 11 },
            { name: 'Trademark Registration', slug: 'trademark-registration', description: 'Trademark registration', price: 7999, order: 12 },
            { name: 'Startup India Registration', slug: 'startup-india-registration', description: 'Startup India registration', price: 5999, order: 13 },
        ],
    },
];

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...\n');

        for (const data of servicesData) {
            // Create or update category
            console.log(`📁 Processing category: ${data.category.name}`);
            const category = await prisma.serviceCategory.upsert({
                where: { slug: data.category.slug },
                update: data.category,
                create: data.category,
            });

            // Create or update services for this category
            for (const service of data.services) {
                console.log(`  ✅ Processing service: ${service.name}`);
                await prisma.service.upsert({
                    where: { slug: service.slug },
                    update: {
                        ...service,
                        categoryId: category.id,
                    },
                    create: {
                        ...service,
                        categoryId: category.id,
                    },
                });
            }
            console.log('');
        }

        console.log('✅ Database seeding completed successfully!\n');
        console.log('📊 Summary:');
        console.log(`   - Categories: ${servicesData.length}`);
        console.log(`   - Total Services: ${servicesData.reduce((sum, cat) => sum + cat.services.length, 0)}`);

        await prisma.$disconnect();
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

seedDatabase();

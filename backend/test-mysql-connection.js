const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
    console.log('🔍 Testing MySQL RDS Connection...\n');

    const config = {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 3306,
        ssl: { rejectUnauthorized: false }
    };

    console.log('📋 Connection Config:');
    console.log(`   Host: ${config.host}`);
    console.log(`   User: ${config.user}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   Port: ${config.port}\n`);

    try {
        const connection = await mysql.createConnection(config);
        console.log('✅ Successfully connected to MySQL RDS!\n');

        // Test query
        const [rows] = await connection.execute('SELECT DATABASE() as current_db, VERSION() as version');
        console.log('📊 Database Info:');
        console.log(`   Current Database: ${rows[0].current_db}`);
        console.log(`   MySQL Version: ${rows[0].version}\n`);

        // Check if tables exist
        const [tables] = await connection.execute('SHOW TABLES');
        console.log(`📁 Tables in database (${tables.length} found):`);
        if (tables.length > 0) {
            tables.forEach(table => {
                const tableName = Object.values(table)[0];
                console.log(`   - ${tableName}`);
            });
        } else {
            console.log('   (No tables yet - run Prisma migrations)\n');
        }

        await connection.end();
        console.log('\n✅ Connection test completed successfully!');

    } catch (error) {
        console.error('\n❌ Connection failed!');
        console.error('Error:', error.message);
        console.error('\n🔧 Troubleshooting:');
        console.error('   1. Check Security Group allows port 3306');
        console.error('   2. Verify RDS is publicly accessible');
        console.error('   3. Confirm database "cawebsite" exists');
        console.error('   4. Check credentials in .env file');
        process.exit(1);
    }
}

testConnection();

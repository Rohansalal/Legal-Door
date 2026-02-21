const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
    console.log('🔧 Creating MySQL database...\n');

    const config = {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT || 3306,
        ssl: { rejectUnauthorized: false }
    };

    try {
        // Connect without specifying a database
        const connection = await mysql.createConnection(config);
        console.log('✅ Connected to MySQL RDS\n');

        // Create database if it doesn't exist
        const dbName = process.env.DB_NAME || 'cawebsite';
        await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        console.log(`✅ Database "${dbName}" created successfully!\n`);

        // Show all databases
        const [databases] = await connection.execute('SHOW DATABASES');
        console.log('📁 Available databases:');
        databases.forEach(db => {
            const dbName = Object.values(db)[0];
            console.log(`   - ${dbName}`);
        });

        await connection.end();
        console.log('\n✅ Setup completed! You can now run Prisma migrations.');

    } catch (error) {
        console.error('\n❌ Failed to create database!');
        console.error('Error:', error.message);
        process.exit(1);
    }
}

createDatabase();

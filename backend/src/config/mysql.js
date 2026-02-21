const mysql = require("mysql2/promise");
require("dotenv").config();

// Create a connection pool for better performance
const pool = mysql.createPool({
    host: process.env.DB_HOST || "database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com",
    user: process.env.DB_USER || "admin",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "cawebsite",
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: {
        rejectUnauthorized: false
    }
});

// Test connection
pool.getConnection()
    .then(connection => {
        console.log("✅ Connected to MySQL RDS database-3");
        connection.release();
    })
    .catch(err => {
        console.error("❌ RDS Connection Failed:", err.message);
    });

module.exports = pool;

# MySQL RDS Setup & Deployment Guide

## 📋 Overview
This guide covers migrating from SQLite to MySQL RDS and deploying to AWS Lambda using Serverless Framework.

---

## 🗄️ Database Information

**RDS Instance:** `database-3`
- **Host:** `database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com`
- **Port:** `3306`
- **Database Name:** `cawebsite`
- **Username:** `admin`
- **Password:** `admin8697` (⚠️ Change in production!)
- **Region:** `ap-south-1` (Mumbai)
- **Security Group:** `sg-07d1643d0ee0d4656`

---

## ✅ Step 1: Configure Security Group

### Allow MySQL Access

1. Go to **AWS Console** → **EC2** → **Security Groups**
2. Find security group: `sg-07d1643d0ee0d4656`
3. Click **Edit inbound rules** → **Add rule**

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| MySQL/Aurora | TCP | 3306 | Your IP | Dev access |
| MySQL/Aurora | TCP | 3306 | 0.0.0.0/0 | Lambda access (production) |

> ⚠️ **Security Note:** For production, restrict `0.0.0.0/0` to only Lambda's VPC or specific IPs.

---

## ✅ Step 2: Create Database

Connect to your RDS instance and create the database:

```bash
# Using MySQL CLI
mysql -h database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com -u admin -p

# Then run:
CREATE DATABASE IF NOT EXISTS cawebsite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cawebsite;
SHOW TABLES;
```

Or use a GUI tool like **MySQL Workbench** or **DBeaver**.

---

## ✅ Step 3: Update Environment Variables

### Local Development (.env)

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_key_change_this

# MySQL RDS Connection
DB_HOST=database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=admin8697
DB_NAME=cawebsite
DB_PORT=3306

# Prisma Database URL
DATABASE_URL="mysql://admin:admin8697@database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com:3306/cawebsite"
```

### AWS Lambda Environment Variables

After deployment, add these in **AWS Console**:

1. Go to **Lambda** → **Your Function** → **Configuration** → **Environment variables**
2. Add:

| Key | Value |
|-----|-------|
| `DB_HOST` | `database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com` |
| `DB_USER` | `admin` |
| `DB_PASSWORD` | `admin8697` |
| `DB_NAME` | `cawebsite` |
| `DB_PORT` | `3306` |
| `DATABASE_URL` | `mysql://admin:admin8697@database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com:3306/cawebsite` |
| `JWT_SECRET` | `your_super_secret_key_change_this` |
| `NODE_ENV` | `production` |

---

## ✅ Step 4: Install Dependencies

```bash
# Install MySQL2 driver
npm install mysql2

# Install Prisma (if not already installed)
npm install @prisma/client
npm install -D prisma
```

---

## ✅ Step 5: Run Prisma Migrations

### Generate Prisma Client

```bash
npx prisma generate
```

### Create and Apply Migrations

```bash
# Create migration
npx prisma migrate dev --name init_mysql

# Or directly push schema (for quick setup)
npx prisma db push
```

### Verify Tables

```bash
npx prisma studio
```

This opens a web interface at `http://localhost:5555` to view your database.

---

## ✅ Step 6: Migrate Data from SQLite (Optional)

If you have existing SQLite data, use the migration script:

```bash
node scripts/migrate-data.js
```

---

## ✅ Step 7: Test Local Connection

Create a test file to verify connection:

```javascript
// test-connection.js
const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT,
      ssl: { rejectUnauthorized: false }
    });

    console.log('✅ Connected to MySQL RDS!');
    
    const [rows] = await connection.execute('SELECT DATABASE() as db');
    console.log('📊 Current database:', rows[0].db);
    
    await connection.end();
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();
```

Run it:

```bash
node test-connection.js
```

---

## ✅ Step 8: Configure Serverless Framework

### Install Serverless Dependencies

```bash
npm install -D serverless serverless-http
```

### Create/Update `serverless.yml`

```yaml
service: ca-website-backend

provider:
  name: aws
  runtime: nodejs18.x
  region: ap-south-1
  stage: ${opt:stage, 'dev'}
  memorySize: 512
  timeout: 30
  
  environment:
    NODE_ENV: production
    DB_HOST: database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com
    DB_USER: admin
    DB_PASSWORD: ${env:DB_PASSWORD}
    DB_NAME: cawebsite
    DB_PORT: 3306
    DATABASE_URL: mysql://admin:${env:DB_PASSWORD}@database-3.cxggg2oo0ixf.ap-south-1.rds.amazonaws.com:3306/cawebsite
    JWT_SECRET: ${env:JWT_SECRET}

  iam:
    role:
      statements:
        - Effect: Allow
          Action:
            - logs:CreateLogGroup
            - logs:CreateLogStream
            - logs:PutLogEvents
          Resource: "*"

functions:
  api:
    handler: src/lambda.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
          cors: true
      - http:
          path: /
          method: ANY
          cors: true

plugins:
  - serverless-offline

custom:
  serverless-offline:
    httpPort: 5000
```

---

## ✅ Step 9: Create Lambda Handler

Update `src/lambda.js`:

```javascript
const serverless = require('serverless-http');
const app = require('./server');

// Wrap Express app for Lambda
module.exports.handler = serverless(app);
```

---

## ✅ Step 10: Deploy to AWS Lambda

### Set Environment Variables for Deployment

```bash
# Windows PowerShell
$env:DB_PASSWORD="admin8697"
$env:JWT_SECRET="your_super_secret_key_change_this"

# Then deploy
npx serverless deploy --stage prod
```

### Expected Output

```
✔ Service deployed to stack ca-website-backend-prod

endpoints:
  ANY - https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com/prod/{proxy+}
  ANY - https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com/prod

functions:
  api: ca-website-backend-prod-api
```

---

## ✅ Step 11: Test Deployed API

```bash
# Test health endpoint
curl https://xxxxxxxxxx.execute-api.ap-south-1.amazonaws.com/prod/health

# Test with Postman or your frontend
```

---

## 🔧 Troubleshooting

### Connection Timeout

**Problem:** Lambda can't connect to RDS

**Solution:**
1. Check Security Group allows inbound on port 3306
2. Ensure RDS is publicly accessible (or put Lambda in same VPC)
3. Verify database name exists: `SHOW DATABASES;`

### Authentication Failed

**Problem:** Access denied for user

**Solution:**
1. Verify credentials in `.env`
2. Check RDS user has proper permissions:
   ```sql
   GRANT ALL PRIVILEGES ON cawebsite.* TO 'admin'@'%';
   FLUSH PRIVILEGES;
   ```

### Prisma Migration Errors

**Problem:** Migration fails

**Solution:**
```bash
# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Or manually drop and recreate
DROP DATABASE cawebsite;
CREATE DATABASE cawebsite;
npx prisma db push
```

### Lambda Cold Start Issues

**Problem:** First request is slow

**Solution:**
- Increase Lambda memory (512MB → 1024MB)
- Use provisioned concurrency
- Implement connection pooling

---

## 📊 Database Schema

After migration, you should have these tables:

- `User` - User accounts
- `Admin` - Admin accounts
- `ServiceCategory` - Service categories
- `Service` - Individual services
- `Payment` - Payment records
- `Document` - Uploaded documents
- `SupportTicket` - Support tickets
- `Consultation` - Consultation requests
- `OTP` - OTP verification codes

---

## 🔐 Security Best Practices

1. **Change Default Password**
   ```sql
   ALTER USER 'admin'@'%' IDENTIFIED BY 'NewStrongPassword123!';
   ```

2. **Use AWS Secrets Manager**
   - Store DB credentials in Secrets Manager
   - Reference in Lambda environment variables

3. **Enable SSL/TLS**
   - Download RDS CA certificate
   - Update connection config

4. **Restrict Security Group**
   - Remove `0.0.0.0/0` after testing
   - Use VPC for Lambda-RDS communication

5. **Enable RDS Encryption**
   - Enable encryption at rest
   - Enable encryption in transit

---

## 📝 Next Steps

1. ✅ Verify all tables created successfully
2. ✅ Test all API endpoints
3. ✅ Set up automated backups
4. ✅ Configure CloudWatch monitoring
5. ✅ Implement CI/CD pipeline
6. ✅ Set up staging environment
7. ✅ Update frontend API URLs

---

## 🆘 Support

If you encounter issues:

1. Check CloudWatch Logs: **Lambda** → **Monitor** → **View logs in CloudWatch**
2. Test RDS connection from EC2 instance in same VPC
3. Verify all environment variables are set correctly
4. Check Prisma schema matches database structure

---

**Last Updated:** 2026-02-07
**Database:** MySQL 8.0 on AWS RDS
**Region:** ap-south-1 (Mumbai)

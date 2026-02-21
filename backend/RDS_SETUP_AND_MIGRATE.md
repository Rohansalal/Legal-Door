# Deploying RDS (MySQL) and Migrating Data

This guide covers setting up an AWS RDS MySQL instance and migrating your local SQLite data to it.

## 1. Create AWS RDS MySQL Instance

1.  Log in to the **AWS Console** and search for **RDS**.
2.  Click **Create database**.
3.  Choose **Standard create** > **MySQL**.
4.  **Edition**: MySQL Community.
5.  **Templates**: Select **Free tier** (if eligible) or **Dev/Test**.
6.  **Settings**:
    *   **DB Instance identifier**: `ca-website-backend`
    *   **Master username**: `admin`
    *   **Master password**: Choose a strong password.
7.  **Connectivity**:
    *   **Public access**: **Yes** (Required to connect from your local machine).
    *   **VPC security group**: Create new. Name it `rds-public-access`.
8.  **Create Database**.
    *   Wait 5-10 minutes for it to become "Available".
9.  **Security Group Config**:
    *   Click on the instance name.
    *   Click the **VPC security groups** link (active).
    *   Edit **Inbound rules**.
    *   Add Rule: Type `MySQL/Aurora`, Source `My IP` (to allow only your computer).

    > **IMPORTANT:** Your RDS instance `database-2` currently has **Public access: Disabled**. You CANNOT connect to it from your local machine to migrate data unless you change this setting to **Yes** temporarily in the AWS Console (Modify -> Connectivity -> Public access -> Yes).

## 2. Update Environment Configuration

Once the RDS instance is running, get the **Endpoint** (Connection URL) from the connectivity tab.

Update your `.env` file (or create one):

```ini
# Warning: Replace with your actual details
DATABASE_URL="mysql://admin:YOUR_PASSWORD@YOUR_ENDPOINT_URL:3306/ca_backend?connection_limit=5"
```

## 3. Prepare Codebase for MySQL

1.  **Update `prisma/schema.prisma`**:
    Change the provider from `sqlite` to `mysql`.

    ```prisma
    datasource db {
      provider = "mysql"
      url      = env("DATABASE_URL")
    }
    ```

2.  **Install MySQL Driver for Prisma**:
    Run the following to regenerate the client for MySQL:

    ```bash
    npx prisma generate
    ```

## 4. Migrate Schema (Create Tables)

Run this command to create the tables in your new RDS database:

```bash
npx prisma db push
```

*Note: `db push` is good for prototyping. For production, use `prisma migrate dev` if you have a stable migration history.*

## 5. Migrate Data (SQLite to MySQL)

If you have data in your local SQLite file (`prisma/dev.db`) that you want to move to RDS:

1.  Make sure you have installed `sqlite3`:
    ```bash
    npm install sqlite3 --save-dev
    ```
2.  Run the migration script:
    ```bash
    node scripts/migrate-data.js
    ```

## 6. Run Locally with RDS

Now you can test if your backend works with the remote database:

```bash
npm run dev
```

If the server starts and you can login/fetch data, the connection is successful!

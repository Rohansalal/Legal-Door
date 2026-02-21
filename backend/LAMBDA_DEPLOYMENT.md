# Deploying to AWS Lambda

This guide covers how to deploy the backend to AWS Lambda using the Serverless Framework.

## Prerequisites

1.  **AWS Credentials**: You need an Access Key ID and Secret Access Key from an AWS IAM User with `AdministratorAccess` (or sufficient permissions for CloudFormation, Lambda, API Gateway, S3, IAM).
2.  **Node.js**: Ensure Node.js is installed.

## Setup Steps

We have already configured `serverless.yml` and `src/lambda.js` for you.

### 1. Install Dependencies

Clean install is recommended to ensure correct versions of Serverless framework.

```bash
# Remove existing modules if any issues arise
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Install dependencies
npm install
```

### 2. Generate Prisma Client

We configured `prisma/schema.prisma` to include binaries for AWS Lambda (Linux).

```bash
npx prisma generate
```

### 3. Configure AWS Credentials

Run the following command (replace keys with your own):

```bash
npx serverless config credentials --provider aws --key YOUR_ACCESS_KEY --secret YOUR_SECRET_KEY
```

> **Note**: This sets up the credentials profile `default` in `~/.aws/credentials`.

### 4. Deploy

To deploy your application:

```bash
npm run deploy
```

This runs `serverless deploy`.

### 5. Deployment Output

Upon success, you will see output like:

```
Deploying ca-website-backend to stage dev (us-east-1)

✔ Service deployed to stack ca-website-backend-dev (100s)

endpoint: GET - https://xxxxxx.execute-api.us-east-1.amazonaws.com/
functions:
  api: ca-website-backend-dev-api (15 MB)
```

The `endpoint` URL is your base API URL.

## Local Development with Serverless Offline

You can test the Lambda function locally:

```bash
npm run offline
```

This starts a local server on `http://localhost:3000`.

## Troubleshooting

- **Database Connection**: Ensure your `DATABASE_URL` in `.env` points to a database accessible from the Internet (e.g., RDS instance with Public Access or inside the same VPC). Lambda requires VPC configuration to access private RDS instances.
- **Size Limits**: Lambda has a 50MB (zipped) code limit. If deployment fails due to size, check `node_modules` size.
- **Cold Starts**: Lambda functions sleep after inactivity. The first request might take a few seconds.

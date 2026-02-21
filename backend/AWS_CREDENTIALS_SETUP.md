# AWS Credentials Setup Guide

## 🔐 Configure AWS Credentials for Serverless Deployment

You need to configure AWS credentials before deploying to Lambda. Here are the steps:

---

## Option 1: Using AWS CLI (Recommended)

### Step 1: Install AWS CLI

Download and install from: https://aws.amazon.com/cli/

### Step 2: Configure AWS Credentials

```bash
aws configure
```

You'll be prompted for:
- **AWS Access Key ID**: Get from AWS Console → IAM → Users → Security credentials
- **AWS Secret Access Key**: Get from AWS Console (shown only once when created)
- **Default region**: `ap-south-1` (Mumbai)
- **Default output format**: `json`

---

## Option 2: Manual Configuration

### Create AWS Credentials File

**Windows:** `C:\Users\YOUR_USERNAME\.aws\credentials`

```ini
[default]
aws_access_key_id = YOUR_ACCESS_KEY_ID
aws_secret_access_key = YOUR_SECRET_ACCESS_KEY
```

**Config file:** `C:\Users\YOUR_USERNAME\.aws\config`

```ini
[default]
region = ap-south-1
output = json
```

---

## Option 3: Environment Variables

Set these in PowerShell before deploying:

```powershell
$env:AWS_ACCESS_KEY_ID="YOUR_ACCESS_KEY_ID"
$env:AWS_SECRET_ACCESS_KEY="YOUR_SECRET_ACCESS_KEY"
$env:AWS_REGION="ap-south-1"
```

---

## 🔑 Getting AWS Access Keys

### Step 1: Go to AWS Console
1. Login to https://console.aws.amazon.com/
2. Go to **IAM** (Identity and Access Management)

### Step 2: Create IAM User (if you don't have one)
1. Click **Users** → **Create user**
2. Username: `serverless-deploy` (or any name)
3. Check **Provide user access to the AWS Management Console** (optional)
4. Click **Next**

### Step 3: Attach Policies
Attach these policies for Serverless deployment:
- `AdministratorAccess` (for full access - use carefully!)
- OR create a custom policy with these permissions:
  - CloudFormation (full)
  - S3 (full)
  - Lambda (full)
  - API Gateway (full)
  - IAM (limited)
  - CloudWatch Logs (full)

### Step 4: Create Access Key
1. Go to **Users** → Select your user
2. Click **Security credentials** tab
3. Scroll to **Access keys**
4. Click **Create access key**
5. Choose **Command Line Interface (CLI)**
6. Click **Next** → **Create access key**
7. **⚠️ IMPORTANT:** Copy both keys immediately (secret key shown only once!)

---

## ✅ Verify AWS Credentials

Test if credentials are working:

```bash
aws sts get-caller-identity
```

Expected output:
```json
{
    "UserId": "AIDAXXXXXXXXXXXXXXXXX",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/serverless-deploy"
}
```

---

## 🚀 Deploy After Credentials Setup

Once credentials are configured:

```powershell
# Set environment variables
$env:DB_PASSWORD="admin8697"
$env:JWT_SECRET="your_super_secret_key_change_this"

# Deploy to production
npx serverless deploy --stage prod
```

---

## 🔒 Security Best Practices

1. **Never commit credentials to Git**
   - Add `.aws/` to `.gitignore`
   - Use environment variables in CI/CD

2. **Use IAM Roles for EC2/Lambda**
   - Attach roles instead of hardcoding keys

3. **Rotate Access Keys Regularly**
   - Change keys every 90 days

4. **Use Least Privilege**
   - Only grant necessary permissions

5. **Enable MFA**
   - Add multi-factor authentication to IAM user

---

## 🆘 Troubleshooting

### Error: "Could not load credentials"
- Check if `~/.aws/credentials` file exists
- Verify access keys are correct
- Try `aws configure` again

### Error: "Access Denied"
- Check IAM user has necessary permissions
- Verify policies are attached correctly

### Error: "Invalid security token"
- Access keys might be deactivated
- Create new access keys

---

## 📝 Next Steps After Credentials Setup

1. ✅ Configure AWS credentials (this guide)
2. ✅ Login to Serverless Dashboard (already done)
3. ✅ Run deployment command
4. ✅ Get API Gateway URL
5. ✅ Update frontend with new URL

---

**Need Help?** Check AWS documentation: https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-files.html

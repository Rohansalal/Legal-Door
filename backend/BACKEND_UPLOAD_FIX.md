# Backend Document Upload Fix (Lambda Filesystem Issue)

## The Problem
You were encountering a **CORS error** (`Access-Control-Allow-Origin missing`) when uploading documents. 

**Real Root Cause:**
The error was actually a **System Crash (500 Internal Server Error)** that was masked as a CORS error.
- Your code was trying to save uploaded files to the local filesystem (`path.join(__dirname, '../../uploads')`).
- **AWS Lambda has a Read-Only Filesystem**. You cannot write to the project directory in Lambda.
- When the code tried to write the file, it crashed.
- API Gateway returned a generic 500 error, which does **not** include CORS headers.
- The browser saw the missing headers and reported it as a CORS error.

## The Fix Applied
I have modified `src/controllers/documentController.js` and `src/app.js` to detect when running in Lambda:

1. **Uploads**: Now saves to `/tmp/uploads/documents` instead of the read-only application directory.
2. **Downloads**: Now looks for files in `/tmp` when on Lambda.
3. **Static Files**: Serves from `/tmp/uploads` on Lambda.

## ⚠️ CRITICAL WARNING: Temporary Storage Only
AWS Lambda `/tmp` directory is **ephemeral**. 
- Files uploaded here will **disappear** when the Lambda function shuts down (usually after 15-30 minutes of inactivity).
- **This fix allows the upload to succeed without crashing**, effectively fixing the "CORS error".
- **For Production**: You MUST update the backend to upload files to **AWS S3** for permanent storage. The current implementation does not support persistent file storage on Lambda.

## How to Deploy
You must redeploy the backend for these changes to take effect.

1. Open a terminal in `backend` directory:
   ```powershell
   cd "C:\Users\Rohan Salal\OneDrive\Desktop\CA website\backend"
   ```

2. Run the deployment:
   ```powershell
   npm run deploy
   # OR
   serverless deploy
   ```

3. After deployment, try uploading a document on the frontend. It should now succeed (Success message, 200 OK), resolving the CORS error.

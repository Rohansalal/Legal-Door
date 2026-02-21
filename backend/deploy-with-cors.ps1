# Update Backend CORS and Redeploy to Production
# This script helps you configure CORS for your Amplify frontend

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Backend CORS Configuration & Deploy  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get current directory
$backendDir = "C:\Users\Rohan Salal\OneDrive\Desktop\CA website\backend"

# Check if we're in the right directory
if (-not (Test-Path $backendDir)) {
    Write-Host "❌ Backend directory not found!" -ForegroundColor Red
    Write-Host "Expected: $backendDir" -ForegroundColor Yellow
    exit 1
}

Set-Location $backendDir

Write-Host "📍 Current directory: $backendDir" -ForegroundColor Green
Write-Host ""

# Prompt for Amplify URL
Write-Host "🌐 Enter your AWS Amplify URL" -ForegroundColor Yellow
Write-Host "   Example: https://main.d1234567890.amplifyapp.com" -ForegroundColor Gray
Write-Host ""
$amplifyUrl = Read-Host "Amplify URL"

if ([string]::IsNullOrWhiteSpace($amplifyUrl)) {
    Write-Host "❌ Amplify URL is required!" -ForegroundColor Red
    exit 1
}

# Remove trailing slash if present
$amplifyUrl = $amplifyUrl.TrimEnd('/')

Write-Host ""
Write-Host "✅ Amplify URL: $amplifyUrl" -ForegroundColor Green
Write-Host ""

# Set environment variables
Write-Host "🔧 Setting environment variables..." -ForegroundColor Cyan
$env:FRONTEND_URL = $amplifyUrl
$env:CORS_ORIGIN = "$amplifyUrl,http://localhost:5173,http://localhost:5000"

Write-Host "   FRONTEND_URL = $env:FRONTEND_URL" -ForegroundColor Gray
Write-Host "   CORS_ORIGIN = $env:CORS_ORIGIN" -ForegroundColor Gray
Write-Host ""

# Check if DB_PASSWORD and JWT_SECRET are set
if ([string]::IsNullOrWhiteSpace($env:DB_PASSWORD)) {
    Write-Host "⚠️  DB_PASSWORD not set in environment" -ForegroundColor Yellow
    Write-Host "   Please enter your database password:" -ForegroundColor Yellow
    $securePassword = Read-Host "DB Password" -AsSecureString
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    )
}

if ([string]::IsNullOrWhiteSpace($env:JWT_SECRET)) {
    Write-Host "⚠️  JWT_SECRET not set in environment" -ForegroundColor Yellow
    Write-Host "   Using value from .env file (if exists)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Deploying to production..." -ForegroundColor Cyan
Write-Host ""

# Deploy
try {
    npx serverless deploy --stage prod
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  ✅ Deployment Successful!            " -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 Next Steps:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "1. Configure AWS Amplify Environment Variables:" -ForegroundColor White
        Write-Host "   Go to: https://console.aws.amazon.com/amplify/" -ForegroundColor Gray
        Write-Host "   → Your App → App settings → Environment variables" -ForegroundColor Gray
        Write-Host ""
        Write-Host "2. Add this variable:" -ForegroundColor White
        Write-Host "   VITE_API_BASE_URL = https://wybui613ll.execute-api.ap-south-1.amazonaws.com/prod/api" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "3. Trigger Amplify deployment:" -ForegroundColor White
        Write-Host "   - Push to Git, or" -ForegroundColor Gray
        Write-Host "   - Click 'Run build' in Amplify Console" -ForegroundColor Gray
        Write-Host ""
        Write-Host "4. Test the integration:" -ForegroundColor White
        Write-Host "   - Open your Amplify app" -ForegroundColor Gray
        Write-Host "   - Try logging in" -ForegroundColor Gray
        Write-Host "   - Check browser console for errors" -ForegroundColor Gray
        Write-Host ""
        Write-Host "📖 For detailed instructions, see:" -ForegroundColor Cyan
        Write-Host "   AMPLIFY_DEPLOYMENT_STEPS.md" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "❌ Deployment failed!" -ForegroundColor Red
        Write-Host "Check the error messages above." -ForegroundColor Yellow
        Write-Host ""
        exit 1
    }
} catch {
    Write-Host ""
    Write-Host "❌ Error during deployment:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

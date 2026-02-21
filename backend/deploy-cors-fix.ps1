# Fix and Deploy Backend with CORS Configuration
# This script redeploys the backend to AWS Lambda with proper CORS settings

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "   CORS Fix - Backend Deployment Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to backend directory
Set-Location "c:\Users\Rohan Salal\OneDrive\Desktop\CA website\backend"

Write-Host "[1/4] Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "`n[2/4] Running Prisma generate..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}

Write-Host "`n[3/4] Deploying to AWS Lambda (prod stage)..." -ForegroundColor Yellow
npm run deploy
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    exit 1
}

Write-Host "`n[4/4] Testing API endpoint..." -ForegroundColor Yellow
$apiUrl = "https://wybui613ll.execute-api.ap-south-1.amazonaws.com/prod/health"
try {
    $response = Invoke-RestMethod -Uri $apiUrl -Method Get
    Write-Host "✅ API Health Check: $($response.status)" -ForegroundColor Green
}
catch {
    Write-Host "⚠️  Could not reach health endpoint, but deployment may still be successful" -ForegroundColor Yellow
}

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "   Deployment Complete!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Test the frontend at: https://www.caavinash.in" -ForegroundColor White
Write-Host "2. Check browser console for CORS errors" -ForegroundColor White
Write-Host "3. If issues persist, check CloudWatch logs in AWS Console" -ForegroundColor White
Write-Host ""

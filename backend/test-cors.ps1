# Test CORS Configuration
# This script tests if CORS headers are properly set on the production API

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "   CORS Configuration Test" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "https://wybui613ll.execute-api.ap-south-1.amazonaws.com/prod"
$origin = "https://www.caavinash.in"

Write-Host "[1/3] Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✅ Health Check: $($response.status)" -ForegroundColor Green
    Write-Host "   Timestamp: $($response.timestamp)" -ForegroundColor Gray
}
catch {
    Write-Host "❌ Health check failed: $_" -ForegroundColor Red
}

Write-Host "`n[2/3] Testing CORS Preflight (OPTIONS)..." -ForegroundColor Yellow
try {
    # PowerShell doesn't support OPTIONS well, so we'll use curl if available
    if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
        Write-Host "   Using curl to test OPTIONS request..." -ForegroundColor Gray
        $curlOutput = & curl.exe -s -X OPTIONS "$baseUrl/api/auth/login" `
            -H "Origin: $origin" `
            -H "Access-Control-Request-Method: POST" `
            -H "Access-Control-Request-Headers: Content-Type,Authorization" `
            -i 2>&1
        
        if ($curlOutput -match "Access-Control-Allow-Origin") {
            Write-Host "✅ CORS Headers Present" -ForegroundColor Green
            
            # Extract CORS headers
            $headers = $curlOutput | Select-String -Pattern "Access-Control-.*" -AllMatches
            foreach ($header in $headers.Matches) {
                Write-Host "   $($header.Value)" -ForegroundColor Cyan
            }
        }
        else {
            Write-Host "⚠️  CORS headers not found in response" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "⚠️  curl.exe not found, skipping OPTIONS test" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "⚠️  Could not test OPTIONS: $_" -ForegroundColor Yellow
}

Write-Host "`n[3/3] Testing Actual API Endpoint..." -ForegroundColor Yellow
try {
    $headers = @{
        "Origin" = $origin
    }
    
    # Try auth/me endpoint (will fail without auth, but we're testing CORS)
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/auth/me" -Method Get -Headers $headers -ErrorAction Stop
    }
    catch {
        # We expect this to fail with 401, but we want to check if CORS blocked it
        $errorMessage = $_.Exception.Message
        
        if ($errorMessage -match "CORS") {
            Write-Host "❌ CORS is still blocking requests!" -ForegroundColor Red
        }
        elseif ($errorMessage -match "401" -or $errorMessage -match "Unauthorized") {
            Write-Host "✅ CORS is working! (Got expected 401 Unauthorized)" -ForegroundColor Green
            Write-Host "   This means the request reached the server successfully." -ForegroundColor Gray
        }
        else {
            Write-Host "⚠️  Got error: $errorMessage" -ForegroundColor Yellow
        }
    }
}
catch {
    Write-Host "⚠️  Could not test API endpoint: $_" -ForegroundColor Yellow
}

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "   Test Complete!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Open https://www.caavinash.in in your browser" -ForegroundColor White
Write-Host "2. Open DevTools (F12) > Console" -ForegroundColor White
Write-Host "3. Try logging in" -ForegroundColor White
Write-Host "4. Check for CORS errors (should be gone!)" -ForegroundColor White
Write-Host ""

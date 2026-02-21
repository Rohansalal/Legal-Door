$path = "node_modules/.prisma/client"
if (Test-Path $path) {
    Get-ChildItem -Path $path -Filter "*.tmp*" | Remove-Item -Force -Verbose
    Get-ChildItem -Path $path -Filter "*windows*" | Remove-Item -Force -Verbose
    Get-ChildItem -Path $path -Filter "*rhel-openssl-1.0.x*" | Remove-Item -Force -Verbose
    Write-Host "Cleanup complete."
} else {
    Write-Host "Path $path not found."
}

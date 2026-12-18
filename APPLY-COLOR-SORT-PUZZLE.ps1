$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

$staleFiles = @(
    "tests\game-loader\sort-flow-published.test.ts"
)

foreach ($relativePath in $staleFiles) {
    $path = Join-Path $projectRoot $relativePath
    if (Test-Path $path) {
        Remove-Item -LiteralPath $path -Force
        Write-Host "Removed stale test: $relativePath" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Color Sort Puzzle files are in place." -ForegroundColor Green
Write-Host "Next run: npm run typecheck; npm run lint; npm run test; npm run build" -ForegroundColor Cyan

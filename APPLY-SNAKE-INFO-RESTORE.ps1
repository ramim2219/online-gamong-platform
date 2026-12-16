$ErrorActionPreference = "Stop"

$projectRoot = (Get-Location).Path
if (-not (Test-Path (Join-Path $projectRoot "package.json"))) {
    throw "Run this script from the gaming-platform project root (the folder containing package.json)."
}

$overlay = Join-Path $projectRoot "components\games\player\GameOverlay.tsx"
if (-not (Test-Path $overlay)) {
    throw "GameOverlay.tsx was not found. Extract the ZIP into the project root first."
}

# This test belongs to Sort & Flow 3D, which was intentionally removed.
$staleSortFlowTest = Join-Path $projectRoot "tests\game-loader\sort-flow-published.test.ts"
if (Test-Path $staleSortFlowTest) {
    Remove-Item $staleSortFlowTest -Force
    Write-Host "Removed stale Sort & Flow publication test." -ForegroundColor Green
}

Write-Host "Snake information buttons restored in GameOverlay.tsx." -ForegroundColor Green
Write-Host "About, How to Play, Tips & Tricks, and Controls & Rules are restored." -ForegroundColor Green
Write-Host "Now run: npm run typecheck; npm run lint; npm run test; npm run build" -ForegroundColor Cyan

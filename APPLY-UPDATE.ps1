$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Applying Gaming Platform update..." -ForegroundColor Cyan

# Sort & Flow 3D was removed from this build. Remove stale local files that
# may remain because Expand-Archive does not delete files absent from a ZIP.
$stalePaths = @(
    "games\sort-flow-3d",
    "tests\sort-flow-3d",
    "tests\game-loader\sort-flow-published.test.ts",
    "public\games\sort-flow-3d",
    "docs\SORT_FLOW_3D_DEVELOPMENT_PLAN.md"
)

foreach ($relativePath in $stalePaths) {
    $fullPath = Join-Path $projectRoot $relativePath

    if (Test-Path -LiteralPath $fullPath) {
        Remove-Item -LiteralPath $fullPath -Recurse -Force
        Write-Host "Removed stale path: $relativePath" -ForegroundColor Yellow
    }
}

# Clear Next.js development/build caches so removed dynamic imports are not
# retained by an old incremental compilation.
foreach ($cachePath in @(".next", ".next-dev")) {
    $fullPath = Join-Path $projectRoot $cachePath

    if (Test-Path -LiteralPath $fullPath) {
        Remove-Item -LiteralPath $fullPath -Recurse -Force
        Write-Host "Cleared cache: $cachePath" -ForegroundColor Yellow
    }
}

Write-Host "Update applied. Run typecheck, lint, tests and build." -ForegroundColor Green

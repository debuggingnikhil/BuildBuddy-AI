# BuildBuddy AI - One-Command Local Launcher (Windows PowerShell)
# Loads optional .env variables (GEMINI_API_KEY, ANTHROPIC_API_KEY, JWT_SECRET)
# and starts both the Spring Boot backend (port 8080) and React Vite frontend (port 5173).

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $env:JAVA_HOME) {
    $jdk = Get-ChildItem "C:\Program Files\Java" -Directory -Filter "jdk*" -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending |
        Select-Object -First 1
    if ($jdk) {
        $env:JAVA_HOME = $jdk.FullName
        Write-Host "Using JAVA_HOME=$($env:JAVA_HOME)" -ForegroundColor Cyan
    }
}

$envFile = Join-Path $Root ".env"
if (Test-Path $envFile) {
    Write-Host "Loading environment variables from .env ..." -ForegroundColor Cyan
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $parts = $line.Split("=", 2)
            $key = $parts[0].Trim()
            $val = $parts[1].Trim().Trim('"').Trim("'")
            if ($key) {
                [System.Environment]::SetEnvironmentVariable($key, $val, "Process")
            }
        }
    }
}

Write-Host "Starting BuildBuddy AI Backend on http://localhost:8080 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$Root\backend'; `$env:JAVA_HOME='$env:JAVA_HOME'; `$env:GEMINI_API_KEY='$env:GEMINI_API_KEY'; `$env:ANTHROPIC_API_KEY='$env:ANTHROPIC_API_KEY'; `$env:JWT_SECRET='$env:JWT_SECRET'; .\mvnw.cmd spring-boot:run"
)

Write-Host "Starting BuildBuddy AI Frontend on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$Root\frontend'; npm.cmd run dev"
)

Write-Host ""
Write-Host "Both servers are starting in separate PowerShell windows." -ForegroundColor Yellow
Write-Host "  Frontend: http://localhost:5173"
Write-Host "  API:      http://localhost:8080/api/health"
Write-Host "  H2 DB:    http://localhost:8080/h2-console"
Write-Host "  Demo login: demo@buildbuddy.ai / DemoPass123!"

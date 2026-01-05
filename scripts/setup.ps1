# PowerShell setup script for Debook backend

Write-Host "Setting up Debook backend..." -ForegroundColor Green

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "Please update .env with your database credentials" -ForegroundColor Yellow
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Green
npm install

# Run migrations
Write-Host "Running database migrations..." -ForegroundColor Green
npm run migration:run

Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Start the server with: npm run dev" -ForegroundColor Cyan


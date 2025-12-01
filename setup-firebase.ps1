# Firebase Setup Helper Script
# This script helps you set up your Firebase configuration

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Test Drive Tracker - Firebase Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Step 1: Get your Firebase Configuration" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow
Write-Host "1. Go to: https://console.firebase.google.com/" -ForegroundColor White
Write-Host "2. Select your project" -ForegroundColor White
Write-Host "3. Click the gear icon ⚙️ > Project Settings" -ForegroundColor White
Write-Host "4. Scroll to 'Your apps' section" -ForegroundColor White
Write-Host "5. If no web app exists, click '</>' button to add one" -ForegroundColor White
Write-Host "6. Copy the firebaseConfig object values" -ForegroundColor White
Write-Host ""

Write-Host "Step 2: Configure Web Portal" -ForegroundColor Yellow
Write-Host "----------------------------" -ForegroundColor Yellow

$webEnvPath = "web-portal\.env"
if (Test-Path $webEnvPath) {
    Write-Host "✓ .env file already exists in web-portal" -ForegroundColor Green
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Skipping web portal configuration" -ForegroundColor Yellow
    } else {
        Copy-Item "web-portal\.env.template" $webEnvPath
        Write-Host "✓ Created new .env file in web-portal" -ForegroundColor Green
        Write-Host "Please edit web-portal\.env and add your Firebase credentials" -ForegroundColor Cyan
    }
} else {
    Copy-Item "web-portal\.env.template" $webEnvPath
    Write-Host "✓ Created .env file in web-portal" -ForegroundColor Green
    Write-Host "Please edit web-portal\.env and add your Firebase credentials" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "Step 3: Configure Mobile App" -ForegroundColor Yellow
Write-Host "----------------------------" -ForegroundColor Yellow

$mobileEnvPath = "mobile-app\.env"
if (Test-Path $mobileEnvPath) {
    Write-Host "✓ .env file already exists in mobile-app" -ForegroundColor Green
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Skipping mobile app configuration" -ForegroundColor Yellow
    } else {
        Copy-Item "mobile-app\.env.template" $mobileEnvPath
        Write-Host "✓ Created new .env file in mobile-app" -ForegroundColor Green
        Write-Host "Please edit mobile-app\.env and add your Firebase credentials" -ForegroundColor Cyan
        Write-Host "Remember to use EXPO_PUBLIC_ prefix!" -ForegroundColor Yellow
    }
} else {
    Copy-Item "mobile-app\.env.template" $mobileEnvPath
    Write-Host "✓ Created .env file in mobile-app" -ForegroundColor Green
    Write-Host "Please edit mobile-app\.env and add your Firebase credentials" -ForegroundColor Cyan
    Write-Host "Remember to use EXPO_PUBLIC_ prefix!" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 4: Next Actions" -ForegroundColor Yellow
Write-Host "-------------------" -ForegroundColor Yellow
Write-Host "1. Edit the .env files with your Firebase credentials" -ForegroundColor White
Write-Host "2. Deploy Firebase security rules: cd firebase && firebase deploy --only firestore:rules,storage:rules" -ForegroundColor White
Write-Host "3. Create initial admin user (see QUICK_START.md Step 3)" -ForegroundColor White
Write-Host "4. Test web portal: cd web-portal && npm run dev" -ForegroundColor White
Write-Host "5. Test mobile app: cd mobile-app && npx expo start" -ForegroundColor White
Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Setup helper completed!" -ForegroundColor Green
Write-Host "See QUICK_START.md for detailed instructions" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

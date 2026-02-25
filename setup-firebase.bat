@echo off
REM Firebase Cloud Functions Setup Script for Windows

echo.
echo ========================================
echo Firebase Cloud Functions Setup
echo ========================================
echo.

REM Check if Firebase CLI is installed
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Firebase CLI is not installed
    echo Please run: npm install -g firebase-tools
    echo Then run this script again
    pause
    exit /b 1
)

echo [✓] Firebase CLI found

REM Check if .firebaserc exists
if not exist ".firebaserc" (
    echo [!] .firebaserc not found
    pause
    exit /b 1
)

REM Check project ID
for /f "tokens=*" %%a in ('findstr "default" .firebaserc ^| findstr /o "YOUR_PROJECT_ID"') do (
    if not "%%a"=="" (
        echo [!] Please update .firebaserc with your Firebase Project ID first
        echo Edit .firebaserc and replace YOUR_PROJECT_ID with your actual project ID
        pause
        exit /b 1
    )
)

echo [✓] Firebase project configured

REM Install functions dependencies
echo.
echo Installing functions dependencies...
cd functions
call npm install
cd ..

if %errorlevel% neq 0 (
    echo [!] Failed to install dependencies
    pause
    exit /b 1
)

echo [✓] Dependencies installed

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Set environment variables:
echo    firebase functions:config:set ^
echo      mongo.uri="your_mongo_uri" ^
echo      jwt.secret="your_secret"
echo.
echo 2. Test locally (optional):
echo    firebase emulators:start --only functions
echo.
echo 3. Deploy to Firebase:
echo    firebase deploy --only functions
echo.
echo For detailed instructions, see FIREBASE_DEPLOYMENT_GUIDE.md
echo.
pause

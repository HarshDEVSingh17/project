#!/bin/bash
# Firebase Cloud Functions Setup Script for Linux/Mac

echo ""
echo "========================================"
echo "Firebase Cloud Functions Setup"
echo "========================================"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "[!] Firebase CLI is not installed"
    echo "Please run: npm install -g firebase-tools"
    echo "Then run this script again"
    exit 1
fi

echo "[✓] Firebase CLI found"

# Check if .firebaserc exists
if [ ! -f ".firebaserc" ]; then
    echo "[!] .firebaserc not found"
    exit 1
fi

# Check project ID
if grep -q "YOUR_PROJECT_ID" .firebaserc; then
    echo "[!] Please update .firebaserc with your Firebase Project ID first"
    echo "Edit .firebaserc and replace YOUR_PROJECT_ID with your actual project ID"
    exit 1
fi

echo "[✓] Firebase project configured"

# Install functions dependencies
echo ""
echo "Installing functions dependencies..."
cd functions
npm install
cd ..

if [ $? -ne 0 ]; then
    echo "[!] Failed to install dependencies"
    exit 1
fi

echo "[✓] Dependencies installed"

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Set environment variables:"
echo "   firebase functions:config:set \\"
echo "     mongo.uri=\"your_mongo_uri\" \\"
echo "     jwt.secret=\"your_secret\""
echo ""
echo "2. Test locally (optional):"
echo "   firebase emulators:start --only functions"
echo ""
echo "3. Deploy to Firebase:"
echo "   firebase deploy --only functions"
echo ""
echo "For detailed instructions, see FIREBASE_DEPLOYMENT_GUIDE.md"
echo ""

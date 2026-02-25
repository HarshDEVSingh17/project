# Firebase Deployment - Quick Reference

## 5-Minute Quick Start

### Prerequisites
- Firebase project created at https://console.firebase.google.com
- MongoDB Atlas account with a cluster
- Node.js installed

### Step 1: Get Your Firebase Project ID

From [Firebase Console](https://console.firebase.google.com):
- Click on your project
- Go to Settings (gear icon) → Project settings
- Copy your **Project ID** (format: `project-name-123ab`)

### Step 2: Update .firebaserc

Open `c:\project\.firebaserc`:

```json
{
  "projects": {
    "default": "PASTE_YOUR_PROJECT_ID_HERE"
  }
}
```

Save the file.

### Step 3: Prepare MongoDB Connection String

From [MongoDB Atlas](https://www.mongodb.com/cloud/atlas):
1. Go to your cluster → Connect
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your actual password
5. Replace `<database>` with `booking-app`

Example:
```
mongodb+srv://username:password@cluster0.xyzabc.mongodb.net/booking-app?retryWrites=true&w=majority
```

### Step 4: Install Firebase CLI

Open PowerShell as Admin:

```powershell
npm install -g firebase-tools
```

### Step 5: Login to Firebase

```powershell
firebase login
```

A browser window will open. Authenticate with your Google account.

### Step 6: Set Environment Variables

Replace with your actual values:

```powershell
firebase functions:config:set `
  mongo.uri="mongodb+srv://username:password@cluster0.xyzabc.mongodb.net/booking-app" `
  jwt.secret="use_a_strong_secret_key_here_min_32_chars" `
  jwt.expire="30d" `
  client.url="http://localhost:3000"
```

### Step 7: Install Functions Dependencies

```powershell
cd functions
npm install
cd ..
```

### Step 8: Deploy!

```powershell
firebase deploy --only functions
```

Wait for deployment to complete. You'll see:

```
✓ functions[api]: Deployed successfully
Function URL: https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

## Your API is Live! 🎉

### API Base URL
```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

### Example API Calls

**Health Check:**
```bash
curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/health
```

**Login:**
```bash
curl -X POST https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

**Get Products:**
```bash
curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/products
```

### Update Frontend URL

In your frontend React app, update the API base URL:

```javascript
// frontend/src/services/api.js or similar
const API_BASE = 'https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api';
```

## Common Issues & Fixes

### "MONGO_URI not defined"
**Solution:** Verify config was set:
```powershell
firebase functions:config:get
```

Should show your mongo.uri. If not, set it again:
```powershell
firebase functions:config:set mongo.uri="your_connection_string"
firebase deploy --only functions
```

### "Function takes too long to start"
**This is normal!** First request from cold start takes 5-10 seconds. Subsequent requests are fast.

### "MongoDB connection refused"
**Solution in MongoDB Atlas:**
1. Go to Network Access
2. Add IP address: 0.0.0.0/0 (allows all Firebase IPs)
3. Click Confirm

### "Permission denied" during deploy
**Solution:** Enable billing in Google Cloud Console
1. Go to https://cloud.google.com/console
2. Select your project
3. Enable billing

### "Module not found"
**Solution:** Reinstall dependencies:
```powershell
cd functions
rm -r node_modules
npm install
cd ..
firebase deploy --only functions
```

## Monitoring Your Functions

### View Logs
```powershell
firebase functions:log
```

### Monitor in Firebase Console
1. Go to Firebase Console
2. Select your project
3. Go to Functions
4. Click on the function and see real-time logs

### Monitor Costs
1. Open Google Cloud Console: https://console.cloud.google.com
2. Go to Billing → Reports
3. Filter by Cloud Functions

## Useful Commands

```powershell
# Check current config
firebase functions:config:get

# Update config
firebase functions:config:set mongo.uri="new_value"

# Redeploy
firebase deploy --only functions

# Delete function (rarely needed)
firebase functions:delete api

# Stop emulator (if running)
# Press Ctrl+C

# Real-time logs
firebase functions:log --follow
```

## Need Help?

1. Check [Firebase Docs](https://firebase.google.com/docs/functions)
2. Read logs in Firebase Console
3. Review the main [FIREBASE_DEPLOYMENT_GUIDE.md](./FIREBASE_DEPLOYMENT_GUIDE.md)
4. Check MongoDB Atlas connection guide

---

**Deployed? Update these:**
- [ ] Frontend API URL
- [ ] CORS origin in environment variables
- [ ] Postman/API collection with new base URL
- [ ] Any hardcoded localhost references

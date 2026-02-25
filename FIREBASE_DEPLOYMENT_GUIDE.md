# Firebase Cloud Functions Deployment Guide

## Prerequisites

1. **Firebase Project**: Create one at [Firebase Console](https://console.firebase.google.com)
2. **Google Cloud Project**: Associated with your Firebase project (created automatically)
3. **MongoDB Atlas**: Use MongoDB Atlas for cloud hosting (or MongoDB with IP whitelist)

## Setup Instructions

### Step 1: Install Firebase CLI (Windows PowerShell as Admin)

```powershell
npm install -g firebase-tools
```

### Step 2: Login to Firebase

```powershell
firebase login
```

This will open a browser to authenticate your Google account.

### Step 3: Update .firebaserc with Your Project

Edit `.firebaserc` and replace `YOUR_PROJECT_ID`:

```json
{
  "projects": {
    "default": "YOUR_ACTUAL_PROJECT_ID"
  }
}
```

Get your project ID from Firebase Console (Project Settings).

### Step 4: Set Environment Variables

#### Option A: Using Firebase Config (Recommended)

```powershell
cd project
firebase functions:config:set mongo.uri="mongodb+srv://username:password@cluster.mongodb.net/booking-app" jwt.secret="your_jwt_secret_key" jwt.expire="30d" client.url="http://localhost:3000"
```

Then access in functions/index.js:
```javascript
const mongoUri = functions.config().mongo.uri;
```

#### Option B: Using .env file in functions/ folder

Create `functions/.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/booking-app
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
NODE_ENV=production
```

### Step 5: Install Dependencies

```powershell
cd functions
npm install
cd ..
```

### Step 6: Test Locally (Optional)

```powershell
firebase emulators:start --only functions
```

Access locally at: `http://localhost:5001/YOUR_PROJECT_ID/us-central1/api`

### Step 7: Deploy to Firebase

```powershell
firebase deploy --only functions
```

The deployment will show you the function URL, which will look like:
```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

## Important Notes

### MongoDB Connection

For production, use **MongoDB Atlas** with:
1. Create a MongoDB Atlas cluster
2. Create database user with strong password
3. Add Firebase IP addresses to IP whitelist (or allow all: 0.0.0.0/0)
4. Copy connection string to MONGO_URI

### Environment Variables in Production

Set via Firebase Console:
1. Go to Firebase Console → Functions → Runtime Settings
2. Add environment variables there
3. Or use CLI: `firebase functions:config:set ...`

### API Endpoint

After deployment, your API will be at:
```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

All routes will be:
```
POST https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/auth/login
GET https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/products
POST https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/seed/database
... etc
```

### Monitoring & Logs

View function logs:
```powershell
firebase functions:log
```

Or in Firebase Console → Functions → Logs tab

### Cost Optimization

- Free tier: 2M invocations/month
- Cold start: First request takes ~5-10 seconds (normal)
- Use HTTP functions (cheaper than Firestore triggers)
- Monitor usage in Google Cloud Console

## Troubleshooting

### "MONGO_URI not found"
- Ensure you set config variables via `firebase functions:config:set`
- Or add to functions/.env file

### "Cannot find module"
- Run `npm install` in the `functions/` directory
- Check node_modules exists in `functions/`

### "Permission denied"
- Check Firebase project permissions in Google Cloud Console
- Ensure billing is enabled

### MongoDB Connection Refused
- Whitelist Firebase IP in MongoDB Atlas
- Or use IP whitelist: 0.0.0.0/0 (less secure)
- Test connection string locally first

## Next Steps

1. Update frontend to use new Cloud Function URL
2. Set up CI/CD pipeline for auto-deployment
3. Configure custom domain (optional)
4. Set up monitoring alerts
5. Monitor costs and optimize

## Useful Commands

```powershell
# Deploy only functions
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:api

# View config
firebase functions:config:get

# Delete old functions
firebase functions:delete api

# Set individual config
firebase functions:config:set mongo.uri="mongodb://..."

# View logs in real-time
firebase functions:log --follow

# Remove a config key
firebase functions:config:unset mongo.uri
```

## Production Checklist

- [ ] Firebase project created and configured
- [ ] MongoDB Atlas cluster set up
- [ ] Environment variables configured
- [ ] Dependencies installed in functions/
- [ ] .firebaserc updated with project ID
- [ ] Functions deployed successfully
- [ ] API endpoints tested
- [ ] Frontend URL updated in CORS and CLIENT_URL
- [ ] Monitoring set up
- [ ] Billing alerts configured

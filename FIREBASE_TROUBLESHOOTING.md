# Firebase Cloud Functions - Troubleshooting Guide

## Common Errors & Solutions

### 1. "Error: Cannot find module 'mongoose'"

**Problem:** Functions can't find installed packages

**Solutions:**
```powershell
# Go to functions directory and reinstall
cd functions
rm -r node_modules
npm cache clean --force
npm install
cd ..

# Verify package.json has dependencies
# Then redeploy
firebase deploy --only functions
```

**Also check:** `functions/package.json` should have mongoose in dependencies:
```json
"dependencies": {
  "mongoose": "^8.0.3"
}
```

---

### 2. "MONGO_URI is undefined" or MongoDB Connection Error

**Problem:** Environment variables not set

**Solution:**
```powershell
# Check current config
firebase functions:config:get

# If nothing shows up or missing mongo.uri:
firebase functions:config:set mongo.uri="mongodb+srv://user:pass@cluster.mongodb.net/booking-app"

# Verify it was set
firebase functions:config:get

# Redeploy
firebase deploy --only functions
```

**Also verify:**
- MongoDB Atlas connection string is correct
- Password is URL-encoded (special characters need encoding)
- Database name matches in connection string
- Network access allows Firebase IPs

---

### 3. "MongoDB Error: connect ECONNREFUSED"

**Problem:** Firebase can't connect to MongoDB

**Solutions:**

**Option A: Update MongoDB IP Whitelist**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click Network Access
3. Click "Add IP Address"
4. Enter: `0.0.0.0/0` (allows all IPs - for testing only)
5. Click Confirm
6. Wait 2-3 minutes for changes to take effect

**Option B: Use MongoDB User Credentials**
Ensure your connection string format is correct:
```
mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/database-name
```

**Option C: Test Connection Locally First**
```powershell
# Test if connection string works
node -e "const m = require('mongoose'); m.connect('YOUR_CONNECTION_STRING').then(() => { console.log('Connected!'); process.exit(0); }).catch(e => { console.log('Error:', e.message); process.exit(1); });"
```

---

### 4. "Permission denied" or "Insufficient permissions"

**Problem:** Google Cloud billing not enabled

**Solutions:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your Firebase project
3. Click on project name dropdown
4. Select the project
5. Go to Billing
6. Enable billing
7. Try deploying again

**Also check:**
- Your Firebase/Google account has owner role
- Billing account is active and valid
- Credit card is valid (if free trial expired)

---

### 5. "The specified function could not be deployed"

**Problem:** Usually indicates missing dependencies or syntax error

**Solution:**
```powershell
# Deploy with more verbose logging
firebase deploy --only functions --debug

# Check for syntax errors in functions/index.js
# Check package.json for missing dependencies
# Try local emulation first
firebase emulators:start --only functions
```

---

### 6. "Function runtime problems" or "Failed to load function definition"

**Problem:** Mismatch between Node.js version in functions/package.json and Firebase

**Solution:**

Update `functions/package.json`:
```json
{
  "engines": {
    "node": "18"
  }
}
```

Then:
```powershell
firebase deploy --only functions --no-use-legacy-runtime
```

---

### 7. "Cannot find module '../api/models/User'"

**Problem:** Incorrect path or file doesn't exist

**Solution:**

In `functions/index.js`, verify all require paths:
```javascript
// These should resolve correctly
require('../api/routes/authRoutes');
require('../api/models/User');
// etc
```

**Verify:**
- Paths are relative from `functions/index.js`
- Files exist at those paths
- File names are correct (case-sensitive on Linux/Firebase)
- Model names match (User.js vs user.js)

---

### 8. "Timeout error" or "Function execution took too long"

**Problem:** MongoDB connection or query taking too long

**Solutions:**

**Increase timeout in functions/index.js:**
```javascript
// Set timeout to 60 seconds
exports.api = functions
  .runWith({ timeoutSeconds: 60 })
  .https.onRequest(app);
```

**Also:**
- Ensure MongoDB is reachable
- Check network latency
- Consider indexing frequently queried fields
- Limit query results with pagination

**Redeploy:**
```powershell
firebase deploy --only functions
```

---

### 9. "CORS error" or "Blocked by CORS policy"

**Problem:** Frontend can't access API

**Solution:**

Update CORS in `functions/index.js`:
```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://your-frontend-domain.com',
    process.env.CLIENT_URL || '*'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

Then set environment variable:
```powershell
firebase functions:config:set client.url="https://your-frontend-domain.com"
firebase deploy --only functions
```

---

### 10. "Authentication failed" or "JWT error"

**Problem:** JWT token validation failing

**Solution:**

Check `JWT_SECRET` matches between local and deployed:
```powershell
# View current secret (should be masked)
firebase functions:config:get

# If it's not set, set it
firebase functions:config:set jwt.secret="your_strong_secret_key_with_32_plus_chars"

# Regenerate token and try again
firebase deploy --only functions
```

---

### 11. "Function responses working locally but not in production"

**Problem:** Environment differences between emulator and Cloud Functions

**Solutions:**

Check these differences:

| Item | Local Emulator | Cloud Functions |
|------|---|---|
| MONGO_URI | .env file | functions config |
| JWT_SECRET | .env file | functions config |
| Node version | Your local version | Specified in package.json |
| Timeout | Unlimited | 60 seconds default |
| Cold start | None | 5-10 seconds first request |

**Verify all environment variables are set in Cloud:**
```powershell
firebase functions:config:get
```

---

### 12. "Logs not showing up"

**Problem:** Can't see function logs

**Solutions:**

```powershell
# View recent logs
firebase functions:log

# View real-time logs (follow mode)
firebase functions:log --follow

# View in Firebase Console
# 1. Go to Firebase Console
# 2. Select project
# 3. Go to Functions
# 4. Click on "api" function
# 5. Go to Logs tab
```

**Also check:**
- Function was actually called (check network traffic)
- Logs tab is refreshed
- Filter by time range

---

## Debug Checklist

When something isn't working:

```powershell
# 1. Check deployment succeeded
firebase deploy --only functions

# 2. View logs
firebase functions:log

# 3. Verify config is set
firebase functions:config:get

# 4. Test health endpoint
curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/health

# 5. Test with debug logging
firebase functions:log --follow
# Then make a request in another terminal

# 6. Check MongoDB connection
# Add temporary logging to functions/index.js
console.log('Connecting to:', process.env.MONGO_URI);

# 7. Redeploy with changes
firebase deploy --only functions
```

---

## Performance Issues

### Cold starts are slow (5-10 seconds)
**This is normal!** Firebase Cloud Functions are serverless and have cold start times. 

To reduce:
- Use Node.js 18 or higher
- Keep dependencies minimal
- Move heavy imports inside functions
- Consider Cloud Run for always-on instances (paid)

### Subsequent requests are fast
After the first request, the function stays warm and responds in <1s.

---

## Cost Optimization

### Check usage and costs:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to Billing → Reports
4. Filter by Cloud Functions

### Free tier includes:
- 2M invocations/month
- 400,000 GB-seconds/month
- 5GB/month outbound

### To reduce costs:
- Reduce function invocations
- Minimize execution time
- Use caching where possible
- Monitor and clean up unused functions

---

## Getting Help

1. **Firebase Documentation**: https://firebase.google.com/docs/functions
2. **Stack Overflow**: Tag questions with `firebase-functions`
3. **Firebase Slack Community**: https://firebase.community
4. **Google Cloud Support**: For billing/quota issues

---

## Quick Recovery Steps

If things are seriously broken:

```powershell
# 1. Try redeploying
firebase deploy --only functions --force

# 2. If that doesn't work, delete and redeploy
firebase functions:delete api

firebase deploy --only functions

# 3. Check logs
firebase functions:log --follow

# 4. Reset config (saves to file first!)
firebase functions:config:get > backup-config.json

# Delete all config
firebase functions:config:unset mongo
firebase functions:config:unset jwt
# ... etc

# 5. Set it back up
firebase functions:config:set mongo.uri="your_uri" jwt.secret="your_secret"

# 6. Deploy again
firebase deploy --only functions
```

---

**Still stuck?** Check the detailed guides:
- [FIREBASE_QUICK_START.md](./FIREBASE_QUICK_START.md)
- [FIREBASE_DEPLOYMENT_GUIDE.md](./FIREBASE_DEPLOYMENT_GUIDE.md)

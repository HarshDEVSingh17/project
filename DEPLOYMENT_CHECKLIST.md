# Firebase Deployment Checklist

Use this checklist to ensure your Firebase deployment is successful.

## Pre-Deployment Setup

- [ ] Firebase project created at [Firebase Console](https://console.firebase.google.com)
- [ ] Google Cloud billing enabled for the project
- [ ] MongoDB Atlas cluster created
- [ ] MongoDB database user created with password
- [ ] MongoDB IP whitelist configured (or 0.0.0.0/0)
- [ ] Node.js v14+ installed
- [ ] Firebase CLI installed globally (`npm install -g firebase-tools`)
- [ ] Firebase CLI authenticated (`firebase login`)

## Project Configuration

- [ ] `.firebaserc` updated with correct Project ID
- [ ] `firebase.json` exists in project root
- [ ] `functions/package.json` exists
- [ ] `functions/index.js` exists
- [ ] MongoDB Atlas connection string ready

## Environment Setup

- [ ] `MONGO_URI` config set: `firebase functions:config:set mongo.uri="..."`
- [ ] `JWT_SECRET` config set: `firebase functions:config:set jwt.secret="..."`
- [ ] `JWT_EXPIRE` config set: `firebase functions:config:set jwt.expire="30d"`
- [ ] `CLIENT_URL` config set: `firebase functions:config:set client.url="..."`
- [ ] Verify config: `firebase functions:config:get` shows all values

## Dependencies

- [ ] Run `npm install` in `functions/` directory
- [ ] `functions/node_modules/` exists
- [ ] `functions/package.json` has all required dependencies

## Local Testing (Optional but Recommended)

- [ ] Run `firebase emulators:start --only functions`
- [ ] Emulator starts without errors
- [ ] Test health endpoint: `curl http://localhost:5001/YOUR_PROJECT_ID/us-central1/api/health`
- [ ] Emulator shows successful request logs

## Fresh Deployment

- [ ] Run `firebase deploy --only functions`
- [ ] Deployment completes without errors
- [ ] Note the function URL from deployment output
- [ ] Function URL format: `https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api`

## Post-Deployment Verification

- [ ] Test health endpoint: `curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/health`
- [ ] Check response: `{"success": true, "message": "Cloud Function is running"}`
- [ ] View logs in Firebase Console: Functions → Logs tab
- [ ] No errors in deployment logs

## API Testing

### Authentication Test
- [ ] Run admin creation: `node create_admin.js`
- [ ] Test login endpoint with admin credentials
- [ ] Receive JWT token in response
- [ ] Token can be used for authenticated requests

### Seed Data Test
- [ ] Make POST request to `/api/seed/database` with valid token
- [ ] Response shows successful seeding
- [ ] Check MongoDB Atlas to verify data was inserted

### Products Endpoint Test
- [ ] GET `/api/products` returns list of products
- [ ] Products have all required fields
- [ ] Response is paginated (if applicable)

### Bookings Endpoint Test
- [ ] POST `/api/bookings` with valid data returns 200/201
- [ ] Authentication token is required
- [ ] Invalid token returns 401

## Frontend Integration

- [ ] Update frontend API base URL to Cloud Function URL
- [ ] Frontend can communicate with API (check CORS)
- [ ] Login works from frontend
- [ ] Can fetch products/tests from frontend
- [ ] Can create bookings from frontend

## Performance Checks

- [ ] First request response time noted (5-10s is normal for cold start)
- [ ] Subsequent requests are fast (<1s)
- [ ] Check Firebase Console for CPU and memory usage
- [ ] Memory usage is within limits (<512MB)

## Security Verification

- [ ] CORS is properly configured
- [ ] JWT secret is strong (minimum 32 characters)
- [ ] Environment variables are not exposed in code
- [ ] Firebase functions access is restricted to authenticated users where needed
- [ ] MongoDB user has minimal required permissions

## Monitoring Setup

- [ ] Set up alerts in Google Cloud Console
- [ ] Monitor Cloud Function errors
- [ ] Monitor MongoDB connection issues
- [ ] Set up email notifications for errors

## Backup & Disaster Recovery

- [ ] MongoDB backups are enabled in Atlas
- [ ] Firebase config is backed up (or documented)
- [ ] Environment variables are documented securely
- [ ] Deployment can be repeated if needed

## Production Readiness

- [ ] Error messages are appropriate (not exposing internal details)
- [ ] Logging is configured for debugging
- [ ] Rate limiting is considered (optional)
- [ ] Scheduled backups are configured (optional)

## Final Sign-Off

- [ ] All items above are checked
- [ ] API is publicly accessible
- [ ] Frontend can communicate successfully
- [ ] No errors in deployment logs
- [ ] Function is suitable for production use

---

## Troubleshooting Guide

If any check fails, refer to:
- [FIREBASE_DEPLOYMENT_GUIDE.md](./FIREBASE_DEPLOYMENT_GUIDE.md) - Detailed setup
- [FIREBASE_QUICK_START.md](./FIREBASE_QUICK_START.md) - Step-by-step guide
- `firebase functions:log` - View real-time logs
- Firebase Console → Functions → Logs tab

## Quick Commands

```powershell
# View all logs
firebase functions:log

# Real-time logs
firebase functions:log --follow

# Check config
firebase functions:config:get

# Redeploy if needed
firebase deploy --only functions

# Delete and redeploy (if needed)
firebase functions:delete api
firebase deploy --only functions
```

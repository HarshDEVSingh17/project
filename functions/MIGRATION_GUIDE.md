# Backend Migration Guide to Firebase Cloud Functions

## Complete Backend Hosting Setup

Your entire backend (all files from `api/` folder) will now be hosted in Firebase Cloud Functions.

## Step 1: Copy Backend Files to Functions

Copy these folders from `api/` to `functions/`:

```
api/config/          →  functions/config/
api/controllers/     →  functions/controllers/
api/middleware/      →  functions/middleware/
api/models/          →  functions/models/
api/routes/          →  functions/routes/
api/utils/           →  functions/utils/
api/scripts/         →  functions/scripts/
```

### Using PowerShell (Easiest):

```powershell
# From project root directory
$folders = @("config", "controllers", "middleware", "models", "routes", "utils", "scripts")
foreach ($folder in $folders) {
    Copy-Item -Path "api\$folder" -Destination "functions\$folder" -Recurse -Force
}
```

### Or manually:
1. Open `c:\project\api\`
2. Copy the folders listed above
3. Paste them into `c:\project\functions\`

## Step 2: Copy Additional Files

Also copy these files from `api/`:

```
api/yash-product.json  →  functions/yash-product.json
```

If you have any `.env` configuration, merge it:
```
api/.env  →  functions/.env (copy contents)
```

## Step 3: Update Environment Variables

Edit `functions/.env`:

```
MONGO_URI=mongodb+srv://harshsinghyks2003:YOUR_PASSWORD@cluster0.ozxs6su.mongodb.net/booking-app?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
NODE_ENV=production
```

**Replace `YOUR_PASSWORD` with your actual MongoDB password**

## Step 4: Install Dependencies

```powershell
cd functions
npm install
cd ..
```

## Step 5: Update Firebase Config Variables

Set these in Firebase:

```powershell
firebase functions:config:set `
  mongo.uri="mongodb+srv://harshsinghyks2003:YOUR_PASSWORD@cluster0.ozxs6su.mongodb.net/booking-app?retryWrites=true&w=majority&appName=Cluster0" `
  jwt.secret="your_jwt_secret_key_here" `
  jwt.expire="30d" `
  client.url="http://localhost:3000"
```

## Step 6: Test Locally (Optional)

```powershell
firebase emulators:start --only functions
```

Test in another terminal:
```powershell
curl http://localhost:5001/YOUR_PROJECT_ID/us-central1/api/health
```

## Step 7: Deploy to Firebase

```powershell
firebase deploy --only functions
```

## Your Complete API is Live! 🚀

All your endpoints are now available at:
```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

### Example Endpoints:
```
GET  /health
POST /auth/loginPS C:\project\functions> gcloud functions add-iam-policy-binding api --region us-central1 --member="allUsers" --role="ro
les/cloudfunctions.invoker"
gcloud : The term 'gcloud' is not recognized as the name of a cmdlet, function, script file, or operable program.
Check the spelling of the name, or if a path was included, verify that the path is correct and try again.
At line:1 char:1
+ gcloud functions add-iam-policy-binding api --region us-central1 --me ...
+ ~~~~~~
    + CategoryInfo          : ObjectNotFound: (gcloud:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException

PS C:\project\functions>


GET  /products
POST /bookings
... all other endpoints from your backend ...
```

## Structure After Migration

```
functions/
├── index.js                 # Cloud Function entry point
├── package.json            # Dependencies
├── .env                    # Environment variables
├── config/                 # Database config
├── controllers/            # Business logic
├── middleware/             # Express middleware
├── models/                 # Mongoose models
├── routes/                 # API routes
├── utils/                  # Helper functions
├── scripts/                # Seed scripts
├── yash-product.json       # Product data
└── node_modules/           # Dependencies (after npm install)
```

## Next Steps

1. ✅ Copy folders from `api/` to `functions/`
2. ✅ Update `functions/.env` with actual values
3. ✅ Run `npm install` in functions/
4. ✅ Set Firebase config variables
5. ✅ Deploy: `firebase deploy --only functions`
6. ✅ Update frontend URL in React app

## Important Notes

- **Cold Start**: First request takes 5-10 seconds (normal)
- **Timeout**: Set to 9 minutes (540 seconds) - adjust in `functions/index.js` if needed
- **Memory**: 512MB - adjust in `functions/index.js` if needed
- **Pricing**: Free tier: 2M invocations/month

## Commands

```powershell
# View logs
firebase functions:log --follow

# Check config
firebase functions:config:get

# Redeploy
firebase deploy --only functions

# Test health
curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/health
```

## Troubleshooting

If you get "Cannot find module" errors:
1. Verify all folders were copied from `api/` to `functions/`
2. Check folder names (case-sensitive)
3. Run `npm install` again

If MongoDB can't connect:
1. Wait a few minutes before retrying
2. Check MongoDB Atlas Network Access allows Firebase IPs
3. Verify connection string in `.env`

---

**Done?** You can now delete or archive the `api/` folder since everything is moved to `functions/`

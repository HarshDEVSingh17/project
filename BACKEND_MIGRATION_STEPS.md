# Complete Backend Migration to Firebase - Quick Steps

## What's Been Done ✅

- Updated `functions/package.json` with ALL your backend dependencies
- Updated `functions/index.js` to work with local backend folders
- Created `functions/.env` template with your MongoDB connection string
- Created detailed migration guide

## What You Need to Do

### Step 1: Copy Backend Folders (2 minutes)

Run this PowerShell command from `c:\project`:

```powershell
$folders = @("config", "controllers", "middleware", "models", "routes", "utils", "scripts")
foreach ($folder in $folders) {
    Copy-Item -Path "api\$folder" -Destination "functions\$folder" -Recurse -Force
}
```

**Or manually:**
1. Open `c:\project\api\`
2. Copy: `config`, `controllers`, `middleware`, `models`, `routes`, `utils`, `scripts`
3. Paste into `c:\project\functions\`

### Step 2: Copy Data File (30 seconds)

```powershell
Copy-Item "api\yash-product.json" "functions\yash-product.json" -Force
```

### Step 3: Update Functions .env (1 minute)

Edit `c:\project\functions\.env`:

Replace `YOUR_PASSWORD` with your actual MongoDB password:

```
MONGO_URI=mongodb+srv://harshsinghyks2003:YOUR_PASSWORD@cluster0.ozxs6su.mongodb.net/booking-app?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
NODE_ENV=production
```

### Step 4: Install Dependencies (2 minutes)

```powershell
cd functions
npm install
cd ..
```

### Step 5: Set Firebase Config (2 minutes)

```powershell
firebase functions:config:set `
  mongo.uri="mongodb+srv://harshsinghyks2003:YOUR_PASSWORD@cluster0.ozxs6su.mongodb.net/booking-app?retryWrites=true&w=majority&appName=Cluster0" `
  jwt.secret="your_jwt_secret_key_here" `
  jwt.expire="30d" `
  client.url="http://localhost:3000"
```

### Step 6: Deploy (5-10 minutes)

```powershell
firebase deploy --only functions
```

---

## That's It! 🎉

Your entire backend is now hosted on Firebase Cloud Functions!

### Your API URL:
```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

### Test It:
```powershell
curl https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api/health
```

---

## Structure

Your `functions/` folder will now look like:

```
functions/
├── index.js                 # Entry point
├── package.json
├── .env                     
├── config/                  # From api/
├── controllers/             # From api/
├── middleware/              # From api/
├── models/                  # From api/
├── routes/                  # From api/
├── utils/                   # From api/
├── scripts/                 # From api/
├── yash-product.json        # From api/
└── node_modules/            # After npm install
```

---

## Need Help?

- Read: `functions/MIGRATION_GUIDE.md` (detailed steps)
- Check: `FIREBASE_TROUBLESHOOTING.md` (common errors)
- Logs: `firebase functions:log --follow` (real-time debugging)

---

## Quick Timeline

- ⏱️ Copy files: 2 min
- ⏱️ Update .env: 1 min  
- ⏱️ npm install: 2 min
- ⏱️ Set config: 2 min
- ⏱️ Deploy: 5-10 min

**Total: ~20 minutes from start to deployed API**

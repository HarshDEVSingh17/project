# Firebase Cloud Functions - Lab Booking API

This directory contains the Firebase Cloud Functions deployment of the Lab Booking API.

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start emulator
cd ..
firebase emulators:start --only functions

# The function will be available at:
# http://localhost:5001/YOUR_PROJECT_ID/us-central1/api
```

### Deployment

```bash
# Set environment variables
firebase functions:config:set mongo.uri="your_mongo_uri" jwt.secret="your_secret"

# Deploy
firebase deploy --only functions
```

## Environment Variables

Required environment variables:

| Variable | Description | Example |
|----------|-------------|---------|
| MONGO_URI | MongoDB connection string | mongodb+srv://user:pass@cluster.mongodb.net/booking-app |
| JWT_SECRET | Secret for JWT signing | your_super_secret_key |
| JWT_EXPIRE | JWT expiration time | 30d |
| CLIENT_URL | Frontend URL for CORS | http://localhost:3000 |
| NODE_ENV | Environment | production |

## API Endpoint

After deployment, your API will be available at:

```
https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

## Project Structure

- `index.js` - Cloud Function entry point
- `package.json` - Dependencies and scripts
- `.env.example` - Environment variables template

## Cold Starts

Note: Firebase Cloud Functions have cold start times (~5-10 seconds on first request). This is normal and can be reduced with:

1. Using Node.js 18 or higher
2. Optimizing dependencies
3. Keeping function simple and fast

## Monitoring

View logs and metrics in:
- Firebase Console → Functions
- Google Cloud Console → Functions

## Costs

- Free tier: 2M invocations/month
- Paid tier: $0.40 per million invocations
- Outbound networking: $0.12/GB

See [Firebase Pricing](https://firebase.google.com/pricing) for details.

## Support

For issues:
1. Check [Firebase Documentation](https://firebase.google.com/docs/functions)
2. Review logs in Firebase Console
3. Check MONGO_URI and JWT_SECRET are set
4. Ensure billing is enabled

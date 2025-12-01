# Firebase Deployment Guide

## Prerequisites
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login to Firebase: `firebase login`

## Initial Setup
```bash
cd firebase
firebase init
```

Select:
- Firestore
- Storage
- Hosting

Choose your existing Firebase project when prompted.

## Deploy Security Rules

### Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
```

### Deploy Storage Rules
```bash
firebase deploy --only storage:rules
```

### Deploy Web Portal (after building)
```bash
cd ../web-portal
npm run build
cd ../firebase
firebase deploy --only hosting
```

## Configuration
1. Copy `.env.template` to both `../web-portal/.env` and `../mobile-app/.env`
2. Fill in your Firebase project credentials from Firebase Console > Project Settings

## Firestore Indexes
If you get index errors during queries, Firebase will provide a link to create the required index automatically.

## Initial Data Setup
After deploying rules, you'll need to create an initial admin user manually:

1. Go to Firebase Console > Authentication
2. Add a user with email/password
3. Go to Firestore Database
4. Create a document in `users` collection:
   ```
   Document ID: [the UID from Authentication]
   Fields:
   - email: "admin@example.com"
   - name: "Admin User"
   - role: "admin"
   - isActive: true
   - createdAt: [current timestamp]
   ```

Now you can login with this admin account!

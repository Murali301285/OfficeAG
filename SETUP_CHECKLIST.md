# ✅ Test Drive Tracker - Setup Checklist

Use this checklist to get your application up and running!

## 📋 Pre-Setup (Already Done ✅)

- [x] Project structure created
- [x] Web portal initialized
- [x] Mobile app initialized
- [x] Firebase configuration files created
- [x] Security rules written
- [x] Dashboard implemented
- [x] Dependencies installed

## 🔧 Your Setup Tasks

### Step 1: Firebase Configuration (5 minutes)

- [ ] Go to [Firebase Console](https://console.firebase.google.com/)
- [ ] Select your project
- [ ] Navigate to Project Settings (gear icon ⚙️)
- [ ] Find "Your apps" section
- [ ] If no web app exists, click "</>" to add one
- [ ] Copy the `firebaseConfig` values

### Step 2: Configure Environment Files (5 minutes)

#### Web Portal:
- [ ] Navigate to `web-portal` folder
- [ ] Copy `.env.template` to `.env`
- [ ] Open `.env` in a text editor
- [ ] Paste your Firebase credentials:
  ```
  VITE_FIREBASE_API_KEY=AIza...
  VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
  VITE_FIREBASE_PROJECT_ID=your-project-id
  VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
  VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
  VITE_FIREBASE_APP_ID=1:123456789:web:abc123
  ```
- [ ] Save the file

#### Mobile App:
- [ ] Navigate to `mobile-app` folder
- [ ] Copy `.env.template` to `.env`
- [ ] Open `.env` in a text editor
- [ ] Paste your Firebase credentials with `EXPO_PUBLIC_` prefix:
  ```
  EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
  EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
  EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
  ```
- [ ] Save the file

**Quick Method**: Run `.\setup-firebase.ps1` to automate this!

### Step 3: Enable Firebase Services (3 minutes)

- [ ] Go to Firebase Console > Authentication
- [ ] Click "Get Started"
- [ ] Enable "Email/Password" sign-in method
- [ ] Go to Firestore Database
- [ ] Click "Create database"
- [ ] Choose "Start in production mode" (we have security rules)
- [ ] Select a location (closest to your users)
- [ ] Go to Storage
- [ ] Click "Get Started"
- [ ] Choose "Start in production mode"

### Step 4: Deploy Security Rules (2 minutes)

- [ ] Install Firebase CLI: `npm install -g firebase-tools`
- [ ] Login to Firebase: `firebase login`
- [ ] Navigate to `firebase` folder
- [ ] Run: `firebase init`
  - [ ] Select: Firestore, Storage, Hosting
  - [ ] Choose your existing project
  - [ ] Use existing files (press Enter for defaults)
- [ ] Deploy rules: `firebase deploy --only firestore:rules,storage:rules`
- [ ] Verify deployment success

### Step 5: Create Initial Admin User (3 minutes)

#### Create User in Authentication:
- [ ] Go to Firebase Console > Authentication > Users
- [ ] Click "Add user"
- [ ] Enter email: `admin@example.com` (or your preferred email)
- [ ] Enter a strong password
- [ ] Click "Add user"
- [ ] **IMPORTANT**: Copy the UID (User ID) that's generated

#### Create User Document in Firestore:
- [ ] Go to Firebase Console > Firestore Database
- [ ] Click "Start collection"
- [ ] Collection ID: `users`
- [ ] Click "Next"
- [ ] Document ID: **Paste the UID you copied**
- [ ] Add fields:
  - [ ] `email` (string): `admin@example.com`
  - [ ] `name` (string): `Admin User`
  - [ ] `role` (string): `admin`
  - [ ] `isActive` (boolean): `true`
  - [ ] `createdAt` (timestamp): Click "Insert timestamp"
- [ ] Click "Save"

### Step 6: Test Web Portal (2 minutes)

- [ ] Open terminal in `web-portal` folder
- [ ] Run: `npm run dev`
- [ ] Browser should open at `http://localhost:3000`
- [ ] You should see the login page
- [ ] Login with your admin credentials
- [ ] You should see the Dashboard!

**Expected Result**: 
- ✅ Login successful
- ✅ Dashboard loads
- ✅ KPI cards show (will be 0 if no data)
- ✅ Charts are visible
- ✅ Table shows "No test drives yet"

### Step 7: Add Sample Data (Optional, 5 minutes)

To see the dashboard in action with real data:

#### Add a Branch:
- [ ] Go to Firestore Database
- [ ] Create collection: `branches`
- [ ] Add document:
  - `branchName` (string): `Main Branch`
  - `location` (string): `Downtown`
  - `isActive` (boolean): `true`
  - `createdAt` (timestamp): Insert timestamp
- [ ] Copy the document ID

#### Add a Vehicle:
- [ ] Create collection: `vehicles`
- [ ] Add document:
  - `modelName` (string): `Tesla Model 3`
  - `imageUrl` (string): `null` or leave empty
  - `isActive` (boolean): `true`
  - `createdAt` (timestamp): Insert timestamp
- [ ] Copy the document ID

#### Add a Test Drive:
- [ ] Create collection: `testDrives`
- [ ] Document ID: `20112025_001` (manual)
- [ ] Add fields:
  - `customerName` (string): `John Doe`
  - `phoneNumber` (string): `9876543210`
  - `address` (string): `123 Main Street`
  - `vehicleId` (string): Paste vehicle document ID
  - `branchId` (string): Paste branch document ID
  - `status` (string): `In Progress`
  - `startTime` (timestamp): Insert timestamp
  - `endTime` (timestamp): `null`
  - `startOdometer` (number): `1000`
  - `endOdometer` (number): `null`
  - `totalDistance` (number): `null`
  - `duration` (number): `null`
  - `startLat` (number): `12.9716`
  - `startLng` (number): `77.5946`
  - `liabilityAgreed` (boolean): `true`
  - `customerPhotoUrl` (string): `null`
  - `vehiclePhotoUrl` (string): `null`
  - `idDocumentUrls` (array): `[]`
  - `feedbacks` (array): `[]`
  - `remarks` (string): `null`
  - `userId` (string): Your admin UID
  - `createdAt` (timestamp): Insert timestamp
  - `updatedAt` (timestamp): Insert timestamp

- [ ] Refresh the dashboard
- [ ] You should now see:
  - ✅ Total Test Drives: 1
  - ✅ In Progress: 1
  - ✅ Data in the table
  - ✅ Charts populated

### Step 8: Test Mobile App (Optional, 5 minutes)

- [ ] Open terminal in `mobile-app` folder
- [ ] Run: `npx expo start`
- [ ] Install "Expo Go" app on your Android phone
- [ ] Scan the QR code
- [ ] App should load (currently shows basic Expo template)

## 🎉 Success Criteria

You've successfully set up the application if:

- ✅ Web portal loads at `http://localhost:3000`
- ✅ You can login with admin credentials
- ✅ Dashboard displays without errors
- ✅ KPI cards are visible
- ✅ Charts render correctly
- ✅ Table shows data (or "No test drives yet")
- ✅ No console errors in browser DevTools
- ✅ Firebase connection is working

## 🐛 Troubleshooting

### Issue: "Firebase configuration not found"
**Solution**: Make sure `.env` file exists (not `.env.template`) and contains valid credentials

### Issue: "Permission denied" when accessing Firestore
**Solution**: Deploy security rules with `firebase deploy --only firestore:rules`

### Issue: Login fails with "User not found"
**Solution**: Make sure you created the user document in Firestore `users` collection with the correct UID

### Issue: Dashboard shows errors
**Solution**: Check browser console (F12) for specific error messages. Most likely missing Firebase credentials.

### Issue: Charts don't show
**Solution**: Add sample data to Firestore (see Step 7)

### Issue: Mobile app won't start
**Solution**: Make sure you're in the `mobile-app` folder and have run `npm install`

## 📞 Need Help?

If you're stuck:

1. Check `QUICK_START.md` for detailed instructions
2. Check `FEATURES.md` for feature documentation
3. Check `PROGRESS.md` for development status
4. Check browser console (F12) for error messages
5. Check Firebase Console for service status

## 🚀 Next Steps After Setup

Once everything is working:

1. **Explore the Dashboard** - Click around, test the search, pagination
2. **Add More Sample Data** - Create more test drives to see charts populate
3. **Test Different Roles** - Create a sales engineer user to test RBAC
4. **Continue Development** - Let me know when you're ready for Phase 2 (Masters CRUD)!

---

**Happy Testing! 🎊**

Mark items as complete by changing `[ ]` to `[x]` as you go!

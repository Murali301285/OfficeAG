# Test Drive Tracker - Quick Start Guide

## ✅ What's Been Created

### 1. Firebase Configuration (`/firebase`)
- ✅ Firestore security rules with RBAC
- ✅ Storage security rules with file validation
- ✅ Firebase hosting configuration
- ✅ Deployment guide

### 2. Web Portal (`/web-portal`)
- ✅ React + Vite + Tailwind CSS setup
- ✅ Firebase integration (Auth, Firestore, Storage)
- ✅ Premium glassmorphism design system
- ✅ Layout with role-based navigation
- ✅ Login page with error handling
- ✅ Placeholder pages for all features
- ✅ Utility functions (date, validation, CSV export)
- ✅ Constants and configuration
- ✅ Dependencies installed ✓

### 3. Mobile App (`/mobile-app`)
- ✅ React Native + Expo setup
- ✅ Firebase integration with AsyncStorage persistence
- ✅ Camera, Location, Image Picker permissions configured
- ✅ EAS Build configuration for APK generation
- ✅ Dependencies installed ✓

## 🎯 Next Steps

### Step 1: Configure Firebase Credentials

You need to add your Firebase project credentials to both applications.

#### Get Your Firebase Config:
1. Go to https://console.firebase.google.com/
2. Select your project
3. Click the gear icon ⚙️ > Project Settings
4. Scroll to "Your apps" section
5. If you haven't added a web app yet:
   - Click "</>" (Web) button
   - Register app with nickname "Test Drive Tracker Web"
   - Copy the `firebaseConfig` object
6. You'll see something like:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

#### Configure Web Portal:
```bash
cd web-portal
copy .env.template .env
# Edit .env and paste your values:
```

`.env` file should look like:
```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

#### Configure Mobile App:
```bash
cd mobile-app
copy .env.template .env
# Edit .env and paste your values with EXPO_PUBLIC_ prefix:
```

`.env` file should look like:
```
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### Step 2: Deploy Firebase Security Rules

```bash
cd firebase

# Login to Firebase (if not already)
firebase login

# Initialize Firebase (select your existing project)
firebase init
# Select: Firestore, Storage, Hosting
# Use existing files when prompted

# Deploy security rules
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

### Step 3: Create Initial Admin User

Since we're using Firebase Authentication (not custom backend), you need to create the first admin user manually:

1. Go to Firebase Console > Authentication
2. Click "Sign-in method" tab
3. Enable "Email/Password" provider
4. Go to "Users" tab
5. Click "Add user"
6. Enter:
   - Email: `admin@example.com` (or your preferred email)
   - Password: Choose a strong password
7. Click "Add user"
8. **Copy the UID** that's generated (you'll need it next)

9. Go to Firestore Database
10. Click "Start collection"
11. Collection ID: `users`
12. Document ID: **Paste the UID you copied**
13. Add fields:
    - `email` (string): `admin@example.com`
    - `name` (string): `Admin User`
    - `role` (string): `admin`
    - `isActive` (boolean): `true`
    - `createdAt` (timestamp): Click "Insert timestamp"
14. Click "Save"

### Step 4: Test Web Portal

```bash
cd web-portal
npm run dev
```

- Browser will open at http://localhost:3000
- Login with the admin credentials you created
- You should see the Dashboard

### Step 5: Test Mobile App

```bash
cd mobile-app
npx expo start
```

**Option A: Test on Physical Device**
1. Install "Expo Go" app from Play Store
2. Scan the QR code shown in terminal
3. App will load on your device

**Option B: Test on Android Emulator**
1. Install Android Studio
2. Create an Android Virtual Device (AVD)
3. Press `a` in the Expo terminal to open on Android emulator

## 🏗️ Development Roadmap

### Phase 1: Web Portal - Dashboard (Priority)
- [ ] Create StatCard component
- [ ] Implement KPI calculations from Firestore
- [ ] Add Conversion Funnel chart (Recharts)
- [ ] Add Model Performance bar chart
- [ ] Create Recent Activity table with pagination
- [ ] Add search and date filters

### Phase 2: Web Portal - Masters
- [ ] Vehicles CRUD with image upload
- [ ] Branches CRUD
- [ ] Users CRUD with role management
- [ ] Implement uniqueness validation (case-insensitive)

### Phase 3: Web Portal - Reports
- [ ] Date range filter
- [ ] Status filter
- [ ] Branch filter
- [ ] CSV export functionality
- [ ] Excel export (optional)

### Phase 4: Mobile App - Authentication
- [ ] Login screen
- [ ] Firebase Auth integration
- [ ] Persistent login state
- [ ] Error handling

### Phase 5: Mobile App - Dashboard
- [ ] Segmented control (Analytics/Operations)
- [ ] Analytics view with KPI cards
- [ ] Operations view with ride cards
- [ ] Status filter chips
- [ ] Pull-to-refresh

### Phase 6: Mobile App - Start Ride
- [ ] Single-column form layout
- [ ] Customer info inputs
- [ ] Vehicle/Branch pickers
- [ ] Camera integration for customer photo
- [ ] Image picker for ID documents (multiple)
- [ ] Camera for vehicle photo
- [ ] GPS location capture
- [ ] Phone number duplicate check
- [ ] Slide-to-start button
- [ ] Unique ID generation with Firestore transaction

### Phase 7: Mobile App - Manage Ride
- [ ] End ride modal (odometer + feedback)
- [ ] Status update modal with remarks
- [ ] View details modal
- [ ] Image gallery
- [ ] Map link for start location
- [ ] Duration/distance display

### Phase 8: Testing & Refinement
- [ ] End-to-end testing
- [ ] Offline mode testing
- [ ] Performance optimization
- [ ] UI/UX refinements

### Phase 9: Deployment
- [ ] Build production web bundle
- [ ] Deploy to Firebase Hosting
- [ ] Build APK with EAS
- [ ] Distribute APK to users
- [ ] User acceptance testing

## 🎨 Design Guidelines

### Colors
- **Primary**: Blue (#0ea5e9)
- **Accent**: Purple (#d946ef)
- **Success**: Green (#10b981)
- **Warning**: Orange (#f59e0b)
- **Danger**: Red (#ef4444)

### Effects
- Glassmorphism cards
- Smooth gradients
- Micro-animations on hover
- Slide-to-confirm for critical actions

### Typography
- Font: Inter (Google Fonts)
- Headings: Bold, gradient text
- Body: Regular weight

## 🔧 Useful Commands

### Web Portal
```bash
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
```

### Mobile App
```bash
npx expo start                    # Start dev server
npx expo start --clear            # Clear cache and start
eas login                         # Login to Expo
eas build:configure               # Configure EAS Build
eas build -p android --profile preview  # Build APK
```

### Firebase
```bash
firebase login                    # Login to Firebase
firebase projects:list            # List projects
firebase use <project-id>         # Select project
firebase deploy --only firestore:rules  # Deploy Firestore rules
firebase deploy --only storage:rules    # Deploy Storage rules
firebase deploy --only hosting          # Deploy web app
```

## 📞 Need Help?

### Common Issues

**Q: Web portal shows "Firebase configuration not found"**
A: Make sure you created `.env` file (not `.env.template`) with valid credentials

**Q: Login fails with "User not found"**
A: Ensure you created the user document in Firestore `users` collection with the correct UID

**Q: Mobile app can't connect to Firebase**
A: Check that environment variables use `EXPO_PUBLIC_` prefix

**Q: APK build fails**
A: Make sure you're logged in with `eas login` and have configured with `eas build:configure`

**Q: Firestore permission denied**
A: Deploy security rules with `firebase deploy --only firestore:rules`

## 🎯 Current Status

✅ **COMPLETED:**
- Project structure created
- Firebase configuration files
- Web portal foundation (React + Vite + Tailwind)
- Mobile app foundation (React Native + Expo)
- Security rules (Firestore + Storage)
- Authentication setup
- Premium design system
- Utility functions
- Dependencies installed

⏳ **PENDING:**
- Firebase credentials configuration (YOU NEED TO DO THIS)
- Security rules deployment
- Initial admin user creation
- Feature implementation (Dashboard, Masters, Reports, Mobile screens)

## 🚀 Ready to Start!

Once you complete Steps 1-5 above, you'll have:
- ✅ Working web portal with login
- ✅ Working mobile app with Firebase connection
- ✅ Secure database with RBAC
- ✅ Ready to build features

**Let me know when you're ready to implement the actual features!**

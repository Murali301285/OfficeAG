# Test Drive Tracker (TDT)

A full-stack serverless solution for efficient tracking and management of customer test drives across mobile field agents and web administrators.

## 🏗️ Architecture

- **Database**: Google Cloud Firestore (NoSQL)
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage
- **Web Frontend**: React.js + Vite + Tailwind CSS
- **Mobile Frontend**: React Native + Expo
- **Deployment**: Firebase Hosting (Web), EAS Build (Mobile APK)

## 📁 Project Structure

```
TestDriveAG/
├── firebase/              # Firebase configuration and rules
│   ├── firestore.rules   # Firestore security rules
│   ├── storage.rules     # Storage security rules
│   ├── firebase.json     # Firebase project config
│   └── README.md         # Deployment guide
│
├── web-portal/           # React web application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── services/     # Firebase integration
│   │   └── utils/        # Helper functions
│   └── package.json
│
├── mobile-app/           # React Native mobile app
│   ├── src/
│   │   ├── screens/      # Screen components
│   │   ├── components/   # Reusable components
│   │   ├── services/     # Firebase integration
│   │   └── utils/        # Helper functions
│   └── app.json
│
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites

1. **Node.js** (v18 or higher)
2. **npm** or **yarn**
3. **Firebase Project** (already created)
4. **Expo CLI** (for mobile app): `npm install -g expo-cli eas-cli`

### 1. Firebase Setup

#### Get Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > General
4. Scroll to "Your apps" section
5. Copy the Firebase configuration object

#### Configure Environment Variables

**For Web Portal:**
```bash
cd web-portal
cp .env.template .env
# Edit .env and fill in your Firebase credentials
```

**For Mobile App:**
```bash
cd mobile-app
cp .env.template .env
# Edit .env and fill in your Firebase credentials
```

#### Deploy Security Rules

```bash
cd firebase
firebase login
firebase init  # Select your existing project
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

#### Create Initial Admin User

1. Go to Firebase Console > Authentication
2. Click "Add User"
3. Enter email and password
4. Copy the generated UID
5. Go to Firestore Database
6. Create a new document in `users` collection:
   - Document ID: `[paste the UID]`
   - Fields:
     ```
     email: "admin@example.com"
     name: "Admin User"
     role: "admin"
     isActive: true
     createdAt: [current timestamp]
     ```

### 2. Web Portal Setup

```bash
cd web-portal
npm install
npm run dev
```

The web portal will open at `http://localhost:3000`

**Login with the admin credentials you created in Firebase.**

### 3. Mobile App Setup

```bash
cd mobile-app
npm install
npx expo start
```

**To run on Android:**
- Install Expo Go app on your Android device
- Scan the QR code shown in terminal

**To build APK:**
```bash
# Login to Expo
eas login

# Configure EAS Build
eas build:configure

# Build APK
eas build --platform android --profile preview
```

The APK will be available for download from the Expo dashboard.

## 📱 Features

### Core Workflow

- **Unique ID Generation**: Format `DDMMYYYY_SLNO` (e.g., `20112025_001`)
- **Customer Validation**: Phone number uniqueness check with duplicate warning
- **Automatic Data Capture**: Start time, end time, GPS location, duration, distance
- **Document Management**: Customer photos, ID documents, vehicle photos
- **Status Tracking**: In Progress → Completed → Quotation Sent → Booked/Lost

### Mobile App (Sales Engineers)

- **Login**: Firebase Authentication
- **Dashboard**: 
  - Analytics view (KPI cards, charts)
  - Operations view (active rides, filters)
- **Start Ride**: Single-column form with mandatory fields
- **Manage Ride**: End ride, update status, add feedback
- **Offline Support**: Firestore offline persistence

### Web Portal (Admin)

- **Dashboard**: 
  - 4 KPI stat cards
  - Conversion funnel chart
  - Model performance bar chart
  - Recent activity table
- **Masters Management**:
  - Vehicles (CRUD with image upload)
  - Branches (CRUD)
  - Users (CRUD with role assignment)
- **Reports**: Filter by date range, status, branch + CSV export

### RBAC (Role-Based Access Control)

- **Admin**: Full access to all features
- **Sales Engineer**: Limited to operational screens + own ride data

## 🔒 Security

- **Firestore Security Rules**: Enforce RBAC at database level
- **Storage Rules**: File type and size validation
- **Authentication**: Firebase Auth with email/password
- **Data Validation**: Client-side and security rules validation

## 📊 Data Schema

### Collections

1. **testDrives**: Main transaction data
2. **vehicles**: Vehicle master data
3. **branches**: Branch master data
4. **users**: User accounts with roles
5. **counters**: Daily sequence tracking for unique IDs

See `firebase/firestore.rules` for detailed schema and validation rules.

## 🎨 Design System

### Web Portal

- **Colors**: Primary (Blue), Accent (Purple)
- **Effects**: Glassmorphism, gradients, smooth animations
- **Font**: Inter (Google Fonts)
- **Framework**: Tailwind CSS

### Mobile App

- **Design**: Material Design principles
- **Colors**: Consistent with web portal
- **Interactions**: Slide-to-confirm for critical actions

## 🛠️ Development

### Web Portal Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Mobile App Commands

```bash
npx expo start           # Start development server
npx expo start --android # Start on Android
eas build --platform android --profile preview  # Build APK
```

## 📦 Deployment

### Web Portal (Firebase Hosting)

```bash
cd web-portal
npm run build
cd ../firebase
firebase deploy --only hosting
```

### Mobile App (APK)

```bash
cd mobile-app
eas build --platform android --profile preview
```

Download the APK from Expo dashboard and distribute to users.

## 🐛 Troubleshooting

### Web Portal

**Issue**: Firebase configuration not found
- **Solution**: Ensure `.env` file exists and contains valid Firebase credentials

**Issue**: Login fails
- **Solution**: Check Firebase Authentication is enabled and user exists in Firestore

### Mobile App

**Issue**: Camera/Location permissions not working
- **Solution**: Rebuild the app after adding permissions to `app.json`

**Issue**: Firebase connection fails
- **Solution**: Verify `.env` file has correct credentials with `EXPO_PUBLIC_` prefix

## 📝 License

Proprietary - All rights reserved

## 👥 Support

For support, contact your system administrator.

---

**Built with ❤️ using Firebase, React, and React Native**

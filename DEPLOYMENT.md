# HostelMate Deployment and Configuration Guide

## Welcome to HostelMate
This project is built using React, TypeScript, Tailwind CSS, Framer Motion, and Firebase.

## Prerequisites
1. Node.js installed on your machine
2. Firebase Project set up in the [Firebase Console](https://console.firebase.google.com/)

---

## 1. Firebase Setup

### Enable Services in Firebase Console:
1. **Authentication:** Enable `Email/Password` sign-in provider.
2. **Firestore Database:** Create a Cloud Firestore database in production mode.
3. **Storage:** Standard Storage setup.
4. **Hosting:** Enable Firebase Hosting.

### Update Environment Configuration:
In `src/config/firebase.ts`, replace the placeholder `firebaseConfig` with your actual project config.

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Deploying Security Rules:
The project contains production-ready security rules in `firestore.rules`.
To deploy them securely using the Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
firebase init firestore # Link to your project
firebase deploy --only firestore:rules
```

---

## 2. Example Firestore Queries

Here are a few ways the application interacts with Firestore.

**Find Verified Hostels Sorted by Rating:**
```typescript
import { collection, query, where, orderBy, limit } from 'firebase/firestore';

const q = query(
  collection(db, 'hostels'), 
  where('verified', '==', true), 
  orderBy('ratingAverage', 'desc'), 
  limit(10)
);
```

**Get Owner's Booking Requests:**
```typescript
const q = query(
  collection(db, 'bookings'), 
  where('ownerId', '==', currentUser.uid),
  orderBy('createdAt', 'desc')
);
```

---

## 3. Local Development

Install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

---

## 4. Production Build & Deployment

Build the optimized Vite bundle:
```bash
npm run build
```

Deploying to Firebase Hosting:
```bash
firebase deploy --only hosting
```

Your app will be live at `https://YOUR_PROJECT_ID.web.app/`!

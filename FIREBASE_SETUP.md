# Firebase Setup Instructions

## 📋 Prerequisites
Before using the authentication and project saving features, you need to set up Firebase.

## 🔧 Firebase Configuration

### 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Follow the setup wizard

### 2. Enable Authentication
1. In your Firebase project, go to **Authentication** > **Sign-in method**
2. Click on **Google** and enable it
3. Add your domain (localhost:5173) to authorized domains

### 3. Enable Firestore Database
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** for development
4. Select your preferred location

### 4. Get Configuration Keys
1. Go to **Project Settings** > **General**
2. Scroll down to "Your apps" section
3. Click "Add app" > Web app (</>) 
4. Register your app and copy the config object

### 5. Update Configuration

**Method 1: Environment Variables (Recommended)**
1. Copy `frontend/.env.example` to `frontend/.env`
2. Replace the demo values with your actual Firebase config:

```env
VITE_FIREBASE_API_KEY=your-actual-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

**Method 2: Direct Configuration**
Replace the demo config in `frontend/src/lib/firebase.js` with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com", 
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

## 🔐 Security Rules (Optional)
For production, update Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /projects/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

## ✅ Features Enabled
Once configured, users can:
- Sign in with Google Account
- View project dashboard with saved projects  
- Create new projects
- Auto-save project versions to Firestore
- Open and manage existing projects
- Search and filter projects

## 🚨 Demo Mode
The app will work without Firebase configuration, but authentication and project saving will not function. The demo config is included for development purposes.
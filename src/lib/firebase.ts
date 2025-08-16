
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getPerformance } from "firebase/performance";

// Your web app's Firebase configuration
 

const firebaseConfig = {
  apiKey: "AIzaSyAVpV2JZGRuZA-EY8P0VXU81qIoGxvuGjI",
  authDomain: "kanak-h7s9x.firebaseapp.com",
  projectId: "kanak-h7s9x",
  storageBucket: "kanak-h7s9x.firebasestorage.app",
  messagingSenderId: "210872010917",
  appId: "1:210872010917:web:fc76e22ce317579442654c"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

// Initialize Performance Monitoring and get a reference to the service
if (typeof window !== 'undefined') {
    getPerformance(app);
}


export { db };

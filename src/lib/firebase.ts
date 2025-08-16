// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from 'firebase/firestore';
import { getPerformance } from "firebase/performance";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAVpV2JZGRuZA-EY8P0VXU81qIoGxvuGjI",
  authDomain: "kanak-h7s9x.firebaseapp.com",
  projectId: "kanak-h7s9x",
  storageBucket: "kanak-h7s9x.appspot.com",
  messagingSenderId: "210872010917",
  appId: "1:210872010917:web:fc76e22ce317579442654c",
  measurementId: "G-PZXYXJGY7E"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize services
export const db = getFirestore(app);

// Conditionally initialize client-side services
if (typeof window !== 'undefined') {
    isSupported().then(supported => {
        if (supported) {
            getAnalytics(app);
            getPerformance(app);
        }
    });
}

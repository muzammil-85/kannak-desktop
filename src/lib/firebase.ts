// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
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
const app = initializeApp(firebaseConfig);

// Initialize services
const analytics = getAnalytics(app);
const performance = getPerformance(app);
export const db = getFirestore(app);
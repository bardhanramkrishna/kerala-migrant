// Import the functions from the Firebase SDKs you need
import { initializeApp } from "firebase/app";

import { getFirestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
// For Firebase JavaScript SDK v7.20.0 and later, `measurementId` is optional


// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCDM4A5m0698jvKwsoNwEHr5Qmr9l30TDA",
  authDomain: "migrant-health-d51de.firebaseapp.com",
  projectId: "migrant-health-d51de",
  storageBucket: "migrant-health-d51de.firebasestorage.app",
  messagingSenderId: "645875539033",
  appId: "1:645875539033:web:4f83a38585d0ad3a87e548",
  measurementId: "G-R5TL25Y688"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore and export it
const db = getFirestore(app);

export { db };
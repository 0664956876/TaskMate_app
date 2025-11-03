import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database"; 


const firebaseConfig = {
  apiKey: "AIzaSyAmHQkHaNWb0HrolpvL1d2JaK7CGBkFKvE",
  authDomain: "taskmate-6d617.firebaseapp.com",
  projectId: "taskmate-6d617",
  storageBucket: "taskmate-6d617.firebasestorage.app",
  messagingSenderId: "636588030091",
  appId: "1:636588030091:web:ec903734d437e42004bc8e",
  measurementId: "G-QVER8Z693N"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

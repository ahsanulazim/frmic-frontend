// Import the functions you need from the SDKs you need
import { FirebaseApp, initializeApp } from "firebase/app";
import { Analytics, getAnalytics } from "firebase/analytics";
import { Auth, getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA2gNEmITcpVGz1v6qkhZLaysGM0W0T5mI",
  authDomain: "frmic-a43a6.firebaseapp.com",
  projectId: "frmic-a43a6",
  storageBucket: "frmic-a43a6.firebasestorage.app",
  messagingSenderId: "763473157683",
  appId: "1:763473157683:web:bba1332988b9cea62b0d46",
  measurementId: "G-TJDN7DDPLJ",
};

// Initialize Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);
//const analytics: Analytics = getAnalytics(app);
export const auth: Auth = getAuth(app);

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getAnalytics, logEvent } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyABleBHxj4nmx0nzNNaS5NrjeOUVGW3ap8",
  authDomain: "budgeting-app-benjamin.firebaseapp.com",
  projectId: "budgeting-app-benjamin",
  storageBucket: "budgeting-app-benjamin.firebasestorage.app",
  messagingSenderId: "725557221535",
  appId: "1:725557221535:web:981b853b9cbb7b2c832aaa",
  measurementId: "G-X7KZY0W2CP"
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);

// Small wrapper so callers don't need to import `analytics` + `logEvent` separately.
export function trackEvent(name, params) {
  logEvent(analytics, name, params);
}

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCgFLQrTJEqhjCCozrjMyqxSuwabK2hjoQ",
  authDomain: "dental-cluster-50c71.firebaseapp.com",
  projectId: "dental-cluster-50c71",
  storageBucket: "dental-cluster-50c71.firebasestorage.app",
  messagingSenderId: "681136146015",
  appId: "1:681136146015:web:14d193f60d4dd400643dea",
  measurementId: "G-0XD9HY6N0T"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBBfRCoPgncob3H3JJ_VKgTtUuhbRl2TTU",
  authDomain: "takvim-ch.firebaseapp.com",
  projectId: "takvim-ch",
  storageBucket: "takvim-ch.appspot.com",
  messagingSenderId: "734647730920",
  appId: "1:734647730920:web:7632560710973b246b3f5d",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export default app;

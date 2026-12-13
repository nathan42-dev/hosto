// ============================================================
//  CONFIGURATION — Gestion des urgences (DÉMO / FORMATION)
// ============================================================
export const firebaseConfig = {
  apiKey: "AIzaSyDSG5LDhOSR2ls5tBD-MbFpslt_-7VSKNc",
  authDomain: "concert-53cb5.firebaseapp.com",
  databaseURL: "https://concert-53cb5-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "concert-53cb5",
  storageBucket: "concert-53cb5.firebasestorage.app",
  messagingSenderId: "772965746022",
  appId: "1:772965746022:web:30cc339b970257f9fb34a7",
  measurementId: "G-W6KX5BNJY6",
};

// Nœud racine dans la Realtime Database (séparé de l'ancien projet spectacle)
export const DB_PATH = "urgences";

// Code d'accès simple côté navigateur (pas une vraie sécurité — voir README)
export const CONTROL_PIN = "URGENCES";

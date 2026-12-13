import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase, ref, onValue, update, set, push, remove, runTransaction, get,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig, DB_PATH } from "./config.js";

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const P = (sub) => ref(db, DB_PATH + (sub ? "/" + sub : ""));
export { onValue, update, set, push, remove, runTransaction, get };

/** Écoute en direct de l'état, des unités et de tous les patients. */
export function watchAll(cb) {
  const S = { etat: {}, unites: {}, patients: {} };
  for (const k of ["etat", "unites", "patients"]) {
    onValue(P(k), (snap) => {
      S[k] = snap.val() || {};
      cb(S);
    });
  }
  return S;
}

/** Liste de patients avec leur id. */
export function patientList(patients) {
  return Object.entries(patients || {}).map(([id, p]) => ({ ...p, id }));
}

// ============================================================
//  Logique pure (testable sous Node) — aucune dépendance navigateur
// ============================================================

// Échelle FRENCH (SFMU) : 6 niveaux. Le niveau est SAISI par le personnel :
// l'outil ne décide rien cliniquement, il ordonne seulement une file d'attente.
export const TRIAGE_ORDER = ["1", "2", "3A", "3B", "4", "5"];
export const TRIAGE = {
  "1":  { rank: 0, label: "Tri 1",  txt: "Immédiat",  cls: "t1"  },
  "2":  { rank: 1, label: "Tri 2",  txt: "Très urgent", cls: "t2" },
  "3A": { rank: 2, label: "Tri 3A", txt: "Urgent (A)", cls: "t3a" },
  "3B": { rank: 3, label: "Tri 3B", txt: "Urgent (B)", cls: "t3b" },
  "4":  { rank: 4, label: "Tri 4",  txt: "Moins urgent", cls: "t4" },
  "5":  { rank: 5, label: "Tri 5",  txt: "Non urgent", cls: "t5" },
};

// Délais max (minutes) avant prise en charge médicale, par défaut.
// ⚠ Valeurs indicatives, MODIFIABLES par unité : à valider avec le protocole de l'établissement.
export const DEFAULT_DELAYS = { "1": 0, "2": 20, "3A": 30, "3B": 60, "4": 120, "5": 240 };
export const DEFAULT_IOA_MIN = 10; // délai cible arrivée → tri (indicatif)

export const STATUS = {
  attente_tri: { label: "Attente de tri",     short: "À trier",      cls: "s-tri" },
  attente_med: { label: "Attente médecin",    short: "Att. médecin", cls: "s-med" },
  en_soins:    { label: "En soins",           short: "En soins",     cls: "s-soins" },
  examens:     { label: "Examens en cours",   short: "Examens",      cls: "s-exam" },
  avis:        { label: "Avis spécialisé",    short: "Avis",         cls: "s-avis" },
  attente_lit: { label: "Attente de lit",     short: "Att. lit",     cls: "s-lit" },
  sorti:       { label: "Sorti",              short: "Sorti",        cls: "s-sorti" },
};
export const IN_CARE = ["en_soins", "examens", "avis"];

export const OUTCOMES = {
  domicile: "Retour à domicile",
  hospitalisation: "Hospitalisation",
  transfert: "Transfert",
  psa: "Parti sans avis",
  autre: "Autre",
};

export const TENSION = {
  normal:     { label: "Activité normale", cls: "tn-ok",   rank: 0 },
  tension:    { label: "Tension",          cls: "tn-warn", rank: 1 },
  saturation: { label: "Saturation",       cls: "tn-high", rank: 2 },
  planblanc:  { label: "Plan blanc",       cls: "tn-crit", rank: 3 },
};

export const BOX_TYPES = { box: "Box", sauv: "SAUV / déchocage", soins: "Salle de soins", fauteuil: "Fauteuil" };

export const MOTIFS = [
  "Douleur thoracique", "Douleur abdominale", "Dyspnée", "Traumatisme membre",
  "Plaie", "Malaise / syncope", "Céphalée", "Fièvre", "Déficit neurologique",
  "Trouble du comportement", "Allergie", "Autre",
];
export const ARRIVAL_MODES = { perso: "Moyens personnels", pompiers: "Pompiers", smur: "SMUR", ambulance: "Ambulance", police: "Forces de l'ordre" };

export const MESSAGE_PRESETS = [
  "Renfort demandé en salle de tri",
  "Brancards disponibles à l'entrée",
  "Point équipe dans 10 min",
  "Pensez à libérer les boxes dès que possible",
];

// ---------- utilitaires ----------
/** Âge en années à partir d'une date de naissance AAAA-MM-JJ (null si invalide). */
export function ageFromBirth(iso, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return null;
  const d = new Date(now); let a = d.getFullYear() - +m[1];
  if (d.getMonth() + 1 < +m[2] || (d.getMonth() + 1 === +m[2] && d.getDate() < +m[3])) a--;
  return a >= 0 && a < 130 ? a : null;
}
export const fullName = (p) => [String(p.nom || "").toUpperCase(), p.prenom].filter(Boolean).join(" ");
// ---------- carte Vitale SIMULÉE (formation) ----------
// Le n° commence par « 0 » : ce chiffre n'existe pas dans la vraie numérotation (1/2 en métropole),
// donc un faux numéro ne peut jamais correspondre à une vraie personne.
const NOMS = ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "Bertrand", "Roux", "Vincent", "Fournier", "Girard"];
const PRENOMS = { F: ["Marie", "Camille", "Léa", "Emma", "Sophie", "Julie", "Chloé", "Inès", "Nathalie", "Claire"], M: ["Lucas", "Hugo", "Louis", "Paul", "Thomas", "Nicolas", "Antoine", "Julien", "Karim", "Pierre"] };
export const FAKE_CAISSE = "CPAM (simulation)";
export function fakeNir(birthIso, rand = Math.random) {
  const pad = (n, l) => String(n).padStart(l, "0");
  const base = "0" + birthIso.slice(2, 4) + birthIso.slice(5, 7) + pad(1 + Math.floor(rand() * 95), 2) + pad(1 + Math.floor(rand() * 999), 3) + pad(1 + Math.floor(rand() * 999), 3);
  return base + pad(97 - Number(BigInt(base) % 97n), 2); // clé de contrôle cohérente
}
export const fmtNir = (n) => n ? `${n[0]} ${n.slice(1, 3)} ${n.slice(3, 5)} ${n.slice(5, 7)} ${n.slice(7, 10)} ${n.slice(10, 13)} ${n.slice(13)}` : "";
export function randomFakeCard(rand = Math.random, now = Date.now()) {
  const sex = rand() < 0.5 ? "F" : "M", pick = (a) => a[Math.floor(rand() * a.length)];
  const y = new Date(now).getFullYear() - (1 + Math.floor(rand() * 90));
  const birth = `${y}-${String(1 + Math.floor(rand() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rand() * 28)).padStart(2, "0")}`;
  return { nom: pick(NOMS), prenom: pick(PRENOMS[sex]), sex, naissance: birth, nir: fakeNir(birth, rand), caisse: FAKE_CAISSE };
}
export const padNum = (n) => String(n ?? 0).padStart(3, "0");

export function fmtDuration(ms) {
  const neg = ms < 0;
  const s = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const body = h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return (neg ? "-" : "") + body;
}
export function fmtMin(ms) {
  const m = Math.round(ms / 60000);
  if (m < 60) return m + " min";
  return Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0");
}
export function fmtTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
export function fmtDateTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  return dayKey(ts).split("-").reverse().join("/") + " " + fmtTime(ts);
}
export function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Liste d'objets/tableaux Firebase → tableau propre. */
export const toArr = (x) => (Array.isArray(x) ? x : Object.values(x || {})).filter(Boolean);

export function defaultUnit() {
  return {
    name: "Urgences adultes",
    boxes: Array.from({ length: 8 }, (_, i) => ({ id: "b" + (i + 1), name: "Box " + (i + 1), type: "box" }))
      .concat([{ id: "sauv1", name: "SAUV 1", type: "sauv" }, { id: "sauv2", name: "SAUV 2", type: "sauv" }]),
    delays: { ...DEFAULT_DELAYS },
    ioaMin: DEFAULT_IOA_MIN,
    contacts: "",
  };
}

export function unitDelays(unit) {
  const d = { ...DEFAULT_DELAYS };
  for (const k of TRIAGE_ORDER) {
    const v = Number(unit?.delays?.[k]);
    if (Number.isFinite(v) && v >= 0) d[k] = v;
  }
  return d;
}

// ---------- attente & file ----------
/** Attente avant prise en charge médicale, depuis l'heure du tri. */
export function waitInfo(p, now, delays) {
  const target = (delays?.[p.triage] ?? DEFAULT_DELAYS[p.triage] ?? 0) * 60000;
  const start = p.triageAt || p.arrivalAt || now;
  const elapsed = Math.max(0, now - start);
  const ratio = target > 0 ? elapsed / target : elapsed > 0 ? Infinity : 0;
  return { start, target, elapsed, remaining: target - elapsed, ratio, overdue: elapsed > target, deadline: start + target };
}

/** Attente avant tri (arrivée → tri infirmier). */
export function triageWaitInfo(p, now, ioaMin = DEFAULT_IOA_MIN) {
  const target = ioaMin * 60000;
  const elapsed = Math.max(0, now - (p.arrivalAt || now));
  return { target, elapsed, remaining: target - elapsed, ratio: target ? elapsed / target : 0, overdue: elapsed > target };
}

/**
 * File des patients à voir : triés par ÉCHÉANCE (heure du tri + délai max du niveau),
 * puis niveau de tri, puis heure d'arrivée. Un Tri 1 a une échéance immédiate ;
 * un Tri 5 « en retard » finit par passer devant un Tri 4 récent (pas de famine).
 */
export function waitingQueue(patients, delays) {
  return patients
    .filter((p) => p.status === "attente_med" && TRIAGE[p.triage])
    .map((p) => ({ p, dl: (p.triageAt || p.arrivalAt || 0) + (delays?.[p.triage] ?? DEFAULT_DELAYS[p.triage]) * 60000 }))
    .sort((a, b) => a.dl - b.dl || TRIAGE[a.p.triage].rank - TRIAGE[b.p.triage].rank || (a.p.arrivalAt - b.p.arrivalAt))
    .map((x) => x.p);
}

/** Prochain patient : épinglé à la main (mode manuel) ou premier de la file (mode auto). */
export function pickNext(patients, etat, delays) {
  const queue = waitingQueue(patients, delays);
  if (etat?.cueMode === "manual" && etat.manualNextId) {
    const m = queue.find((p) => p.id === etat.manualNextId);
    if (m) return { patient: m, manual: true, queue };
  }
  return { patient: queue[0] || null, manual: false, queue };
}

export function activePatients(patients, now, keepSortiMs = 0) {
  return patients.filter((p) => p.status !== "sorti" || (keepSortiMs && p.exitAt && now - p.exitAt < keepSortiMs));
}

export function kpis(patients, now, delays, ioaMin = DEFAULT_IOA_MIN) {
  const act = patients.filter((p) => p.status !== "sorti");
  const c = (s) => act.filter((p) => p.status === s).length;
  const med = act.filter((p) => p.status === "attente_med");
  const tri = act.filter((p) => p.status === "attente_tri");
  return {
    present: act.length,
    aTrier: tri.length,
    attenteMed: med.length,
    enSoins: act.filter((p) => IN_CARE.includes(p.status)).length,
    attenteLit: c("attente_lit"),
    maxWaitMed: med.reduce((m, p) => Math.max(m, now - (p.triageAt || p.arrivalAt || now)), 0),
    maxWaitTri: tri.reduce((m, p) => Math.max(m, now - (p.arrivalAt || now)), 0),
    overdueMed: med.filter((p) => waitInfo(p, now, delays).overdue).length,
    overdueTri: tri.filter((p) => triageWaitInfo(p, now, ioaMin).overdue).length,
  };
}

/** Occupation des boxes : { boxId: patient|null } (un seul patient par box). */
export function boxOccupancy(boxes, patients) {
  const occ = {};
  for (const b of boxes) occ[b.id] = null;
  for (const p of patients) {
    if (p.box && IN_CARE.includes(p.status) && p.box in occ && !occ[p.box]) occ[p.box] = p;
  }
  return occ;
}

/** Patch Firebase à appliquer lors d'un changement de statut. */
export function statusPatch(p, status, now, extra = {}) {
  const patch = { status, ...extra };
  if (IN_CARE.includes(status) && !p.seenAt) patch.seenAt = now;
  if (status === "attente_lit" || status === "attente_med" || status === "attente_tri") patch.box = null;
  if (status === "sorti") { patch.exitAt = now; patch.box = null; }
  return patch;
}

// ---------- base de données patients ----------
export function matchPatient(p, f = {}) {
  if (f.triage && p.triage !== f.triage) return false;
  if (f.status && p.status !== f.status) return false;
  if (f.outcome && p.outcome !== f.outcome) return false;
  if (f.unit && p.unit !== f.unit) return false;
  if (f.from && (p.day || dayKey(p.arrivalAt)) < f.from) return false;
  if (f.to && (p.day || dayKey(p.arrivalAt)) > f.to) return false;
  if (f.q) {
    const hay = [padNum(p.num), String(p.num ?? ""), p.nom, p.prenom, p.naissance, p.nir, p.ref, p.motif, p.note, p.age, OUTCOMES[p.outcome], STATUS[p.status]?.label]
      .join(" ").toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t))) return false;
  }
  return true;
}
export const searchPatients = (list, f) =>
  list.filter((p) => matchPatient(p, f)).sort((a, b) => (b.arrivalAt || 0) - (a.arrivalAt || 0));

const median = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export function stats(list) {
  const toCare = list.filter((p) => p.seenAt && p.arrivalAt).map((p) => p.seenAt - p.arrivalAt);
  const total = list.filter((p) => p.exitAt && p.arrivalAt).map((p) => p.exitAt - p.arrivalAt);
  const byTriage = {};
  for (const k of TRIAGE_ORDER) byTriage[k] = list.filter((p) => p.triage === k).length;
  return { count: list.length, medianToCare: median(toCare), medianTotal: median(total), byTriage };
}

/** Chronologie d'un passage (pour la fiche détaillée). */
export function timeline(p) {
  const ev = [];
  if (p.arrivalAt) ev.push({ t: p.arrivalAt, label: "Arrivée" + (p.arrivalMode ? " — " + (ARRIVAL_MODES[p.arrivalMode] || p.arrivalMode) : "") });
  if (p.triageAt) ev.push({ t: p.triageAt, label: "Tri infirmier : " + (TRIAGE[p.triage]?.label || "—") });
  if (p.seenAt) ev.push({ t: p.seenAt, label: "Début de prise en charge" + (p.boxName ? " — " + p.boxName : "") });
  if (p.exitAt) ev.push({ t: p.exitAt, label: "Sortie : " + (OUTCOMES[p.outcome] || "—") });
  return ev.sort((a, b) => a.t - b.t);
}

const csvCell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // anti injection de formule tableur
  return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
export function toCSV(list) {
  const head = ["N°", "Jour", "Arrivée", "Mode", "Nom", "Prénom", "Naissance", "N° sécu (fictif)", "Réf.", "Âge", "Sexe", "Motif", "Tri", "Heure tri", "Début soins", "Sortie", "Devenir", "Délai arrivée→soins (min)", "Durée totale (min)", "Note"];
  const rows = list.map((p) => [
    padNum(p.num), p.day || dayKey(p.arrivalAt), fmtTime(p.arrivalAt), ARRIVAL_MODES[p.arrivalMode] || "", p.nom, p.prenom, p.naissance, p.nir, p.ref, p.age, p.sex, p.motif,
    p.triage, fmtTime(p.triageAt), fmtTime(p.seenAt), fmtTime(p.exitAt), OUTCOMES[p.outcome] || "",
    p.seenAt && p.arrivalAt ? Math.round((p.seenAt - p.arrivalAt) / 60000) : "",
    p.exitAt && p.arrivalAt ? Math.round((p.exitAt - p.arrivalAt) / 60000) : "", p.note,
  ]);
  return "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
}

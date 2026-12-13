// Squelette commun aux écrans d'affichage : écoute Firebase, tick 1 s,
// messages / alerte / pré-alerte en superposition, sons.
import { watchAll } from "./fb.js";
import { initSoundButton, beepMessage, beepAlert, beepPreAlert } from "./sound.js";
import { esc, fmtDuration } from "./shared.js";

const MSG_SHOW_MS = 20000;

export function startScreen(render, { sound = true } = {}) {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <div id="preBanner" class="prebanner"></div>
    <div id="ovMsg" class="ov"><h1 id="ovMsgT"></h1></div>
    <div id="ovAlert" class="ov"><h1 id="ovAlertT"></h1><p id="ovAlertP"></p></div>`;
  document.body.append(...wrap.children);
  if (sound) {
    const b = document.createElement("button");
    b.className = "btn sm"; b.style.cssText = "position:fixed;right:10px;bottom:10px;z-index:70;opacity:.7";
    document.body.append(b); initSoundButton(b);
  }
  const seen = { msg: null, alert: null, pre: null }; let first = true, S = null;

  const overlays = (s, now) => {
    const e = s.etat || {};
    // message à l'équipe : visible 20 s
    const m = e.message, showMsg = m && m.text && now - m.ts < MSG_SHOW_MS;
    document.getElementById("ovMsg").classList.toggle("show", !!showMsg);
    if (showMsg) document.getElementById("ovMsgT").textContent = m.text;
    // alerte : tant qu'elle est active
    const a = e.alert, aOn = a && a.active;
    document.getElementById("ovAlert").classList.toggle("show", !!aOn);
    if (aOn) { document.getElementById("ovAlertT").textContent = a.type || "ALERTE"; document.getElementById("ovAlertP").textContent = a.text || ""; }
    // pré-alerte arrivée
    const pre = e.preAlert, pOn = pre && pre.active;
    const pb = document.getElementById("preBanner");
    pb.classList.toggle("show", !!pOn);
    document.body.classList.toggle("pad-top", !!pOn);
    if (pOn) {
      const left = pre.eta ? pre.eta - now : null;
      pb.textContent = `⚠ Arrivée : ${pre.text || "patient en route"}` + (left != null ? ` — ETA ${left > 0 ? fmtDuration(left) : "imminente"}` : "");
    }
  };
  const sounds = (e) => {
    if (first) { seen.msg = e.message?.ts; seen.alert = e.alert?.ts; seen.pre = e.preAlert?.ts; first = false; return; }
    if (e.message?.ts && e.message.ts !== seen.msg) beepMessage();
    if (e.alert?.active && e.alert.ts !== seen.alert) beepAlert();
    if (e.preAlert?.active && e.preAlert.ts !== seen.pre) beepPreAlert();
    seen.msg = e.message?.ts; seen.alert = e.alert?.ts; seen.pre = e.preAlert?.ts;
  };
  const tick = () => { if (!S) return; const now = Date.now(); overlays(S, now); render(S, now); };
  watchAll((s) => { S = s; if (sound) sounds(s.etat || {}); tick(); });
  setInterval(tick, 1000);
}

export const currentUnit = (S) => {
  const id = S.etat?.unitId;
  return id && S.unites?.[id] ? { id, ...S.unites[id] } : null;
};
export { esc };

// Notifications sonores (Web Audio). Le navigateur exige un clic pour activer le son.
let ctx = null, enabled = false;

function tone(freq, dur, delay = 0, vol = 0.18, type = "sine") {
  if (!enabled || !ctx) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const beepMessage = () => { tone(660, 0.18); tone(880, 0.25, 0.2); };
export const beepAlert = () => { for (let i = 0; i < 4; i++) { tone(880, 0.22, i * 0.5, 0.3, "square"); tone(660, 0.22, i * 0.5 + 0.25, 0.3, "square"); } };
export const beepPreAlert = () => { tone(520, 0.2); tone(520, 0.2, 0.3); tone(780, 0.35, 0.6); };
export const beepCall = () => { tone(784, 0.2); tone(988, 0.2, 0.22); tone(1175, 0.35, 0.44); };
export const beepOverdue = () => { tone(300, 0.4, 0, 0.2, "triangle"); };

export function initSoundButton(btn) {
  const upd = () => { btn.textContent = enabled ? "🔔 Son activé" : "🔕 Activer le son"; btn.classList.toggle("on", enabled); };
  btn.addEventListener("click", () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    enabled = !enabled; upd();
    if (enabled) beepMessage();
  });
  upd();
}

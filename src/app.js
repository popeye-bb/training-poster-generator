import { THEMES, TEMPLATES, wrapText } from "./poster.js";

const FIELDS = ["title", "subtitle", "speaker", "time", "place", "signup", "org", "template", "theme"];
const $ = (id) => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

const read = () => Object.fromEntries(FIELDS.map((f) => [f, $(f).value]));
const write = (cfg) => FIELDS.forEach((f) => { if (cfg[f] != null) $(f).value = cfg[f]; });

function lines(text, font, maxWidth) {
  ctx.font = font;
  return wrapText(text, maxWidth, (s) => ctx.measureText(s).width);
}
function drawLines(text, x, y, font, color, maxWidth, lineHeight, align = "left") {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "top";
  const ls = lines(text, font, maxWidth);
  ls.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return y + ls.length * lineHeight;
}
function roundRect(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

function draw(cfg) {
  const t = THEMES[cfg.theme] || THEMES.ink;
  ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
  // decorative circles
  ctx.globalAlpha = 0.16; ctx.fillStyle = t.accent;
  ctx.beginPath(); ctx.arc(W - 90, 120, 260, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(60, H - 160, 200, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  const pad = 84;
  if (cfg.template === "minimal") {
    ctx.fillStyle = t.panel; ctx.fillRect(0, 0, W, H);
    let y = 180;
    y = drawLines(cfg.org, pad, y, `600 34px ${FONT}`, t.accent, W - pad * 2, 44) + 70;
    y = drawLines(cfg.title, pad, y, `800 92px ${FONT}`, "#17202b", W - pad * 2, 116) + 36;
    y = drawLines(cfg.subtitle, pad, y, `400 42px ${FONT}`, "#4b5568", W - pad * 2, 60) + 90;
    ctx.fillStyle = t.accent; ctx.fillRect(pad, y, 120, 8); y += 70;
    for (const s of [cfg.speaker, cfg.time, cfg.place, cfg.signup])
      y = drawLines(s, pad, y, `500 40px ${FONT}`, "#17202b", W - pad * 2, 58) + 18;
    return;
  }
  if (cfg.template === "split") {
    ctx.fillStyle = t.panel; ctx.fillRect(0, H * 0.58, W, H * 0.42);
    let y = 130;
    y = drawLines(cfg.org, pad, y, `600 34px ${FONT}`, t.accent, W - pad * 2, 44) + 54;
    y = drawLines(cfg.title, pad, y, `800 96px ${FONT}`, t.text, W - pad * 2, 120) + 30;
    drawLines(cfg.subtitle, pad, y, `400 42px ${FONT}`, t.sub, W - pad * 2, 60);
    y = H * 0.58 + 80;
    for (const s of [cfg.speaker, cfg.time, cfg.place, cfg.signup])
      y = drawLines(s, pad, y, `600 42px ${FONT}`, "#17202b", W - pad * 2, 60) + 22;
    return;
  }
  const titleSize = cfg.template === "bold" ? 128 : 96;
  let y = 120;
  y = drawLines(cfg.org, pad, y, `600 34px ${FONT}`, t.accent, W - pad * 2, 44) + 64;
  y = drawLines(cfg.title, pad, y, `800 ${titleSize}px ${FONT}`, t.text, W - pad * 2, titleSize * 1.22) + 34;
  y = drawLines(cfg.subtitle, pad, y, `400 44px ${FONT}`, t.sub, W - pad * 2, 64) + 80;
  roundRect(pad, y, W - pad * 2, 430, 28, t.panel);
  let cy = y + 52;
  for (const s of [cfg.speaker, cfg.time, cfg.place, cfg.signup])
    cy = drawLines(s, pad + 48, cy, `600 42px ${FONT}`, "#17202b", W - pad * 2 - 96, 58) + 26;
}

function render() {
  const cfg = read();
  draw(cfg);
  localStorage.setItem("poster-config", JSON.stringify(cfg));
}
FIELDS.forEach((f) => $(f).addEventListener("input", render));

try { const saved = JSON.parse(localStorage.getItem("poster-config")); if (saved) write(saved); } catch {}
render();

$("download").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = `${read().title || "poster"}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
});
$("random").addEventListener("click", () => {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  $("template").value = pick(TEMPLATES);
  $("theme").value = pick(Object.keys(THEMES));
  render();
});
$("exportJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(read(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "poster-config.json"; a.click();
  URL.revokeObjectURL(a.href);
});
$("importJson").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  write(JSON.parse(await file.text()));
  render();
});

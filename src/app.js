import { THEMES, TEMPLATES, wrapText, parseConfig, validateConfig, CONFIG_FIELDS, posterFilename, parseHighlights, layoutChips } from "./poster.js";

const FIELDS = CONFIG_FIELDS;
const $ = (id) => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const SERIF = '"Songti SC","SimSun",serif';

const read = () => Object.fromEntries(FIELDS.map((f) => [f, $(f)?.value ?? ""]));
const write = (cfg) => FIELDS.forEach((f) => { if (cfg[f] != null && $(f)) $(f).value = cfg[f]; });

function text(str, x, y, font, color, align = "left", spacing = 0) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "top";
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
}
function lines(str, font, maxWidth) {
  ctx.font = font;
  return wrapText(str, maxWidth, (s) => ctx.measureText(s).width);
}
function drawLines(str, x, y, font, color, maxWidth, lineHeight) {
  const ls = lines(str, font, maxWidth);
  ls.forEach((l, i) => text(l, x, y + i * lineHeight, font, color));
  return y + ls.length * lineHeight;
}
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${c.join(",")})`;
}

function backdrop(t) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, shade(t.bg, 26)); g.addColorStop(0.55, t.bg); g.addColorStop(1, shade(t.bg, -22));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // dot grid, top right
  ctx.fillStyle = t.accent;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) {
    ctx.globalAlpha = 0.28 - r * 0.03;
    ctx.beginPath(); ctx.arc(W - 380 + c * 42, 84 + r * 42, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // concentric rings, bottom left
  ctx.strokeStyle = t.accent;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.20 - i * 0.04; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-40, H - 60, 150 + i * 74, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // thin frame
  ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);
}

function chips(cfg, t, x, y) {
  const items = parseHighlights(cfg.highlights);
  ctx.font = `600 32px ${FONT}`;
  // Wrap within the poster's content width: four long tags used to run
  // straight off the right edge of the canvas.
  const { placed, height } = layoutChips(items, W - x * 2, (s) => ctx.measureText(s).width);
  for (const chip of placed) {
    ctx.strokeStyle = t.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x + chip.x, y + chip.y, chip.w, 58, 29); ctx.stroke();
    text(chip.text, x + chip.x + chip.w / 2, y + chip.y + 11, `600 32px ${FONT}`, t.text, "center");
  }
  return y + height;
}

function infoCard(cfg, t, x, y, w) {
  const rows = [["主讲", cfg.speaker], ["时间", cfg.time], ["地点", cfg.place], ["报名", cfg.signup]]
    .filter(([, v]) => v?.trim());
  const rowH = 96, h = rows.length * rowH + 36;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rr(x, y, w, h, 30, t.panel);
  ctx.restore();
  rows.forEach(([label, value], i) => {
    const ry = y + 18 + i * rowH;
    if (i) { ctx.fillStyle = "rgba(23,32,43,.10)"; ctx.fillRect(x + 44, ry, w - 88, 2); }
    rr(x + 44, ry + 26, 84, 46, 12, t.accent);
    text(label, x + 86, ry + 33, `700 30px ${FONT}`, "#17202b", "center");
    const v = value.replace(/^主讲[:：]\s*/, "");
    drawLines(v, x + 156, ry + 24, `600 39px ${FONT}`, "#17202b", w - 200, 50);
  });
  return y + h;
}

function draw(cfg) {
  const t = THEMES[cfg.theme] || THEMES.ink;
  const pad = 92;

  if (cfg.template === "minimal") {
    ctx.fillStyle = t.panel; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = t.accent; ctx.fillRect(0, 0, 14, H);
    let y = 170;
    y = drawLines(cfg.org, pad, y, `600 34px ${FONT}`, t.accent, W - pad * 2, 44) + 76;
    y = drawLines(cfg.title, pad, y, `800 94px ${SERIF}`, "#17202b", W - pad * 2, 122) + 38;
    y = drawLines(cfg.subtitle, pad, y, `400 42px ${FONT}`, "#4b5568", W - pad * 2, 62) + 84;
    ctx.fillStyle = t.accent; ctx.fillRect(pad, y, 120, 8); y += 74;
    for (const s of [cfg.speaker, cfg.time, cfg.place, cfg.signup])
      y = drawLines(s, pad, y, `500 40px ${FONT}`, "#17202b", W - pad * 2, 58) + 20;
    return;
  }

  backdrop(t);
  let y = 104;
  text(cfg.org, pad, y, `600 33px ${FONT}`, t.accent, "left", 2);
  text("TRAINING", W - pad, y + 4, `600 26px ${FONT}`, t.sub, "right", 6);
  y += 96;
  ctx.fillStyle = t.accent; ctx.fillRect(pad, y, 72, 6); y += 52;

  const titleSize = cfg.template === "bold" ? 132 : 104;
  y = drawLines(cfg.title, pad, y, `800 ${titleSize}px ${FONT}`, t.text, W - pad * 2, titleSize * 1.24) + 36;
  y = drawLines(cfg.subtitle, pad, y, `400 45px ${FONT}`, t.sub, W - pad * 2, 66) + 54;
  y = chips(cfg, t, pad, y) + 64;

  if (cfg.template === "split") {
    ctx.fillStyle = t.panel; ctx.fillRect(36, y, W - 72, H - y - 36);
    let cy = y + 64;
    for (const s of [cfg.speaker, cfg.time, cfg.place, cfg.signup])
      cy = drawLines(s, pad, cy, `600 43px ${FONT}`, "#17202b", W - pad * 2, 60) + 26;
    return;
  }
  y = infoCard(cfg, t, pad, y, W - pad * 2);
  text(cfg.org, W / 2, H - 118, `500 30px ${FONT}`, t.sub, "center", 4);
}

function render() {
  const cfg = read();
  draw(cfg);
  localStorage.setItem("poster-config", JSON.stringify(cfg));
}
FIELDS.forEach((f) => $(f)?.addEventListener("input", render));

try { const saved = JSON.parse(localStorage.getItem("poster-config")); if (saved && !validateConfig(saved).length) write(saved); } catch {}
render();

$("download").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = posterFilename(read().title);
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
  const { config, errors } = parseConfig(await file.text());
  if (errors.length) { alert(`配置导入失败：${errors.join("；")}`); return; }
  write(config);
  render();
});

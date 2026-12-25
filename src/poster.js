export const THEMES = {
  ink:    { bg: "#10233f", panel: "#f7f1df", accent: "#d9a441", text: "#ffffff", sub: "#c9d6ea" },
  forest: { bg: "#173d2c", panel: "#f4efe2", accent: "#e2b34a", text: "#ffffff", sub: "#cfe3d5" },
  sunset: { bg: "#7c2d12", panel: "#fff3e4", accent: "#f59e0b", text: "#ffffff", sub: "#fed7aa" },
  plum:   { bg: "#3b174d", panel: "#f7eefc", accent: "#e879c6", text: "#ffffff", sub: "#e9d5ff" },
};

export const TEMPLATES = ["classic", "bold", "minimal", "split"];

/** Wrap text by measuring with a canvas-like measure function. */
export function wrapText(text, maxWidth, measure) {
  const lines = [];
  let line = "";
  for (const ch of String(text ?? "")) {
    if (ch === "\n") { lines.push(line); line = ""; continue; }
    if (line && measure(line + ch) > maxWidth) { lines.push(line); line = ch; }
    else line += ch;
  }
  if (line || lines.length === 0) lines.push(line);
  return lines;
}

export const CONFIG_FIELDS = ["title", "subtitle", "speaker", "time", "place", "signup", "org", "highlights", "template", "theme"];

/**
 * Split the highlights field into at most 4 tags. Users separate tags
 * with whatever punctuation is at hand (",", "，", "、", ";", "；" or a
 * newline), so accept all of them instead of drawing one giant chip.
 */
export function parseHighlights(str) {
  return String(str ?? "")
    .split(/[,，、;；\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

/**
 * Lay out highlight chips left to right within maxWidth, wrapping to a
 * new row when the next chip would cross the right edge (four long tags
 * used to run off the poster). A single tag wider than maxWidth is
 * truncated with an ellipsis. `measure` is a canvas-like text measurer;
 * returned x/y are relative to the chips block's top-left corner.
 */
export function layoutChips(items, maxWidth, measure, { padX = 56, gap = 20, rowGap = 16, height = 58 } = {}) {
  const placed = [];
  let cx = 0, cy = 0;
  for (let text of items) {
    if (measure(text) + padX > maxWidth) {
      const chars = [...text];
      while (chars.length && measure(chars.join("") + "…") + padX > maxWidth) chars.pop();
      text = chars.join("") + "…";
    }
    const w = Math.min(measure(text) + padX, maxWidth);
    if (cx > 0 && cx + w > maxWidth) { cx = 0; cy += height + rowGap; }
    placed.push({ text, x: cx, y: cy, w });
    cx += w + gap;
  }
  return { placed, height: placed.length ? cy + height : 0 };
}

/**
 * Parse an imported config JSON string. Returns { config, errors }:
 * config is null when errors is non-empty. A valid config is normalized
 * to exactly CONFIG_FIELDS (missing text fields become "", template/theme
 * get defaults, unknown keys are dropped) so importing a partial config
 * never leaves stale values from the previous poster in place.
 */
export function parseConfig(text) {
  let cfg;
  try {
    cfg = JSON.parse(text);
  } catch {
    return { config: null, errors: ["invalid JSON"] };
  }
  const errors = validateConfig(cfg);
  if (errors.length) return { config: null, errors };
  const config = {};
  for (const field of CONFIG_FIELDS) config[field] = cfg[field] ?? "";
  if (!config.template) config.template = TEMPLATES[0];
  if (!config.theme) config.theme = Object.keys(THEMES)[0];
  return { config, errors: [] };
}

export function validateConfig(cfg) {
  if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) {
    return ["config must be an object"];
  }
  const errors = [];
  if (typeof cfg.title !== "string" || !cfg.title.trim()) errors.push("title is required");
  // Optional text fields are fed to .trim()/.split() when drawing, so a
  // non-string value from an imported JSON config must be caught here.
  for (const field of ["subtitle", "speaker", "time", "place", "signup", "org", "highlights"]) {
    if (cfg[field] != null && typeof cfg[field] !== "string") {
      errors.push(`${field} must be a string`);
    }
  }
  if (cfg.template && !TEMPLATES.includes(cfg.template)) {
    errors.push(`unknown template: ${String(cfg.template)}`);
  }
  // Object.hasOwn, not `in`: "toString"/"constructor" are inherited
  // properties and would otherwise pass as valid theme names.
  if (cfg.theme && (typeof cfg.theme !== "string" || !Object.hasOwn(THEMES, cfg.theme))) {
    errors.push(`unknown theme: ${String(cfg.theme)}`);
  }
  return errors;
}

/**
 * Build a safe download filename from the poster title. Titles routinely
 * contain characters that are illegal in filenames ("/", ":", "?", …) or
 * leading/trailing dots and spaces, which browsers silently mangle or
 * truncate; normalize them here so the saved PNG keeps a predictable name.
 */
export function posterFilename(title) {
  let base = String(title ?? "")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+|\.+$/g, "")
    .trim();
  // Truncate by code point, not UTF-16 unit, so the 80-char cap never
  // splits an emoji into a lone surrogate; re-trim dots/spaces the cut
  // may have exposed at the end (Windows strips those silently).
  base = [...base].slice(0, 80).join("").replace(/[\s.]+$/g, "");
  // Windows reserves device names (CON, PRN, AUX, NUL, COM1-9, LPT1-9)
  // with any extension, so "CON.png" cannot be saved there; break the
  // reserved stem with an underscore.
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(base)) {
    base = base.replace(/^([^.]*)/, "$1_");
  }
  return `${base || "poster"}.png`;
}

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

export function validateConfig(cfg) {
  const errors = [];
  if (!cfg.title?.trim()) errors.push("title is required");
  if (cfg.template && !TEMPLATES.includes(cfg.template)) errors.push(`unknown template: ${cfg.template}`);
  if (cfg.theme && !(cfg.theme in THEMES)) errors.push(`unknown theme: ${cfg.theme}`);
  return errors;
}

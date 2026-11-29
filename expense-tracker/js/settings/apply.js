/**
 * Applies the settings to the page.
 * Everything works by setting CSS variables on the <html> element (see css/base/variables.css),
 * so the look can change instantly without reloading.
 */

const COL_DEFAULT = Object.assign({}, COL);   // built-in category colors

// Every CSS variable this file may set (all are cleared before each apply)
const MANAGED_VARS = ["--ac", "--tx", "--mu", "--hc", "--bd", "--ok", "--dg", "--btn", "--btnt", "--btns", "--card-bg", "--gl2",
  "--bgm", "--bg-user", "--bg-filter", "--bg-transform", "--glow-o", "--font", "--fs", "--hw", "--hw2",
  "--maxw", "--gap", "--pad", "--radius", "--btn-radius", "--sb-radius", "--blur", "--sh"];

// "#ff8a3d" -> [255, 138, 61]
function hexRgb(h) {
  h = String(h || "").replace("#", "");
  if (h.length === 3) h = h.split("").map(c => c + c).join("");
  const n = parseInt(h, 16);
  return isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbaOf(hex, a) { const c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

// Loads a Google Font when one is chosen (needs internet)
function loadFont(name) {
  let link = document.getElementById("gf-user");
  if (!name) { if (link) link.remove(); return; }
  const href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + ":wght@400;500;600;700&display=swap";
  if (!link) { link = document.createElement("link"); link.id = "gf-user"; link.rel = "stylesheet"; document.head.appendChild(link); }
  if (link.href !== href) link.href = href;
}

// The font name actually used for the current settings ("" = nothing extra to load)
function chosenFont(c) {
  if (c.font === "Custom") return (c.customFont || "").trim();
  if (c.font === "Poppins" || c.font === "System default") return "";
  return c.font;
}

function applySettings() {
  const root = document.documentElement;
  const mode = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  const t = SET[mode], c = SET.common, alpha = ALPHA_DEFAULTS[mode], defs = COLOR_DEFAULTS[mode];
  const put = (k, v) => root.style.setProperty(k, v);
  MANAGED_VARS.forEach(k => root.style.removeProperty(k));

  // ----- Colors
  if (t.accent) put("--ac", t.accent);
  if (t.text) put("--tx", t.text);
  if (t.muted) put("--mu", t.muted);
  if (t.heading) put("--hc", t.heading);
  if (t.border) put("--bd", rgbaOf(t.border, alpha.border));
  if (t.ok) put("--ok", t.ok);
  if (t.dg) put("--dg", t.dg);
  if (t.btn) {
    put("--btn", t.btn);
    put("--btns", "0 6px 22px " + rgbaOf(t.btn, 0.35) + ",0 8px 18px rgba(0,0,0,.35)");
  }
  if (t.btnText) put("--btnt", t.btnText);
  if (t.card || t.cardOpacity !== null) {
    const opacity = (t.cardOpacity === null ? alpha.cardOpacity * 100 : t.cardOpacity) / 100;
    put("--card-bg", rgbaOf(t.card || defs.card, opacity));
    if (t.card) put("--gl2", rgbaOf(t.card, 0.94));
  }

  // ----- Background
  if (t.bgType === "solid" && t.bgColor) put("--bgm", t.bgColor);
  if (t.bgType === "gradient") put("--bgm", "linear-gradient(" + (t.bgAngle || 160) + "deg," + (t.bgColor || defs.bgColor) + "," + (t.bgColor2 || defs.bgColor2) + ")");
  if (t.bgType === "image" && c.bgImage) {
    const dim = (t.bgDim || 0) / 100, shade = mode === "light" ? "255,255,255" : "0,0,0";
    const url = String(c.bgImage).replace(/"/g, "%22");
    put("--bg-user", "linear-gradient(rgba(" + shade + "," + dim + "),rgba(" + shade + "," + dim + ")), url(\"" + url + "\") center/" + (t.bgFit === "contain" ? "contain" : "cover") + " no-repeat");
    if (t.bgBlur > 0) { put("--bg-filter", "blur(" + t.bgBlur + "px)"); put("--bg-transform", "scale(1.06)"); }
    if (t.bgColor) put("--bgm", t.bgColor);
  }
  const base = mode === "light" ? 0.5 : 1;
  if (!c.glow) put("--glow-o", "0");
  else if (c.glowStrength !== 100) put("--glow-o", String(base * c.glowStrength / 100));

  // ----- Text and fonts
  const font = chosenFont(c);
  loadFont(font);
  if (c.font === "System default") put("--font", 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
  else if (font) put("--font", '"' + font.replace(/"/g, "") + '",Poppins,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
  if (c.fontScale !== 100) put("--fs", String(c.fontScale / 100));
  if (c.headingWeight) { put("--hw", String(c.headingWeight)); put("--hw2", String(Math.max(400, c.headingWeight - 100))); }

  // ----- Layout and shapes
  root.setAttribute("data-layout", c.layout === "sidebar" ? "sidebar" : "top");
  if (c.width !== 1180) put("--maxw", c.width + "px");
  const density = { compact: ["10px", "12px"], spacious: ["20px", "22px"] }[c.density];
  if (density) { put("--gap", density[0]); put("--pad", density[1]); }
  if (c.radius !== 28) put("--radius", c.radius + "px");
  const btn = { rounded: "12px", square: "4px" }[c.btnShape];
  if (btn) put("--btn-radius", btn);
  const bar = { rounded: "22px", square: "10px" }[c.barShape];
  if (bar) put("--sb-radius", bar);
  if (c.blur !== 30) put("--blur", c.blur + "px");
  if (!c.shadows) put("--sh", "0 0 0 transparent");

  // ----- Category colors (charts and lists)
  Object.keys(COL_DEFAULT).forEach(k => { COL[k] = COL_DEFAULT[k]; });
  Object.assign(COL, SET.catColors);
}

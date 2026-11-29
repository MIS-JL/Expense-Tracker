/**
 * Settings menu (the panel that opens from the Settings button).
 * Every control is created here from the lists below, so adding a control is one line:
 *   stColorRow / stRangeRow / stSelectRow / stToggleRow(scope, key, label ...)
 * scope: "theme" (saved per Dark/Light theme), "common" (both themes) or "cat" (category colors).
 * The matching apply code lives in apply.js.
 */

let stTab = "theme";
let stResetArmed = false;
const ST_TABS = [["theme", "Theme"], ["colors", "Colors"], ["background", "Background"], ["text", "Text & Fonts"], ["layout", "Layout"], ["backup", "Backup"]];
const stMode = () => document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
const stMsg = text => { const m = $("stmsg"); if (m) m.textContent = text; };

// Current value of a setting
function stVal(scope, k) {
  if (scope === "theme") return SET[stMode()][k];
  if (scope === "common") return SET.common[k];
  return SET.catColors[k];
}
function stDefault(scope, k) {
  if (scope === "theme") return THEME_FIELDS[k];
  if (scope === "common") return COMMON_FIELDS[k];
  return null;
}

// ---------- Control builders
function stColorRow(scope, k, label, fallback) {
  const cur = stVal(scope, k), def = fallback || COLOR_DEFAULTS[stMode()][k] || "#ffffff";
  return `<div class="srow"><label>${label}</label><div class="sctl"><input type="color" data-s="${scope}" data-k="${k}" value="${cur || def}"><button class="b2 mini" data-act="reset:${scope}:${k}"${cur ? "" : " disabled"}>Default</button></div></div>`;
}
function stRangeRow(scope, k, label, min, max, step, unit, fallback, resettable) {
  const cur = stVal(scope, k), v = (cur === null || cur === undefined) ? fallback : cur;
  const reset = resettable ? `<button class="b2 mini" data-act="reset:${scope}:${k}"${cur === null ? " disabled" : ""}>Default</button>` : "";
  return `<div class="srow"><label>${label} <span class="mu" data-val="${k}">${v}${unit}</span></label><div class="sctl"><input type="range" data-s="${scope}" data-k="${k}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${v}">${reset}</div></div>`;
}
function stSelectRow(scope, k, label, options) {
  const cur = String(stVal(scope, k) === null || stVal(scope, k) === undefined ? "" : stVal(scope, k));
  return `<div class="srow"><label>${label}</label><select data-s="${scope}" data-k="${k}">${options.map(o => `<option value="${esc(o[0])}"${String(o[0]) === cur ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select></div>`;
}
function stToggleRow(scope, k, label) {
  return `<div class="srow"><label>${label}</label><input type="checkbox" data-s="${scope}" data-k="${k}"${stVal(scope, k) ? " checked" : ""}></div>`;
}
function stModeBanner() {
  const m = stMode(), other = m === "dark" ? "light" : "dark";
  return `<div class="smode">These settings apply to the <b>${m === "dark" ? "Dark" : "Light"}</b> theme. <button class="b2 mini" data-act="mode:${other}">Edit the ${other === "dark" ? "Dark" : "Light"} theme</button></div>`;
}

// ---------- Tabs
function stThemeTab() {
  const m = stMode();
  return `<div class="srow"><label>Mode</label><div class="seg"><button class="b2${m === "dark" ? " on" : ""}" data-act="mode:dark">Dark</button><button class="b2${m === "light" ? " on" : ""}" data-act="mode:light">Light</button></div></div>
  <div class="shd">Presets</div>
  <div class="presets">${PRESETS.map(p => `<button class="preset b2" data-act="preset:${p.id}"><i style="background:${p.c[0]}"></i><i style="background:${p.c[1]}"></i><span>${esc(p.name)}</span></button>`).join("")}</div>
  <div class="mu">A preset sets the colors and background of both themes. Your fonts, layout and image stay.</div>
  <div class="shd">Reset</div>
  <button class="b2" data-act="reset-all">${stResetArmed ? "Click again to reset everything" : "Reset all appearance settings"}</button>`;
}
function stColorsTab() {
  const cats = allCats().concat(["Loan"]);
  return stModeBanner() +
    stColorRow("theme", "accent", "Accent (charts, links)") +
    stColorRow("theme", "text", "Main text") +
    stColorRow("theme", "muted", "Soft text") +
    stColorRow("theme", "heading", "Titles") +
    stColorRow("theme", "card", "Card color") +
    stRangeRow("theme", "cardOpacity", "Card opacity", 0, 100, 1, "%", Math.round(ALPHA_DEFAULTS[stMode()].cardOpacity * 100), true) +
    stColorRow("theme", "border", "Card border") +
    stColorRow("theme", "btn", "Button") +
    stColorRow("theme", "btnText", "Button text") +
    stColorRow("theme", "ok", "Good (paid, available)") +
    stColorRow("theme", "dg", "Warning (owed, over limit)") +
    `<div class="shd">Category colors (both themes)</div>` +
    cats.map(k => stColorRow("cat", k, esc(k), COL[k] || "#a78bfa")).join("");
}
function stBackgroundTab() {
  const t = SET[stMode()];
  let h = stModeBanner() + stSelectRow("theme", "bgType", "Background", [["default", "Default (gradient + glow)"], ["solid", "Solid color"], ["gradient", "Gradient"], ["image", "Image"]]);
  if (t.bgType === "solid") h += stColorRow("theme", "bgColor", "Background color");
  if (t.bgType === "gradient") h += stColorRow("theme", "bgColor", "Color 1") + stColorRow("theme", "bgColor2", "Color 2") + stRangeRow("theme", "bgAngle", "Angle", 0, 360, 5, "°", 160);
  if (t.bgType === "image") {
    h += `<div class="srow"><label>Image (used by both themes)</label><div class="sctl"><label class="b2 filebtn">Upload<input type="file" id="stbgfile" accept="image/*" hidden></label><button class="b2 mini" data-act="bgclear"${SET.common.bgImage ? "" : " disabled"}>Remove</button></div></div>
    <div class="srow"><label>Or image link</label><div class="sctl"><input type="text" id="stbgurl" placeholder="https://..."><button class="b2 mini" data-act="bgurl">Use</button></div></div>` +
      stSelectRow("theme", "bgFit", "Image fit", [["cover", "Fill the screen"], ["contain", "Show whole image"]]) +
      stRangeRow("theme", "bgDim", "Dim / fade", 0, 80, 5, "%", 0) +
      stRangeRow("theme", "bgBlur", "Blur", 0, 20, 1, "px", 0) +
      stColorRow("theme", "bgColor", "Color behind the image");
    if (!SET.common.bgImage) h += `<div class="mu">Upload a picture or paste a link to see it.</div>`;
  }
  h += `<div class="shd">Glow effect (both themes)</div>` + stToggleRow("common", "glow", "Show the copper / silver glow");
  if (SET.common.glow) h += stRangeRow("common", "glowStrength", "Glow strength", 0, 100, 5, "%", 100);
  return h;
}
function stTextTab() {
  const c = SET.common;
  let h = stSelectRow("common", "font", "Font", FONT_CHOICES.map(f => [f.n, f.n]));
  if (c.font === "Custom") h += `<div class="srow"><label>Google Font name</label><input type="text" data-s="common" data-k="customFont" placeholder="e.g. Pacifico" value="${esc(c.customFont || "")}"></div>`;
  h += stRangeRow("common", "fontScale", "Text size", 80, 130, 5, "%", 100) +
    stSelectRow("common", "headingWeight", "Title weight", [["", "Default"], ["400", "Regular"], ["500", "Medium"], ["600", "Semi-bold"], ["700", "Bold"], ["800", "Extra bold"]]) +
    `<div class="mu">Fonts come from Google Fonts and need internet. Text colors are in the Colors tab.</div>`;
  return h;
}
function stLayoutTab() {
  return stSelectRow("common", "layout", "Menu position", [["top", "Top menu bar"], ["sidebar", "Left sidebar (large screens)"]]) +
    stRangeRow("common", "width", "Content width", 900, 1600, 20, "px", 1180) +
    stSelectRow("common", "density", "Spacing", [["compact", "Compact"], ["normal", "Normal"], ["spacious", "Spacious"]]) +
    stRangeRow("common", "radius", "Card corner roundness", 0, 40, 1, "px", 28) +
    stSelectRow("common", "btnShape", "Button shape", [["pill", "Pill"], ["rounded", "Rounded"], ["square", "Square"]]) +
    stSelectRow("common", "barShape", "Menu bar shape", [["pill", "Pill"], ["rounded", "Rounded"], ["square", "Square"]]) +
    stRangeRow("common", "blur", "Glass blur", 0, 50, 1, "px", 30) +
    stToggleRow("common", "shadows", "Shadows");
}
function stBackupTab() {
  return `<div class="mu">Settings are saved in this browser. Download them to keep a copy or to use on another device.</div>
  <div class="srow"><label>Download my settings</label><button class="b2" data-act="export">Download</button></div>
  <div class="srow"><label>Load settings from a file</label><label class="b2 filebtn">Choose file<input type="file" id="stimp" accept=".json,application/json" hidden></label></div>`;
}
const ST_RENDER = { theme: stThemeTab, colors: stColorsTab, background: stBackgroundTab, text: stTextTab, layout: stLayoutTab, backup: stBackupTab };

// ---------- Panel
function stBuild() {
  $("stm").innerHTML = `<div class="card stg-card">
    <div class="sp"><h2>Settings</h2><button class="b2" data-act="close" aria-label="Close">${ic("x")}</button></div>
    <div class="stabs" id="sttabs"></div>
    <div class="stbody" id="stbody"></div>
    <div class="mu" id="stmsg" style="margin-top:8px"></div>
  </div>`;
}
function stRender() {
  $("sttabs").innerHTML = ST_TABS.map(t => `<button class="b2${t[0] === stTab ? " on" : ""}" data-stab="${t[0]}">${t[1]}</button>`).join("");
  $("stbody").innerHTML = ST_RENDER[stTab]();
}
function openSettings() {
  if (!$("stm").dataset.built) { stBuild(); $("stm").dataset.built = "1"; }
  if (!$("stm").classList.contains("hide")) { $("stm").classList.add("hide"); return; }
  stResetArmed = false;
  stMsg("");
  stRender();
  $("stm").classList.remove("hide");
}

// ---------- Changing a setting
function stSet(scope, k, v) {
  if (scope === "theme") SET[stMode()][k] = v;
  else if (scope === "common") SET.common[k] = v;
  else if (v === null) { delete SET.catColors[k]; if (!(k in COL_DEFAULT)) delete COL[k]; }
  else SET.catColors[k] = v;
  if (!saveSettings()) stMsg("Could not save: the browser has no room left (the image may be too large).");
  applySettings();
  if (scope === "cat") render();
}
function stChange(el, final) {
  const k = el.dataset.k;
  let v = el.type === "checkbox" ? el.checked : el.type === "range" ? Number(el.value) : el.value;
  if (k === "headingWeight") v = v === "" ? "" : Number(v);
  stSet(el.dataset.s, k, v);
  if (el.type === "range") { const sp = $("stm").querySelector('[data-val="' + k + '"]'); if (sp) sp.textContent = el.value + (el.dataset.unit || ""); }
  if (final) stRender();
}

// Shrinks a photo so it fits in browser storage
function stImage(file, done) {
  const fr = new FileReader();
  fr.onerror = () => done(null);
  fr.onload = () => {
    const img = new Image();
    img.onerror = () => done(null);
    img.onload = () => {
      const scale = Math.min(1, 1920 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      done(cv.toDataURL("image/jpeg", 0.82));
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function stUseImage(url) {
  SET.common.bgImage = url;
  SET[stMode()].bgType = "image";
  if (!saveSettings()) stMsg("Could not save: the browser has no room left (the image may be too large).");
  applySettings();
  stRender();
}

// ---------- Events (the panel is rebuilt often, so everything is handled here)
$("stg").onclick = openSettings;
$("stm").addEventListener("input", e => {
  const el = e.target;
  if (el.dataset && el.dataset.k && (el.type === "color" || el.type === "range")) stChange(el, false);
});
$("stm").addEventListener("change", e => {
  const el = e.target;
  if (el.id === "stbgfile" && el.files[0]) {
    stImage(el.files[0], url => { if (url) stUseImage(url); else stMsg("That file could not be read as an image."); });
  } else if (el.id === "stimp" && el.files[0]) {
    el.files[0].text().then(text => { stMsg(importSettingsText(text) ? "Settings loaded." : "That file is not a settings file."); stRender(); });
  } else if (el.dataset && el.dataset.k) stChange(el, true);
});
$("stm").addEventListener("click", e => {
  const b = e.target.closest("[data-act],[data-stab]");
  if (!b) return;
  if (b.dataset.stab) { stTab = b.dataset.stab; stRender(); return; }
  const parts = b.dataset.act.split(":"), a = parts[0];
  if (a !== "reset-all" && stResetArmed) stResetArmed = false;
  if (a === "close") $("stm").classList.add("hide");
  else if (a === "mode") { theme(parts[1], true); stRender(); }
  else if (a === "preset") { applyPreset(parts[1]); render(); stRender(); stMsg("Preset applied."); }
  else if (a === "reset") { stSet(parts[1], parts[2], stDefault(parts[1], parts[2])); stRender(); }
  else if (a === "reset-all") {
    if (!stResetArmed) { stResetArmed = true; stRender(); return; }
    stResetArmed = false; resetSettings(); stRender(); stMsg("Everything is back to the default look.");
  }
  else if (a === "export") saveFile("expense-tracker-settings.json", exportSettingsText());
  else if (a === "bgurl") { const u = ($("stbgurl").value || "").trim(); if (u) stUseImage(u); else stMsg("Paste an image link first."); }
  else if (a === "bgclear") { SET.common.bgImage = ""; SET[stMode()].bgType = "default"; saveSettings(); applySettings(); stRender(); }
});

/**
 * Settings store: the current settings (SET), loading, saving, presets, backup.
 * Settings are saved in this browser (localStorage key "et-settings").
 */

// SET = { dark: {...}, light: {...}, common: {...}, catColors: {...} }
let SET = defaultSettings();

function defaultSettings() {
  return { dark: Object.assign({}, THEME_FIELDS), light: Object.assign({}, THEME_FIELDS), common: Object.assign({}, COMMON_FIELDS), catColors: {} };
}

// Keep only known settings so old or hand-edited files can't break the page
function mergeSettings(saved) {
  const d = defaultSettings();
  if (!saved || typeof saved !== "object") return d;
  ["dark", "light"].forEach(m => {
    Object.keys(THEME_FIELDS).forEach(k => { if (saved[m] && saved[m][k] !== undefined) d[m][k] = saved[m][k]; });
  });
  Object.keys(COMMON_FIELDS).forEach(k => { if (saved.common && saved.common[k] !== undefined) d.common[k] = saved.common[k]; });
  if (saved.catColors && typeof saved.catColors === "object") d.catColors = Object.assign({}, saved.catColors);
  return d;
}

function loadSettings() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"); } catch (e) {}
  SET = mergeSettings(saved);
}

// Returns false when the browser has no room left (for example a very large image)
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SET)); return true; } catch (e) { return false; }
}

function resetSettings() {
  SET = defaultSettings();
  saveSettings();
  applySettings();
  render();
}

// A preset replaces the colors and background of both themes (fonts, layout and images stay)
function applyPreset(id) {
  const p = PRESETS.find(x => x.id === id);
  if (!p) return;
  ["dark", "light"].forEach(m => { SET[m] = Object.assign({}, THEME_FIELDS, p.apply[m] || {}); });
  Object.assign(SET.common, p.apply.common || {});
  saveSettings();
  applySettings();
}

function exportSettingsText() { return JSON.stringify(SET, null, 2); }

// Returns true when the text was valid settings
function importSettingsText(text) {
  try {
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== "object" || !(obj.common || obj.dark || obj.light)) return false;
    SET = mergeSettings(obj);
    saveSettings();
    applySettings();
    render();
    return true;
  } catch (e) { return false; }
}

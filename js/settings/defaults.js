/**
 * Settings: defaults, presets and choices.
 * To add a new preset, font or default value, edit this file.
 *
 * "theme" fields are saved separately for the Dark and the Light theme.
 * "common" fields are shared by both themes.
 * null / empty means "use the default look from the CSS files".
 */

const SETTINGS_KEY = "et-settings";

// Settings saved per theme (Dark and Light each have their own copy)
const THEME_FIELDS = {
  accent: null,        // highlight color (charts, links)
  text: null,          // main text color
  muted: null,         // soft / small text color
  heading: null,       // page and section titles
  border: null,        // card border color
  ok: null,            // "good" color (paid, available)
  dg: null,            // "warning" color (owed, over limit)
  btn: null,           // main button color
  btnText: null,       // main button text color
  card: null,          // card (glass) color
  cardOpacity: null,   // card opacity, 0-100
  bgType: "default",   // default | solid | gradient | image
  bgColor: null,
  bgColor2: null,
  bgAngle: 160,
  bgFit: "cover",      // cover | contain
  bgDim: 0,            // darken / lighten the background image, 0-80
  bgBlur: 0            // blur the background image, 0-20 px
};

// Settings shared by both themes
const COMMON_FIELDS = {
  font: "Poppins",
  customFont: "",      // any Google Font name, used when font is "Custom"
  fontScale: 100,      // text size, percent
  headingWeight: "",   // "" = default
  layout: "top",       // top (menu bar) | sidebar
  width: 1180,         // content width, px
  radius: 28,          // card corner radius, px
  btnShape: "pill",    // pill | rounded | square
  barShape: "pill",    // top bar / menu shape
  density: "normal",   // compact | normal | spacious
  blur: 30,            // glass blur, px
  shadows: true,
  glow: true,          // copper / silver glow behind the page
  glowStrength: 100,   // percent
  bgImage: ""          // uploaded or linked background image
};

// Colors shown in the pickers when nothing has been changed yet
const COLOR_DEFAULTS = {
  dark:  { accent: "#ff8a3d", text: "#f5f5f7", muted: "#a3a3ae", heading: "#f5f5f7", border: "#ffffff", ok: "#6ee7b7", dg: "#ff7b86", btn: "#ffffff", btnText: "#0b0b0e", card: "#ffffff", bgColor: "#08080b", bgColor2: "#030304" },
  light: { accent: "#e8600a", text: "#16161b", muted: "#6b6b76", heading: "#16161b", border: "#ffffff", ok: "#0f8a5f", dg: "#d1334a", btn: "#17171c", btnText: "#ffffff", card: "#ffffff", bgColor: "#f6f2ec", bgColor2: "#ebe5de" }
};

// Default see-through amounts (0-1) used together with the colors above
const ALPHA_DEFAULTS = {
  dark:  { border: 0.17, cardOpacity: 0.06 },
  light: { border: 0.95, cardOpacity: 0.65 }
};

// Fonts in the Font list ("Custom" lets you type any Google Font name)
const FONT_CHOICES = [
  { n: "Poppins" }, { n: "Inter" }, { n: "Roboto" }, { n: "Montserrat" }, { n: "Open Sans" },
  { n: "Lato" }, { n: "Nunito" }, { n: "Space Grotesk" }, { n: "Playfair Display" },
  { n: "Merriweather" }, { n: "Roboto Mono" }, { n: "System default" }, { n: "Custom" }
];

// Ready-made looks. "apply" overrides THEME_FIELDS / COMMON_FIELDS.
const PRESETS = [
  { id: "copper", name: "Copper Glow", c: ["#ff8a3d", "#08080b"], apply: { dark: {}, light: {}, common: { glow: true, glowStrength: 100 } } },
  { id: "ocean", name: "Ocean", c: ["#38bdf8", "#071a2b"], apply: {
      dark: { accent: "#38bdf8", bgType: "gradient", bgColor: "#04111f", bgColor2: "#0b2a44", btn: "#e6f6ff", btnText: "#06182b" },
      light: { accent: "#0284c7", bgType: "gradient", bgColor: "#e6f2fa", bgColor2: "#d3e8f5", btn: "#0c3556", btnText: "#ffffff" },
      common: { glow: false } } },
  { id: "emerald", name: "Emerald", c: ["#34d399", "#06140f"], apply: {
      dark: { accent: "#34d399", bgType: "gradient", bgColor: "#04130d", bgColor2: "#0a2a1d", btn: "#d1fae5", btnText: "#052e1c" },
      light: { accent: "#059669", bgType: "gradient", bgColor: "#e6f5ee", bgColor2: "#d2eadf", btn: "#064e3b", btnText: "#ffffff" },
      common: { glow: false } } },
  { id: "violet", name: "Violet", c: ["#a78bfa", "#0b0617"], apply: {
      dark: { accent: "#a78bfa", bgType: "gradient", bgColor: "#0b0617", bgColor2: "#1b1040", btn: "#ede9fe", btnText: "#1e1b4b" },
      light: { accent: "#7c3aed", bgType: "gradient", bgColor: "#efeafb", bgColor2: "#e0d8f6", btn: "#2e1065", btnText: "#ffffff" },
      common: { glow: false } } },
  { id: "rose", name: "Rose", c: ["#fb7185", "#18070c"], apply: {
      dark: { accent: "#fb7185", bgType: "gradient", bgColor: "#18070c", bgColor2: "#3a0f1e", btn: "#ffe4e6", btnText: "#4c0519" },
      light: { accent: "#e11d48", bgType: "gradient", bgColor: "#fbeaee", bgColor2: "#f6d5dd", btn: "#4c0519", btnText: "#ffffff" },
      common: { glow: false } } },
  { id: "mono", name: "Mono", c: ["#e5e5e5", "#0a0a0a"], apply: {
      dark: { accent: "#e5e5e5", bgType: "solid", bgColor: "#0a0a0a", btn: "#f5f5f5", btnText: "#0a0a0a" },
      light: { accent: "#262626", bgType: "solid", bgColor: "#f4f4f5", btn: "#18181b", btnText: "#ffffff" },
      common: { glow: false } } }
];

/**
 * Phone menu: the hamburger button opens a drawer from the left with the tabs and the other buttons.
 * The drawer closes with the X, a tap outside it, the Escape key, or after you choose an option.
 * The tab buttons in the drawer use the same data-v attribute as the desktop tabs, so view() in
 * render/views.js switches the page and marks the active tab in both places.
 */

// Buttons in the drawer that act like a button elsewhere on the page
const MNAV_ACTIONS = { add: "addb", cal: "calb", settings: "stg", sync: "syb", theme: "th" };

function mnavOpen() {
  $("mnavth").innerHTML = $("th").innerHTML;   // shows the current Dark / Light button text
  $("mnav").classList.add("open");
  $("mnav").setAttribute("aria-hidden", "false");
  $("mnu").setAttribute("aria-expanded", "true");
  document.documentElement.classList.add("menu-open");
  $("mnavx").focus();
}

function mnavClose() {
  $("mnav").classList.remove("open");
  $("mnav").setAttribute("aria-hidden", "true");
  $("mnu").setAttribute("aria-expanded", "false");
  document.documentElement.classList.remove("menu-open");
}

$("mnu").onclick = mnavOpen;
$("mnavx").onclick = () => { mnavClose(); $("mnu").focus(); };
$("mnavov").onclick = () => { mnavClose(); $("mnu").focus(); };

$("mnav").addEventListener("click", e => {
  const b = e.target.closest("button[data-mact],button[data-v]");
  if (!b) return;
  const act = b.dataset.mact;
  if (act === "theme") {               // switching Dark / Light keeps the menu open
    $(MNAV_ACTIONS.theme).click();
    $("mnavth").innerHTML = $("th").innerHTML;
    return;
  }
  mnavClose();                          // tabs switch in global-events.js (data-v); actions are run here
  if (act) $(MNAV_ACTIONS[act]).click();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("mnav").classList.contains("open")) { mnavClose(); $("mnu").focus(); }
});

// If the window becomes wide (for example a phone is turned sideways), close the drawer
const mnavMedia = window.matchMedia ? window.matchMedia("(max-width: 820px)") : null;
if (mnavMedia && mnavMedia.addEventListener) mnavMedia.addEventListener("change", e => { if (!e.matches) mnavClose(); });

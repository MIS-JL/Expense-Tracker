/**
 * Calendar: a popup to pick a date and see only that day's transactions.
 *  - Days that have at least one recorded transaction are highlighted (taken from the real records, S.expenses).
 *  - The picked date (DSEL) is highlighted and both transaction lists show only that date.
 *  - calSync() runs at the end of every render(), so highlights and lists update by themselves
 *    when a transaction is added, changed or deleted.
 */

const CAL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// The month shown in the popup
let CAL = { y: new Date().getFullYear(), m: new Date().getMonth() };

// "YYYY-MM-DD" from a year, month index (0-11) and day
const calKey = (y, m, d) => y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");

// How many transactions each date has: { "2026-11-10": 2, ... }
function calCounts() {
  const c = {};
  S.expenses.forEach(e => { c[e.date] = (c[e.date] || 0) + 1; });
  return c;
}

// "2026-11-10" -> "Tue, Nov 10, 2026" (long) or "Nov 10, 2026" (short)
function calText(key, long) {
  const p = key.split("-").map(Number), d = new Date(p[0], p[1] - 1, p[2]);
  return d.toLocaleDateString("en", long ? { weekday: "short", month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
}

// Draws the month in the popup
function calRender() {
  const counts = calCounts(), years = Object.keys(counts).map(k => +k.slice(0, 4)), cy = new Date().getFullYear();
  const lo = Math.min(cy, CAL.y, ...years) - 3, hi = Math.max(cy, CAL.y, ...years) + 5;
  $("calmo").innerHTML = CAL_MONTHS.map((n, i) => `<option value="${i}"${i === CAL.m ? " selected" : ""}>${n}</option>`).join("");
  $("calmo").value = String(CAL.m);
  let ys = "";
  for (let y = lo; y <= hi; y++) ys += `<option value="${y}"${y === CAL.y ? " selected" : ""}>${y}</option>`;
  $("calyr").innerHTML = ys;
  $("calyr").value = String(CAL.y);

  const first = new Date(CAL.y, CAL.m, 1).getDay(), days = new Date(CAL.y, CAL.m + 1, 0).getDate();
  let grid = "";
  for (let i = 0; i < first; i++) grid += `<span class="cal-day cal-blank"></span>`;
  for (let d = 1; d <= days; d++) {
    const k = calKey(CAL.y, CAL.m, d), n = counts[k] || 0;
    grid += `<button class="cal-day${n ? " has" : ""}${k === DSEL ? " sel" : ""}" data-d="${k}"${n ? ` title="${n} transaction${n === 1 ? "" : "s"}"` : ""} aria-pressed="${k === DSEL}">${d}</button>`;
  }
  $("calg").innerHTML = grid;
  $("calinfo").textContent = DSEL
    ? "Selected: " + calText(DSEL, true) + " · " + (counts[DSEL] ? counts[DSEL] + " transaction" + (counts[DSEL] === 1 ? "" : "s") : "no transactions")
    : "Pick a date to see only that day's transactions.";
}

// Called by render(): updates the button, the banners above the lists, and the popup if it is open
function calSync() {
  const n = DSEL ? S.expenses.filter(e => e.date === DSEL).length : 0;
  $("callbl").textContent = DSEL ? calText(DSEL, false) : "Calendar";
  $("calb").classList.toggle("on", !!DSEL);
  const banner = DSEL
    ? `Showing transactions for <b>${esc(calText(DSEL, true))}</b> · ${n} found <button class="lk" data-calclear="1">Clear date</button>`
    : "";
  ["dfb", "dfr"].forEach(id => { $(id).innerHTML = banner; $(id).classList.toggle("hide", !DSEL); });
  if (!$("calm").classList.contains("hide")) calRender();
}

function calOpen() {
  const base = DSEL || today();
  CAL.y = +base.slice(0, 4);
  CAL.m = +base.slice(5, 7) - 1;
  calRender();
  $("calm").classList.remove("hide");
}
function calClose() { $("calm").classList.add("hide"); }

// Pick a date: close the popup and show that day's transactions
function calSelect(key) {
  DSEL = key;
  calClose();
  view("tx");
  render();
}
function calToday() { calSelect(today()); }

// Back to all transactions
function calClear() {
  DSEL = null;
  render();
}

// Previous / next month (moves across years too)
function calShift(n) {
  CAL.m += n;
  if (CAL.m < 0) { CAL.m = 11; CAL.y--; }
  if (CAL.m > 11) { CAL.m = 0; CAL.y++; }
  calRender();
}

$("calb").onclick = calOpen;
$("calx").onclick = calClose;
$("calm").onclick = e => { if (e.target === $("calm")) calClose(); };
$("calp").onclick = () => calShift(-1);
$("caln").onclick = () => calShift(1);
$("calmo").onchange = () => { CAL.m = +$("calmo").value; calRender(); };
$("calyr").onchange = () => { CAL.y = +$("calyr").value; calRender(); };
$("calg").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) calSelect(b.dataset.d); });
$("calt").onclick = calToday;
$("calc").onclick = calClear;
document.addEventListener("click", e => { if (e.target.closest("[data-calclear]")) calClear(); });

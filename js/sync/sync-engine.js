/**
 * Sync engine: keeps this device and your private GitHub repository in step.
 *  - syncNow() downloads the cloud copy, merges if needed, and uploads when this device has changes.
 *  - Every change you make marks the data "dirty"; with auto-sync on it uploads a couple of seconds later.
 *  - The page also checks GitHub at start-up and when you come back to the tab.
 * The connection (repo, token...) is saved in this browser under "et-sync".
 */

const SYNC_KEY = "et-sync";
let SYNC = { repo: "", branch: "main", path: "expense-tracker-data.json", token: "", auto: true, sha: "", dirty: false, last: 0 };
let syncBusy = false, syncAgain = false, syncTimer = null, syncGen = 0;
let syncState = "off", syncError = "";   // off | idle | syncing | error

// The preview inside Claude blocks requests to GitHub; sync works in the GitHub Pages / ZIP version
const syncBlocked = () => !!(window && window.claude);
const syncConfigured = () => !!(SYNC.repo && SYNC.token);

function syncLoadCfg() {
  try { Object.assign(SYNC, JSON.parse(localStorage.getItem(SYNC_KEY) || "{}")); } catch (e) {}
}
function syncSaveCfg() {
  try { localStorage.setItem(SYNC_KEY, JSON.stringify(SYNC)); } catch (e) {}
}

// Called after every change to your data
function syncMarkDirty() {
  if (!syncConfigured() || syncBlocked()) return;
  SYNC.dirty = true;
  syncGen++;
  syncSaveCfg();
  clearTimeout(syncTimer);
  if (SYNC.auto) syncTimer = setTimeout(() => syncNow(), 2500);
  syncRefreshUi();
}

function syncSetState(state, error) {
  syncState = state;
  syncError = error || "";
  syncRefreshUi();
}

async function syncNow() {
  if (!syncConfigured() || syncBlocked()) return;
  if (syncBusy) { syncAgain = true; return; }
  syncBusy = true;
  clearTimeout(syncTimer);
  syncSetState("syncing");
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const gen = syncGen;
      const remote = await ghGet(SYNC);                          // { sha, text } or null
      let snap = syncSnapshot(), push = SYNC.dirty;
      if (remote) {
        const theirs = JSON.parse(remote.text);
        if (remote.sha !== SYNC.sha) {                           // the cloud copy changed since we last synced
          if (SYNC.dirty || !SYNC.sha) { snap = syncMerge(snap, theirs); push = JSON.stringify(snap) !== JSON.stringify(theirs); }   // keep both sides; upload only if this device added something
          else { snap = theirs; push = false; }                  // nothing new here: take the cloud copy
          syncApply(snap);
        }
      } else push = true;                                        // first upload
      if (push) {
        try {
          SYNC.sha = await ghPut(SYNC, JSON.stringify(snap), remote ? remote.sha : "", "Update expense data");
          if (syncGen === gen) SYNC.dirty = false; else syncAgain = true;
          break;
        } catch (e) {
          if (e.code === "conflict" && attempt < 2) continue;    // the cloud copy changed meanwhile: merge again
          throw e;
        }
      } else { SYNC.sha = remote.sha; if (syncGen === gen) SYNC.dirty = false; break; }
    }
    SYNC.last = Date.now();
    syncSaveCfg();
    syncSetState("idle");
  } catch (e) {
    syncSaveCfg();
    syncSetState("error", e.message || "Sync failed.");
  } finally {
    syncBusy = false;
    if (syncAgain) { syncAgain = false; syncNow(); }
  }
}

// First connection (or changed settings): check the repo, then sync
async function syncConnect(vals) {
  const repo = String(vals.repo || "").trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/+$/, "");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error("The repository must look like yourname/expense-data.");
  if (!String(vals.token || "").trim()) throw new Error("Paste your GitHub token.");
  const cfg = Object.assign({}, SYNC, {
    repo: repo,
    branch: String(vals.branch || "main").trim() || "main",
    path: (String(vals.path || "").trim() || "expense-tracker-data.json").replace(/^\/+/, ""),
    token: String(vals.token).trim(),
    auto: vals.auto !== false,
    sha: ""
  });
  await ghCheckRepo(cfg);
  Object.assign(SYNC, cfg);
  syncSaveCfg();
  await syncNow();
}

// Stops syncing on this device (your data on this device and in GitHub stays)
function syncDisconnect() {
  clearTimeout(syncTimer);
  Object.assign(SYNC, { repo: "", token: "", sha: "", dirty: false, last: 0 });
  syncSaveCfg();
  syncSetState("off");
}

// Start-up: load the connection, check GitHub, and check again when you return to the tab
function syncInit() {
  syncLoadCfg();
  SYNC_READY = true;
  syncSetState(syncConfigured() && !syncBlocked() ? "idle" : "off");
  if (syncConfigured() && !syncBlocked() && SYNC.auto) syncNow();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && syncConfigured() && !syncBlocked() && SYNC.auto && !syncBusy && Date.now() - SYNC.last > 30000) syncNow();
  });
}

/**
 * Sync window (the "Sync" button in the top bar): connect to your private GitHub repo,
 * see the status, sync now, or disconnect.
 */

// Updates the Sync button text and the status line
function syncRefreshUi() {
  const label = $("sylbl"), btn = $("syb");
  if (!label || !btn) return;
  let text = "Sync";
  if (syncConfigured() && !syncBlocked()) {
    if (syncState === "syncing") text = "Syncing...";
    else if (syncState === "error" || SYNC.dirty) text = "Not synced";
    else text = "Synced";
  }
  label.textContent = text;
  btn.classList.toggle("on", syncConfigured() && !syncBlocked());
  const st = $("systat");
  if (!st) return;
  if (syncBlocked()) { st.className = "mu"; st.textContent = "Sync with GitHub works in the GitHub Pages / ZIP version of this site. It is switched off in this preview."; return; }
  if (!syncConfigured()) { st.className = "mu"; st.textContent = "Not connected. Your data is saved only in this browser."; return; }
  const when = SYNC.last ? " Last synced: " + new Date(SYNC.last).toLocaleString("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + "." : "";
  if (syncState === "error") { st.className = "dg"; st.textContent = "Problem: " + syncError + (SYNC.dirty ? " Your changes are saved on this device and will upload when it works again." : ""); return; }
  st.className = "mu";
  st.textContent = "Connected to " + SYNC.repo + " (" + SYNC.branch + ")." + (syncState === "syncing" ? " Syncing..." : SYNC.dirty ? " Changes waiting to upload." : " Everything is up to date.") + when;
}

function syncBuild() {
  $("sym").innerHTML = `<div class="card sync-card">
    <div class="sp"><h2>Sync with GitHub</h2><button class="b2" id="syx" aria-label="Close">${ic("x")}</button></div>
    <div id="systat" class="mu" style="margin:8px 0 12px"></div>
    <div class="fg">
      <div style="grid-column:1/-1"><label for="syrepo">Private repository (yourname/reponame)</label><input id="syrepo" placeholder="yourname/expense-data" autocomplete="off"></div>
      <div><label for="sybranch">Branch</label><input id="sybranch" placeholder="main"></div>
      <div><label for="sypath">File name</label><input id="sypath" placeholder="expense-tracker-data.json"></div>
      <div style="grid-column:1/-1"><label for="sytok">GitHub token</label><input id="sytok" type="password" placeholder="github_pat_..." autocomplete="off"></div>
      <div style="grid-column:1/-1"><label class="chk" style="margin-top:0"><input type="checkbox" id="syauto"> Sync automatically after every change</label></div>
    </div>
    <div class="cal-foot"><button id="sycon">Connect and sync</button><button class="b2" id="synow">Sync now</button><button class="b2" id="sydis">Disconnect</button></div>
    <div class="mu" id="symsg" style="margin-top:8px"></div>
    <details class="sy-help"><summary>How to set it up (once)</summary>
      <ol>
        <li>On GitHub, create a <b>private</b> repository, for example <b>expense-data</b>, and tick "Add a README".</li>
        <li>Go to GitHub Settings, Developer settings, Personal access tokens, <b>Fine-grained tokens</b>, Generate new token.</li>
        <li>Repository access: <b>Only select repositories</b> and choose that repository. Permissions: <b>Contents = Read and write</b>.</li>
        <li>Copy the token, paste it above with the repository name, and press <b>Connect and sync</b>.</li>
        <li>Do the same on your other device (same repository and token). If it already has data, both are merged.</li>
      </ol>
      <p>The token is saved only in this browser, never in the website files. Do not use sync on a shared computer. If you lose a device, delete the token on GitHub.</p>
      <p>Each sync is a commit in your repository, so GitHub also keeps the history of your data.</p>
    </details>
  </div>`;
}

function syncOpen() {
  if (!$("sym").dataset.built) { syncBuild(); $("sym").dataset.built = "1"; }
  $("syrepo").value = SYNC.repo;
  $("sybranch").value = SYNC.branch;
  $("sypath").value = SYNC.path;
  $("sytok").value = SYNC.token;
  $("syauto").checked = !!SYNC.auto;
  $("symsg").textContent = "";
  syncRefreshUi();
  $("sym").classList.remove("hide");
}
const syncMsg = t => { const m = $("symsg"); if (m) m.textContent = t; };

$("syb").onclick = syncOpen;
$("sym").addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (e.target === $("sym") || (b && b.id === "syx")) { $("sym").classList.add("hide"); return; }
  if (!b) return;
  if (syncBlocked()) { syncMsg("Sync is switched off in this preview."); return; }
  if (b.id === "sycon") {
    syncMsg("Connecting...");
    try {
      await syncConnect({ repo: $("syrepo").value, branch: $("sybranch").value, path: $("sypath").value, token: $("sytok").value, auto: $("syauto").checked });
      syncMsg(syncState === "error" ? "" : "Connected. Your data is now synced.");
    } catch (err) { syncMsg(err.message); }
  } else if (b.id === "synow") {
    if (!syncConfigured()) { syncMsg("Connect first."); return; }
    syncMsg("");
    SYNC.auto = $("syauto").checked; syncSaveCfg();
    await syncNow();
  } else if (b.id === "sydis") {
    syncDisconnect();
    $("sytok").value = "";
    syncMsg("Disconnected. Your data stays on this device and in GitHub.");
  }
});

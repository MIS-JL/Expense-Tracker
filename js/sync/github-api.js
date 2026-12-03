/**
 * GitHub calls used by the sync: read and write ONE json file in your private repository.
 * Uses the GitHub "contents" API with your personal access token.
 */

const GH_API = "https://api.github.com";

const ghHeaders = token => ({ "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" });
const textToB64 = text => btoa(unescape(encodeURIComponent(text)));
const b64ToText = b64 => decodeURIComponent(escape(atob(String(b64).replace(/\s/g, ""))));
const ghUrl = cfg => GH_API + "/repos/" + cfg.repo + "/contents/" + cfg.path.split("/").map(encodeURIComponent).join("/");

// Turns a failed response into a short message you can read (err.code: "conflict" or "http")
async function ghError(r, what) {
  let detail = "";
  try { detail = (await r.json()).message || ""; } catch (e) {}
  const err = new Error("");
  if (r.status === 401) err.message = "GitHub did not accept the token. Check that it is correct and has not expired.";
  else if (r.status === 403) err.message = "GitHub refused the request. Check that the token has \"Contents: Read and write\" for this repository (or you may have hit a rate limit).";
  else if (r.status === 404) err.message = what === "repo" ? "Repository not found, or the token has no access to it." : "Not found on GitHub. Check the repository, branch and file path.";
  else err.message = "GitHub error " + r.status + (detail ? ": " + detail : "");
  err.code = (r.status === 409 || r.status === 422) ? "conflict" : "http";
  return err;
}

// fetch that reports "no internet" in plain words
async function ghFetch(url, opts) {
  try { return await fetch(url, opts); }
  catch (e) { const err = new Error("No internet connection (or GitHub cannot be reached)."); err.code = "offline"; throw err; }
}

// Checks that the repository exists and the token can see it
async function ghCheckRepo(cfg) {
  const r = await ghFetch(GH_API + "/repos/" + cfg.repo, { headers: ghHeaders(cfg.token), cache: "no-store" });
  if (!r.ok) throw await ghError(r, "repo");
}

// Returns { sha, text }, or null when the file does not exist yet
async function ghGet(cfg) {
  const url = ghUrl(cfg) + "?ref=" + encodeURIComponent(cfg.branch);
  const r = await ghFetch(url + "&_=" + Date.now(), { headers: ghHeaders(cfg.token), cache: "no-store" });
  if (r.status === 404) return null;
  if (!r.ok) throw await ghError(r, "file");
  const j = await r.json();
  if (j.content && j.encoding === "base64") return { sha: j.sha, text: b64ToText(j.content) };
  // bigger files come back without content: ask for the raw text instead
  const raw = await ghFetch(url, { headers: Object.assign(ghHeaders(cfg.token), { "Accept": "application/vnd.github.raw+json" }), cache: "no-store" });
  if (!raw.ok) throw await ghError(raw, "file");
  return { sha: j.sha, text: await raw.text() };
}

// Saves the file (creates it when sha is empty). Returns the new sha.
async function ghPut(cfg, text, sha, message) {
  const body = { message: message, content: textToB64(text), branch: cfg.branch };
  if (sha) body.sha = sha;
  const r = await ghFetch(ghUrl(cfg), { method: "PUT", headers: Object.assign(ghHeaders(cfg.token), { "Content-Type": "application/json" }), body: JSON.stringify(body) });
  if (!r.ok) throw await ghError(r, "file");
  return (await r.json()).content.sha;
}

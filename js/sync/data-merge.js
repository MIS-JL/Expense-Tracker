/**
 * Turns your data into one file for GitHub (a "snapshot"), puts a snapshot back on this device,
 * and merges two snapshots when both devices changed something.
 *
 * Snapshot = { version: 1, users: [{id, name}], data: { <userId>: { expenses, payments, cards, cats, ltypes } } }
 * Appearance settings and "which user is open" stay on each device and are not synced.
 */

// Everything on this device, as one snapshot
function syncSnapshot() {
  const data = {};
  USERS.forEach(u => {
    if (u.id === AU) {
      data[u.id] = { expenses: S.expenses, payments: S.payments || [], cards: S.cards || null, cats: S.cats || [], ltypes: S.ltypes || [] };
    } else {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(lk(u.id)) || "null"); } catch (e) {}
      data[u.id] = d || { expenses: [], payments: [], cards: null };
    }
  });
  return { version: 1, users: USERS.map(u => ({ id: u.id, name: u.name })), data: data };
}

// Union of two lists of records by id (this device's version wins when both have the same id)
function mergeById(mine, theirs) {
  const m = new Map();
  (theirs || []).forEach(e => m.set(e.id, e));
  (mine || []).forEach(e => m.set(e.id, e));
  return Array.from(m.values());
}
const mergeNames = (a, b) => Array.from(new Set((a || []).concat(b || [])));

function mergeUserData(mine, theirs) {
  mine = mine || {}; theirs = theirs || {};
  let cards = null;
  if (mine.cards && theirs.cards) {
    const m = new Map();
    theirs.cards.forEach(c => m.set(c.name, c));
    mine.cards.forEach(c => m.set(c.name, c));
    cards = Array.from(m.values());
  } else cards = mine.cards || theirs.cards || null;
  return {
    expenses: mergeById(mine.expenses, theirs.expenses),
    payments: mergeById(mine.payments, theirs.payments),
    cards: cards,
    cats: mergeNames(mine.cats, theirs.cats),
    ltypes: mergeNames(mine.ltypes, theirs.ltypes)
  };
}

// Keeps everything from both sides. (An item deleted on one device can come back if both devices
// changed things before syncing; delete it again if that happens.)
function syncMerge(mine, theirs) {
  const users = mine.users.slice();
  theirs.users.forEach(u => { if (!users.some(x => x.id === u.id)) users.push(u); });
  const data = {};
  users.forEach(u => { data[u.id] = mergeUserData(mine.data[u.id], theirs.data[u.id]); });
  return { version: 1, users: users, data: data };
}

// Puts a snapshot on this device and redraws the page
function syncApply(snap) {
  const old = USERS.map(u => u.id);
  USERS = snap.users.length ? snap.users.map(u => ({ id: u.id, name: u.name })) : USERS;
  if (!USERS.some(u => u.id === AU)) AU = USERS[0].id;
  USERS.forEach(u => { try { localStorage.setItem(lk(u.id), JSON.stringify(snap.data[u.id] || { expenses: [], payments: [], cards: null })); } catch (e) {} });
  old.forEach(id => { if (!USERS.some(u => u.id === id)) { try { localStorage.removeItem(lk(id)); } catch (e) {} } });
  try { localStorage.setItem("et-profiles", JSON.stringify({ users: USERS, active: AU })); } catch (e) {}
  loadUser(AU);
}

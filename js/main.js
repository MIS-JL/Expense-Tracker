/**
 * Start-up: runs last. Sets form defaults, loads saved data, draws the page and connects to account storage.
 */

// Appearance settings (colors, fonts, layout...) saved from the Settings menu
loadSettings();
SETTINGS_READY = true;
applySettings();

document.querySelectorAll("[data-i]").forEach(el=>el.insertAdjacentHTML("afterbegin",ic(el.dataset.i)));

$("k").innerHTML=opts(CARDS);$("d").value=today();$("mo").value=today().slice(0,7);

try{const pr=JSON.parse(localStorage.getItem("et-profiles")||"null");if(pr&&pr.users&&pr.users.length){USERS=pr.users;AU=USERS.some(u=>u.id===pr.active)?pr.active:USERS[0].id}}catch(e){}

try{const L=JSON.parse(localStorage.getItem(lk(AU))||"null");if(L&&L.expenses){S=L;S.payments=S.payments||[]}}catch(e){}

render();

(async()=>{
  try{
    if(!window.claude)return;
    const user=await window.claude.use("user"),db=await window.claude.use("db");
    if(!user||!db)return;
    const id=await user.id();if(!id)return;
    col=db.collection("data/users/"+id);
    const pf=await col.doc("profiles").get();
    if(pf.exists){const d=pf.data();if(d.users&&d.users.length){USERS=d.users;AU=USERS.some(u=>u.id===d.active)?d.active:USERS[0].id}}
    else saveUsers();
    await loadUser(AU);
  }catch(e){}
})();

// GitHub sync: load the saved connection and check GitHub
syncInit();

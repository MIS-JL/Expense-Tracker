/**
 * Saving and loading: this browser (localStorage) and your account storage.
 * Each user has their own saved data.
 */

// Where each user's data is stored: browser key (lk) and account document (dn).
const lk=id=>id==="main"?"expense-tracker":"et-u-"+id,dn=id=>id==="main"?"tracker":"u_"+id;

// Send a pending save right away.
function flush(){clearTimeout(timer);if(pend){const f=pend;pend=null;f()}}

// Save the current user's data (browser first, then account storage).
function save(){
  try{localStorage.setItem(lk(AU),JSON.stringify(S))}catch(e){}
  if(SYNC_READY)syncMarkDirty();  // GitHub sync: there is something new to upload
  if(!col)return;const id=AU,d=S;
  pend=()=>col.doc(dn(id)).set({expenses:d.expenses,payments:d.payments,cards:d.cards||null,cats:d.cats||[],ltypes:d.ltypes||[]}).catch(()=>{$("msg").textContent="Could not sync; saved on this device only."});
  clearTimeout(timer);timer=setTimeout(flush,500);
}

// Save the list of users and which one is active.
function saveUsers(){
  try{localStorage.setItem("et-profiles",JSON.stringify({users:USERS,active:AU}))}catch(e){}
  if(col)col.doc("profiles").set({users:USERS,active:AU}).catch(()=>{});
}

// Load one user's data.
async function loadUser(id){
  let d=null;try{d=JSON.parse(localStorage.getItem(lk(id))||"null")}catch(e){}
  S=d&&d.expenses?d:{expenses:[],payments:[],cards:[]};S.payments=S.payments||[];
  render();
  if(!col)return;
  try{const sn=await col.doc(dn(id)).get();
    if(AU!==id)return;
    if(sn.exists){const x=sn.data();if(x.expenses){S={expenses:x.expenses||[],payments:x.payments||[],cards:x.cards||S.cards||null,cats:x.cats||S.cats||[],ltypes:x.ltypes||S.ltypes||[]};render()}}
    else if(S.expenses.length)save();
  }catch(e){}
}

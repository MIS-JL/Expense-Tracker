/**
 * Users: switching, adding and deleting users, and the Users pop-up.
 */

// Draw the users list and the current user button.
function renderUsers(){
  const cu=USERS.find(u=>u.id===AU)||USERS[0];
  $("unm").textContent=cu.name;$("avl").textContent=cu.name.slice(0,1).toUpperCase();
  $("ulist").innerHTML=USERS.map(u=>`<div class="tr"><span class="av">${esc(u.name.slice(0,1).toUpperCase())}</span><div class="gr"><b>${esc(u.name)}</b>${u.id===AU?'<div class="mu">Current user</div>':""}</div>${u.id===AU?"":`<button class="b2" data-su="${esc(u.id)}">Switch</button><button class="x" data-du="${esc(u.id)}" aria-label="Delete user">${DU===u.id?"Delete all data?":ic("x")}</button>`}</div>`).join("");
}

// Switch to another user.
function switchUser(id){flush();AU=id;DU=null;saveUsers();$("ud").classList.add("hide");view("dash");loadUser(id)}

// Delete a user and their data.
function delUser(id){
  flush();USERS=USERS.filter(u=>u.id!==id);DU=null;
  try{localStorage.removeItem(lk(id))}catch(e){}
  if(col)col.doc(dn(id)).set({expenses:[],payments:[],cards:null,deleted:true}).catch(()=>{});
  saveUsers();renderUsers();
  if(SYNC_READY)syncMarkDirty();  // GitHub sync: the list of users changed
}

$("um").onclick=()=>{DU=null;$("umsg").textContent="Each user keeps separate expenses, cards, loans, and payments.";renderUsers();$("ud").classList.remove("hide")};

$("uclose").onclick=()=>$("ud").classList.add("hide");

$("ud").onclick=e=>{if(e.target===$("ud"))$("ud").classList.add("hide")};

$("uadd").onclick=()=>{
  const n=$("uname").value.trim();
  if(!n){$("umsg").textContent="Enter a name.";return}
  if(USERS.some(u=>u.name.toLowerCase()===n.toLowerCase())){$("umsg").textContent="That user already exists.";return}
  flush();const id=uid();USERS.push({id:id,name:n});AU=id;DU=null;S={expenses:[],payments:[],cards:[]};
  $("uname").value="";$("ud").classList.add("hide");saveUsers();save();view("dash");render();
};

$("uname").addEventListener("keydown",e=>{if(e.key==="Enter")$("uadd").click()});

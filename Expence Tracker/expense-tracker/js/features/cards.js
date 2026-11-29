/**
 * Credit cards: balances, shared limits, due dates, history, and the add/edit card form.
 */

// Charges and payments on one card.
function cstat(k){let ch=0,pa=0;S.expenses.forEach(e=>{if(e.card!==k)return;if(isPay(e))pa+=e.amount;else if(e.pay==="Credit card")ch+=e.amount;if(e.loan&&e.loan.kind==="cc")ch+=Math.max(0,e.loan.total-(e.loan.prepaid||0))});S.payments.forEach(p=>{if(p.card===k)pa+=p.amount});return{ch:ch,pa:pa}}

// Text like "Next due: Dec 15 · in 28 days".
function nextDue(d){
  const t=new Date(),y=t.getFullYear(),m=t.getMonth(),dim=(yy,mm)=>new Date(yy,mm+1,0).getDate(),td=new Date(y,m,t.getDate());
  let dt=new Date(y,m,Math.min(d,dim(y,m)));
  if(dt<td)dt=new Date(y,m+1,Math.min(d,dim(y,m+1)));
  const n=Math.round((dt-td)/864e5);
  return "Next due: "+dt.toLocaleDateString("en",{month:"short",day:"numeric"})+" · "+(n===0?"today":n===1?"tomorrow":"in "+n+" days");
}

// Transaction and Payment History for one card.
function cardHist(k){
  const un=k==="Unassigned",mine=x=>un?!x.card:x.card===k,rows=[];
  S.expenses.forEach(e=>{
    if(!mine(e))return;
    if(isPay(e))rows.push({d:e.date,t:e.note||"Payment",s:"Payment",a:-e.amount});
    else if(e.pay==="Credit card"&&e.amount>0)rows.push({d:e.date,t:e.note||label(e),s:label(e),a:e.amount});
    if(e.loan&&e.loan.kind==="cc"&&!un){const q=Math.max(0,e.loan.total-(e.loan.prepaid||0));if(q>0)rows.push({d:e.date,t:e.note||e.loan.type||"Cash loan",s:"Cash loan",a:q})}
  });
  if(!un)S.payments.forEach(p=>{if(p.card===k)rows.push({d:p.date||"",t:"Payment",s:"Payment",a:-p.amount})});
  const c=S.cards.find(x=>x.name===k);
  rows.sort((a,b)=>b.d.localeCompare(a.d));
  if(c&&c.opening>0)rows.push({d:"",t:"Previous balance",s:"Before tracking",a:c.opening});
  const body=rows.length?`<div class="hist"><table><thead><tr><th>Date</th><th>Details</th><th>Amount</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.d||"–")}</td><td>${esc(r.t)}${r.s&&r.s!==r.t?`<div class="m2">${esc(r.s)}</div>`:""}</td><td><b>${r.a<0?"−":""}${fmt(Math.abs(r.a))}</b></td></tr>`).join("")}</tbody></table></div>`:'<div class="m2" style="margin-top:8px">No transactions yet.</div>';
  const open=HC.has(k);
  return `<div class="hw"><div class="sp"><div><b>Transaction and Payment History</b><div class="m2">${rows.length} record${rows.length===1?"":"s"}</div></div><button class="vh" data-ch="${esc(k)}" aria-expanded="${open}">${ic(open?"up":"down")} ${open?"Hide history":"View history"}</button></div>${open?body:""}</div>`;
}

// Shared limits: card whose limit is used.
function crRoot(name){let c=S.cards.find(x=>x.name===name);const seen=new Set();while(c&&c.shareWith&&!seen.has(c.name)){seen.add(c.name);const n=S.cards.find(x=>x.name===c.shareWith);if(!n)break;c=n}return c?c.name:name}

// All cards in the same shared-limit group.
function grp(name){const r=crRoot(name);return S.cards.filter(c=>crRoot(c.name)===r).map(c=>c.name)}

// Amount owed on one card.
function cowed(n){const c=S.cards.find(x=>x.name===n),t=cstat(n);return ((c&&c.opening)||0)+t.ch-t.pa}

// Limit, owed and available credit for a card's group.
function gAvail(name){const r=crRoot(name),rc=S.cards.find(x=>x.name===r)||{},lim=rc.limit>0?rc.limit:0,m=grp(name),mem=m.length?m:[name],owed=mem.reduce((s,n)=>s+cowed(n),0);return{lim:lim,owed:owed,av:lim-owed,shared:mem.length>1,mem:mem}}

// Same as gAvail, using totals already calculated in render().
function gInfo(k,ch,pa){const r=crRoot(k),rc=S.cards.find(x=>x.name===r)||{},lim=rc.limit>0?rc.limit:0,m=grp(k),mem=m.length?m:[k],owed=mem.reduce((s,n)=>s+(ch[n]||0)-(pa[n]||0),0);return{lim:lim,owed:owed,av:lim-owed,shared:mem.length>1,mem:mem}}

// Show/hide fields for the shared-limit checkbox.
function cshSync(){const on=$("cshare").checked;$("cshw").classList.toggle("hide",!on);$("climit").parentElement.classList.toggle("hide",on);$("cavail").parentElement.classList.toggle("hide",on)}

$("cshare").onchange=cshSync;

// Open the Add/Edit credit card form.
function openCard(name){
  EC=name||null;const c=name?S.cards.find(x=>x.name===name):null;
  $("cmt").textContent=c?"Edit credit card":"Add credit card";
  $("cname").value=c?c.name:"";$("climit").value=c&&c.limit?c.limit:"";$("cavail").value=c&&c.limit>0?+gAvail(c.name).av.toFixed(2):"";
  const sh=(c&&c.shareWith)||"";$("cshare").checked=!!sh;$("cshs").innerHTML=opts(S.cards.filter(x=>x.name!==EC&&crRoot(x.name)!==EC).map(x=>x.name),sh,"Select card");cshSync();
  $("ccut").value=c&&c.cut?c.cut:"";$("cdue").value=c&&c.due?c.due:"";
  $("ccol").value=c?c.color:PAL[S.cards.length%PAL.length];$("ctxc").value=c?c.tc:"#ffffff";$("ctext").value=c?c.text||"":"";
  const used=c&&(S.expenses.some(e=>e.card===name)||S.payments.some(p=>p.card===name));
  $("cdel").classList.toggle("hide",!c||!!used);$("cmsg").textContent="";$("cm").classList.remove("hide");
}

$("addcc").onclick=()=>openCard();

$("cclose").onclick=()=>$("cm").classList.add("hide");

$("cm").onclick=e=>{if(e.target===$("cm"))$("cm").classList.add("hide")};

$("csave").onclick=()=>{
  const n=$("cname").value.trim(),lim=parseFloat($("climit").value)||0;
  if(!n){$("cmsg").textContent="Enter a card name.";return}
  if(n.toLowerCase()==="unassigned"||S.cards.some(x=>x.name.toLowerCase()===n.toLowerCase()&&x.name!==EC)){$("cmsg").textContent="That card name is already used.";return}
  const av=$("cavail").value===""?null:parseFloat($("cavail").value),L=Math.max(0,lim);
  if(!$("cshare").checked&&av!==null&&(!(av>=0)||(L>0&&av>L))){$("cmsg").textContent="Available credit must be between 0 and the credit limit.";return}
  const share=$("cshare").checked,shw=$("cshs").value;
  if(share&&!shw){$("cmsg").textContent="Choose the card to share the limit with.";return}
  const old=EC?S.cards.find(x=>x.name===EC):null,mem=EC?grp(EC):[];
  let op=old?old.opening||0:0;
  if(!share&&L>0&&av!==null){const net=mem.reduce((a,m)=>{const t=cstat(m);return a+t.ch-t.pa},0),oo=mem.reduce((a,m)=>m===EC?a:a+(((S.cards.find(x=>x.name===m)||{}).opening)||0),0);op=+(L-av-net-oo).toFixed(2)}
  const cut=parseInt($("ccut").value)||0,due=parseInt($("cdue").value)||0;
  if(cut<0||cut>31||due<0||due>31){$("cmsg").textContent="Cut-off and due day must be between 1 and 31.";return}
  const o={name:n,limit:share?0:L,shareWith:share?shw:"",opening:op,cut:cut,due:due,color:$("ccol").value,tc:$("ctxc").value,text:$("ctext").value.trim()};
  if(EC){const c=S.cards.find(x=>x.name===EC);
    if(n!==EC){S.expenses.forEach(e=>{if(e.card===EC)e.card=n});S.payments.forEach(p=>{if(p.card===EC)p.card=n});S.cards.forEach(x=>{if(x.shareWith===EC)x.shareWith=n})}
    Object.assign(c,o)}else S.cards.push(o);
  $("cm").classList.add("hide");save();render();
};

$("cdel").onclick=()=>{S.cards=S.cards.filter(x=>x.name!==EC);S.cards.forEach(x=>{if(x.shareWith===EC)x.shareWith=""});$("cm").classList.add("hide");save();render()};

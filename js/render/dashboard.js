/**
 * render(): redraws the whole page (dashboard numbers and charts, lists, credit cards, loans)
 * from the current data. Called after every change.
 */

// Redraw the whole page from the current data.
function render(){
  syncCards();renderUsers();
  const m=$("mo").value;
  const ex=S.expenses.filter(e=>!m||e.date.slice(0,7)===m).sort((a,b)=>b.date.localeCompare(a.date));
  const sp=ex.filter(e=>!isPay(e)&&e.amount>0),pd=ex.filter(isPay),tot=sum(sp);
  let dl="All months";
  if(m){let y=+m.slice(0,4),mo=+m.slice(5,7)-1;if(mo===0){y--;mo=12}
    const pm=y+"-"+String(mo).padStart(2,"0"),pt=sum(S.expenses.filter(e=>!isPay(e)&&e.date.slice(0,7)===pm));
    dl=pt>0?(c=>`<span class="${c>0?"dg":"ok"}">${c>0?"▲":"▼"} ${Math.abs(c).toFixed(1)}%</span> vs last month`)((tot-pt)/pt*100):"No data last month"}
  const ch={},pa={};CARDS.forEach(k=>{ch[k]=0;pa[k]=0});ch.Unassigned=0;pa.Unassigned=0;
  S.expenses.forEach(e=>{if(isPay(e))pa[e.card]=(pa[e.card]||0)+e.amount;else if(e.pay==="Credit card"){const k=e.card||"Unassigned";ch[k]=(ch[k]||0)+e.amount}});
  S.payments.forEach(p=>{pa[p.card]=(pa[p.card]||0)+p.amount});
  S.cards.forEach(c=>{if(c.opening)ch[c.name]=(ch[c.name]||0)+c.opening});
  S.expenses.forEach(e=>{if(e.loan&&e.loan.kind==="cc"&&e.card)ch[e.card]=(ch[e.card]||0)+Math.max(0,e.loan.total-(e.loan.prepaid||0))});
  const keys=CARDS.concat(ch.Unassigned>0?["Unassigned"]:[]),owed=keys.reduce((s,k)=>s+ch[k]-pa[k],0);
  const lbal=S.expenses.filter(e=>e.loan).reduce((s,e)=>s+lrem(e),0);
  const per=m?"this month":"all time";
  $("stats").innerHTML=stat(ic("wallet"),"","Total spent",fmt(tot),dl)+stat(ic("card"),"","Credit card owed",`<span class="dg">${fmt(owed)}</span>`,"Across all cards")+stat(ic("checkc"),"","Paid to cards",fmt(sum(pd)),per)+stat(ic("receipt"),"","Transactions",ex.length,per)+(lbal>0?stat(ic("bank"),"","Loan balance",fmt(lbal),"Left to pay"):"");
  const T={},U={Electricity:0,Internet:0,Water:0};allCats().forEach(k=>{T[k]=0;if(!COL[k])COL[k]=PALC[Object.keys(COL).length%PALC.length];if(!ICN[k])ICN[k]="tag"});
  const known=Object.keys(T).concat(["Loan"]);
  sp.forEach(e=>{
    const raw=String(e.cat==null?"Etc":e.cat).trim(),ck=known.find(x=>x.toLowerCase()===raw.toLowerCase())||raw||"Etc",amt=+e.amount||0;
    if(T[ck]==null){T[ck]=0;if(!COL[ck])COL[ck]=PALC[Object.keys(COL).length%PALC.length];if(!ICN[ck])ICN[ck]="tag"}
    T[ck]+=amt;
    if(ck==="Utilities"){const u=U[e.util]!=null?e.util:"Other";U[u]=(U[u]||0)+amt}
  });
  let acc=0,rings='<circle class="ring" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6"/>';
  Object.keys(T).forEach(k=>{const p=tot?T[k]/tot*100:0;rings+=`<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${COL[k]}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${25-acc}"/>`;acc+=p});
  $("ov").innerHTML=`<div class="dn"><svg viewBox="0 0 42 42">${rings}</svg><div class="c"><div class="mu">Total</div><b>${fmt(tot)}</b></div></div><div class="lgd">${Object.keys(T).map(k=>`<div class="sp" style="padding:5px 0"><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${COL[k]};margin-right:8px"></i>${k}</span><span><b>${fmt(T[k])}</b> <span class="mu">${tot?(T[k]/tot*100).toFixed(1):"0.0"}%</span></span></div>`).join("")}</div>`;
  $("cats").innerHTML=Object.keys(T).sort((a,b)=>T[b]-T[a]).map(k=>`<div style="padding:8px 0"><div class="sp"><span class="ttl"><span style="color:${COL[k]};display:inline-flex">${ic(ICN[k])}</span>${k}</span><b>${fmt(T[k])}</b></div><div class="bar"><i style="width:${tot?T[k]/tot*100:0}%;background:${COL[k]}"></i></div>${k==="Utilities"?`<div class="mu">${Object.keys(U).filter(u=>u!=="Other"||U[u]>0).map(u=>u+" "+fmt(U[u])).join(" · ")}</div>`:""}</div>`).join("");
  $("bal").innerHTML=keys.map(k=>{const o=ch[k]-pa[k],gi=gInfo(k,ch,pa),lm=gi.lim;return `<div class="tr"><div class="gr"><b>${esc(k)}</b>${lm?`<div class="mu">Available ${fmt(gi.av)} of ${fmt(lm)}${gi.shared?" (shared)":""}</div>`:""}</div><b class="${o>.004?"dg":"ok"}">${fmt(o)}</b></div>`}).join("");
  const pts=[];
  if(m){const dim=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();for(let i=1;i<=dim;i++)pts.push([i,0]);sp.forEach(e=>{pts[+e.date.slice(8,10)-1][1]+=e.amount})}
  else{const mm={};sp.forEach(e=>{const k=e.date.slice(0,7);mm[k]=(mm[k]||0)+e.amount});Object.keys(mm).sort().forEach(k=>pts.push([k,mm[k]]))}
  $("trs").textContent=m?"Daily spending":"Monthly spending";
  if(pts.length<2||!tot)$("trend").innerHTML='<div class="mu" style="padding:40px 0;text-align:center">Not enough data yet.</div>';
  else{const mx=Math.max(...pts.map(p=>p[1])),W=300,H=120,X=i=>i/(pts.length-1)*W,Y=v=>H-6-v/mx*(H-16);
    const ln=pts.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(p[1]).toFixed(1)).join(" ");
    $("trend").innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:150px"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--ac)" stop-opacity="0"/></linearGradient></defs><path d="${ln} L${W} ${H} L0 ${H}Z" fill="url(#g)"/><path d="${ln}" fill="none" style="stroke:var(--ac)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="sp mu"><span>${pts[0][0]}</span><span>Peak ${fmt(mx)}</span><span>${pts[pts.length-1][0]}</span></div>`}
  // Calendar filter: when a date is picked, the transaction lists show only that day
  const shown=DSEL?S.expenses.filter(e=>e.date===DSEL):ex;
  $("rec").innerHTML=shown.slice(0,6).map(row).join("")||'<div class="mu" style="padding:12px 0">'+(DSEL?"No transactions found for this date.":"No transactions yet. Use + Add expense.")+'</div>';
  $("list").innerHTML=shown.map(e=>`<tr><td>${esc(e.date)}</td><td>${esc(label(e))}</td><td>${esc(e.note)}${e.loan?`<div class="mu">${esc(ldesc(e))}</div>`:""}${e.loanOf?`<div class="mu">Payment for loan: ${esc(loanName(e.loanOf))}</div>`:""}</td><td><b>${fmt(e.loan&&e.loan.kind?e.loan.total:e.amount)}</b></td><td><select data-id="${e.id}" data-f="pay">${opts(isPay(e)?["Cash","Online payment"]:PAYS,e.pay)}</select></td><td>${e.pay==="Credit card"||isPay(e)?`<select data-id="${e.id}" data-f="card">${opts(CARDS,e.card,"Select card")}</select>`:"–"}</td><td><button class="x" data-del="${e.id}" aria-label="Delete">${ic("x")}</button></td></tr>`).join("");
  $("empty").textContent=shown.length?"":(DSEL?"No transactions found for this date.":"Nothing here yet.");
  const LS=S.expenses.filter(e=>e.loan);
  $("lns").innerHTML=LS.length?LS.map(e=>{const l=e.loan,ms=lmonths(l),pd=lpaid(e),rem=lrem(e),pc=Math.min(100,(l.total-rem)/l.total*100),nx=ms.find(x=>!pd.includes(x));
    return `<div class="card"><div class="sp"><b class="ttl">${ic("bank")} ${esc(e.note||label(e))}</b><b class="big ${rem>.004?"dg":"ok"}">${fmt(rem)}</b></div><div class="mu">${l.type?esc(l.type)+" · ":""}Remaining balance · Total ${fmt(l.total)} · ${fmt(l.monthly)}/month${l.rate>0?" · "+l.rate+"% interest":""}</div><div class="bar"><i style="width:${pc}%;background:var(--ok)"></i></div><div class="mu">Paid ${fmt(l.total-rem)} · ${pd.length} of ${ms.length} months paid · ${Math.round(pc)}% paid off · ${mn(l.start)} to ${mn(l.end)}</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:10px">${ms.map(x=>`<span class="chip" style="background:${pd.includes(x)?"#16a34a33":"var(--ln)"};color:${pd.includes(x)?"var(--ok)":"var(--mu)"}">${pd.includes(x)?ic("tick"):""}${mn(x)}</span>`).join("")}</div>${payHist(e)}${nx&&rem>.004?`<button style="margin-top:12px;width:100%" data-lpay="${e.id}">Pay ${mn(nx)} · ${fmt(Math.min(l.monthly,rem))}</button>`:`<div class="mu" style="margin-top:10px">${rem>.004?"Payment schedule ended with a balance left.":"Loan fully paid"}</div>`}</div>`}).join(""):'<div class="card mu">No loans yet. Press Add loan above.</div>';
  $("ccs").innerHTML=keys.map(k=>{const c=S.cards.find(x=>x.name===k)||{limit:0,color:"#64748b",tc:"#ffffff",text:""},o=ch[k]-pa[k],g=gInfo(k,ch,pa),lim=g.lim,av=g.av,us=lim?Math.min(100,Math.max(0,g.owed/lim*100)):0;
    return `<div class="cc" style="--cbg:${esc(c.color)};--tc:${esc(c.tc)}"><div class="sp"><b class="ttl">${ic("card")} ${esc(k)}</b>${k==="Unassigned"?"":`<button data-ce="${esc(k)}">${ic("pencil")} Edit</button>`}</div>${c.text?`<div class="ctx" style="opacity:.9;margin-top:2px">${esc(c.text)}</div>`:""}<div class="m2" style="margin-top:10px">Available credit</div><div class="big">${lim?(av<0?"−"+fmt(-av):fmt(av)):"No limit set"}</div><div class="cl2"><div><div class="m2">${g.shared?"Shared credit limit":"Credit limit"}</div><b>${lim?fmt(lim):"—"}</b></div><div><div class="m2">Amount owed</div><b>${fmt(o)}</b></div></div>${g.shared?`<div class="m2" style="margin-top:6px">Shares one limit with ${esc(g.mem.filter(n=>n!==k).join(", "))} · Group owed ${fmt(g.owed)}</div>`:""}${lim?`<div class="bar2"><i style="width:${us}%"></i></div><div class="m2">${Math.round(us)}% of ${g.shared?"shared ":""}limit used</div>`:""}${c.cut||c.due?`<div class="m2" style="margin-top:6px">${[c.cut?"Statement cut-off: "+ord(c.cut):"",c.due?"Due: "+ord(c.due):""].filter(Boolean).join(" · ")}</div>`:""}${c.due?`<div class="m2">${nextDue(c.due)}</div>`:""}<div class="m2" style="margin-top:6px">Charged ${fmt(ch[k])}${c.opening>0?" (incl. "+fmt(c.opening)+" previous balance)":""} · Paid ${fmt(pa[k])}</div>${cardHist(k)}</div>`}).join("");
  calSync();  // keep the calendar button, banners and open calendar in step with the data
}

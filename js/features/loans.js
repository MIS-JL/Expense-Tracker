/**
 * Loans: schedule, remaining balance, payments, payment history, the Add loan form and loan types.
 */

// Loan details text.
const ldesc=e=>e.loan?(e.loan.type||"Loan")+": "+fmt(e.loan.monthly)+"/month · total "+fmt(e.loan.total)+" · "+mn(e.loan.start)+" to "+mn(e.loan.end)+(e.loan.rate>0?" · "+e.loan.rate+"% interest":""):"";

// List of months from a loan's start to its end.
const lmonths=l=>{const r=[];let y=+l.start.slice(0,4),m=+l.start.slice(5,7);const ey=+l.end.slice(0,4),em=+l.end.slice(5,7);while(y<ey||(y===ey&&m<=em)){r.push(y+"-"+String(m).padStart(2,"0"));if(++m>12){m=1;y++}}return r};

// Months of a loan that are marked paid.
const lpaid=e=>{const l=e.loan;if(!l.paid){const k=e.date.slice(0,7);l.paid=lmonths(l).includes(k)?[k]:[]}return l.paid};

// Loan payment history (only this loan's payments).
function payHist(e){
  const l=e.loan,P=S.expenses.filter(x=>x.loanOf&&x.loanOf===e.id).sort((a,b)=>b.date.localeCompare(a.date)),pre=+l.prepaid||0;
  if(!P.length&&!(pre>0))return '<div class="mu" style="margin-top:12px">No payments yet. Payments you add with the Loan category appear here automatically.</div>';
  const paid=P.reduce((s,x)=>s+(+x.amount||0),0),open=HO.has(e.id);
  const how=x=>x.pay==="Credit card"?(x.card||"Credit card"):x.pay+(x.card?" · "+x.card:"");
  const rows=P.map(x=>`<tr><td>${esc(x.date)}</td><td><b>${fmt(x.amount)}</b></td><td>${x.loanMonth?esc(mn(x.loanMonth)):"–"}</td><td>${esc(how(x))}</td></tr>`).join("");
  return `<div style="margin-top:12px"><div class="sp"><div><b>Payment history</b><div class="mu">${P.length} payment${P.length===1?"":"s"} · ${fmt(paid)} paid</div></div><button class="b2" data-lh="${e.id}" aria-expanded="${open}">${ic(open?"up":"down")} ${open?"Hide history":"View history"}</button></div>${open?`<div class="scroll" style="max-height:190px;overflow:auto;margin-top:8px"><table style="min-width:0"><thead><tr><th>Date paid</th><th>Amount</th><th>Schedule month</th><th>Paid with</th></tr></thead><tbody>${rows}${pre>0?`<tr><td>Before tracking</td><td><b>${fmt(pre)}</b></td><td>–</td><td>–</td></tr>`:""}</tbody></table></div>`:""}</div>`;
}

// Name of a loan from its id.
const loanName=id=>{const l=S.expenses.find(x=>x.id===id&&x.loan);return l?(l.note||l.loan.type||"Loan"):"(deleted loan)"};

// Remaining balance of a loan.
function lrem(e){
  const l=e.loan;
  if(l.prepaid===undefined){const pd=lpaid(e),np=S.expenses.filter(x=>x.loanOf===e.id&&x.loanMonth).length;l.prepaid=Math.max(0,l.monthly*(pd.length-np))}
  const paid=S.expenses.reduce((s,x)=>x.loanOf&&x.loanOf===e.id?s+x.amount:s,0);
  return Math.max(0,l.total-l.prepaid-paid);
}

// Record a payment on a loan (used by the Pay [month] button).
function loanPay(id,amt,mark){
  const e=S.expenses.find(x=>x.id===id);if(!e||!e.loan)return;
  const rem=lrem(e),pd=lpaid(e);amt=Math.min(amt,rem);
  if(!(amt>.004))return;
  const cc=e.loan.kind==="cc",mo=mark?lmonths(e.loan).find(x=>!pd.includes(x)):null;
  const p={id:uid(),date:today(),cat:cc?"Credit Card":"Loan",util:"",amount:+amt.toFixed(2),pay:cc?"Online payment":e.pay,card:e.card||"",note:(e.note||e.loan.type||"Loan")+" payment",loanOf:e.id};
  if(mo){p.loanMonth=mo;pd.push(mo)}
  S.expenses.push(p);save();render();
}

// Show/hide fields in the Add loan form.
function lsync(){
  const cc=$("lty").value==="Credit Card Cash Loan",cr=!cc&&$("lpm").value==="Credit card";
  $("lpw").classList.toggle("hide",cc);$("lcw").classList.toggle("hide",!(cc||cr));
  $("lcl").textContent=cc?"Credit card used for the cash loan":"Credit card used for payments";
  lchint();
}

// Available credit hint in the Add loan form.
function lchint(){
  const el=$("ldh"),cc=$("lty").value==="Credit Card Cash Loan",nm=$("lcd").value;
  if(!cc||!nm){el.textContent="";return}
  const c=S.cards.find(x=>x.name===nm);if(!c){el.textContent="";return}
  const g=gAvail(c.name);
  if(!(g.lim>0)){el.textContent="No credit limit set for this card.";return}
  const a=Math.max(0,(parseFloat($("lt").value)||0)-(parseFloat($("lpd").value)||0)),nx=g.av-a;
  el.innerHTML="Available credit"+(g.shared?" (shared)":"")+": "+fmt(g.av)+(a>0?" → after this loan: <b class=\""+(nx<0?"dg":"ok")+"\">"+fmt(nx)+"</b>":"");
}

// Open the Add loan form.
function openLoan(){
  ["lname","lt","lm","ls","le","lpd","lrt"].forEach(i=>{$(i).value=""});$("ldate").value=today();$("lpm").value="Cash";
  $("ldmsg").textContent="";$("lnr").classList.add("hide");lsync();$("ldm").classList.remove("hide");
}

$("addln").onclick=openLoan;

$("ldx").onclick=()=>$("ldm").classList.add("hide");

$("ldm").onclick=e=>{if(e.target===$("ldm"))$("ldm").classList.add("hide")};

$("lds").onclick=()=>{
  const lt=parseFloat($("lt").value),lm=parseFloat($("lm").value),ls=$("ls").value,le=$("le").value,pre=parseFloat($("lpd").value)||0,lty=$("lty").value,cc=lty==="Credit Card Cash Loan",pm=cc?"Credit card":$("lpm").value,useCard=cc||pm==="Credit card";
  const msg=t=>{$("ldmsg").textContent=t};
  const rate=parseFloat($("lrt").value)||0;if(rate<0||rate>1000){msg("Enter an interest rate of 0 or more.");return}
  if(!(lt>0)||!(lm>0)||!ls||!le){msg("Fill in the total loan amount, monthly payment, and the start and end months.");return}
  if(le<ls){msg("End month must be the same as or after the start month.");return}
  if(pre<0||pre>lt){msg("Loan payment must be between 0 and the total loan amount.");return}
  if(useCard&&!$("lcd").value){msg("Add a credit card first in the Credit Cards tab.");return}
  const loan={total:lt,monthly:lm,start:ls,end:le,type:lty,kind:cc?"cc":"other",prepaid:pre,rate:rate},ms=lmonths(loan);
  loan.paid=ms.slice(0,Math.min(ms.length,Math.floor(pre/lm+1e-9)));
  S.expenses.push({id:uid(),date:$("ldate").value||today(),cat:cc?"Etc":"Loan",util:"",amount:0,pay:pm,card:useCard?$("lcd").value:"",note:$("lname").value.trim(),loan:loan});
  $("ldm").classList.add("hide");save();render();
};

$("lty").onchange=lsync;$("lpm").onchange=lsync;$("lcd").onchange=lchint;$("lt").oninput=lchint;$("lpd").oninput=lchint;

$("lnb").onclick=()=>{$("lnr").classList.toggle("hide");$("lnn").focus()};

$("lna").onclick=()=>{
  const n=$("lnn").value.trim();
  if(!n){$("ldmsg").textContent="Enter a loan type name.";return}
  if(allLTypes().some(x=>x.toLowerCase()===n.toLowerCase())){$("ldmsg").textContent="That loan type already exists.";return}
  S.ltypes=(S.ltypes||[]).concat([n]);$("lnn").value="";$("lnr").classList.add("hide");save();render();$("lty").value=n;lsync();$("ldmsg").textContent="Loan type added.";
};

// Fill the "Select loan" dropdown.
function fillLoans(){
  const sel=$("lsel"),cur=sel.value,L=S.expenses.filter(e=>e.loan);
  sel.innerHTML=L.length?'<option value="">Select loan</option>'+L.map(e=>{const rem=lrem(e),nm=e.note||e.loan.type||"Loan";return '<option value="'+esc(e.id)+'"'+(rem>.004?"":" disabled")+'>'+esc(nm+(e.note&&e.loan.type?" ("+e.loan.type+")":"")+" · "+(rem>.004?"Remaining "+fmt(rem):"Fully paid"))+'</option>'}).join(""):'<option value="">No loans yet</option>';
  if(cur&&L.some(e=>e.id===cur))sel.value=cur;
}

// Hint under the "Select loan" dropdown.
function lhint(){
  const el=$("lhint");
  if($("c").value!=="Loan"){el.textContent="";return}
  const e=S.expenses.find(x=>x.id===$("lsel").value);
  if(!e||!e.loan){el.textContent=S.expenses.some(x=>x.loan)?"Select the loan you are paying.":"No loans yet. Add one in the Loans tab.";return}
  const rem=lrem(e),a=parseFloat($("a").value)||0;
  el.innerHTML="Paying <b>"+esc(e.note||e.loan.type||"Loan")+"</b> · Remaining balance: "+fmt(rem)+" · Monthly: "+fmt(e.loan.monthly)+(a>0?" → after this payment: <b class=\""+(a>rem+.004?"dg":"ok")+"\">"+fmt(Math.max(0,rem-a))+"</b>":"");
}

// Save a loan payment from the Add expense form.
function payLoanForm(){
  const le=S.expenses.find(x=>x.id===$("lsel").value),a=parseFloat($("a").value);
  if(!le||!le.loan){$("msg").textContent=S.expenses.some(x=>x.loan)?"Select the loan you are paying.":"No loans yet. Add one in the Loans tab.";return}
  if(!(a>0)){$("msg").textContent="Enter an amount greater than 0.";return}
  const rem=lrem(le);
  if(a>rem+.004){$("msg").textContent="That is more than the remaining balance ("+fmt(rem)+").";return}
  const cc=le.loan.kind==="cc",pm=cc?($("p").value==="Credit card"?"Online payment":$("p").value):$("p").value;
  const card=cc?(le.card||""):(pm==="Credit card"?$("k").value:"");
  if(pm==="Credit card"&&!card){$("msg").textContent="Add a credit card first in the Credit Cards tab.";return}
  const pd=lpaid(le),mo=a>=le.loan.monthly-.005?lmonths(le.loan).find(x=>!pd.includes(x)):null;
  const p={id:uid(),date:$("d").value||today(),cat:cc?"Credit Card":"Loan",util:"",amount:+a.toFixed(2),pay:pm,card:card,note:$("n").value.trim()||((le.note||le.loan.type||"Loan")+" payment"),loanOf:le.id};
  if(mo){p.loanMonth=mo;pd.push(mo)}
  S.expenses.push(p);showMonth(p.date);
  $("lsel").value="";$("a").value="";$("n").value="";$("md").classList.add("hide");save();render();
}

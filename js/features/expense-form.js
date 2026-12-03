/**
 * Add expense form: show/hide fields, credit limit hint, saving a new expense or loan payment.
 */

// Show/hide fields in the Add expense form for the chosen category and payment type.
function sync(){
  const cat=$("c").value,cc=cat==="Credit Card",isL=cat==="Loan",sl=isL?S.expenses.find(x=>x.id===$("lsel").value):null,lcc=!!(sl&&sl.loan&&sl.loan.kind==="cc"),cur=$("p").value;
  $("uw").classList.toggle("hide",cat!=="Utilities");
  $("lsw").classList.toggle("hide",!isL);
  $("p").innerHTML=opts(cc||lcc?["Cash","Online payment"]:PAYS,cur);
  $("kw").classList.toggle("hide",!cc&&$("p").value!=="Credit card");
  $("kl").textContent=cc?"Credit card paid":"Credit card";
  lhint();chint();
}

$("c").onchange=sync;$("lsel").onchange=sync;$("p").onchange=sync;$("mo").onchange=render;$("k").onchange=chint;$("a").oninput=()=>{chint();lhint()};

$("all").onclick=()=>{$("mo").value="";render()};

$("addb").onclick=()=>{$("msg").textContent="";$("lsel").value="";sync();$("md").classList.remove("hide")};

$("cl").onclick=()=>$("md").classList.add("hide");

$("md").onclick=e=>{if(e.target===$("md"))$("md").classList.add("hide")};

$("add").onclick=()=>{
  if($("c").value==="Loan"){payLoanForm();return}
  const a=parseFloat($("a").value),useCard=$("p").value==="Credit card"||$("c").value==="Credit Card";
  if(!(a>0)){$("msg").textContent="Enter an amount greater than 0.";return}
  if(useCard&&!CARDS.length){$("msg").textContent="Add a credit card first in the Credit Cards tab.";return}
  showMonth($("d").value||today());
  S.expenses.push({id:uid(),date:$("d").value||today(),cat:$("c").value,util:$("c").value==="Utilities"?$("u").value:"",amount:a,pay:$("p").value,card:useCard?$("k").value:"",note:$("n").value.trim()});
  $("a").value="";$("n").value="";$("md").classList.add("hide");save();render();
};

// Hint under the card dropdown: available credit now and after this entry.
function chint(){
  const el=$("chint"),cc=$("c").value==="Credit Card",cr=$("p").value==="Credit card"&&!cc;
  if((!cr&&!cc)||!$("k").value){el.textContent="";return}
  const c=S.cards.find(x=>x.name===$("k").value);
  if(!c){el.textContent="";return}
  const g=gAvail(c.name);
  if(!(g.lim>0)){el.textContent="No credit limit set for this card.";return}
  const a=parseFloat($("a").value)||0,nx=cc?g.av+a:g.av-a;
  el.innerHTML="Available credit"+(g.shared?" (shared with "+esc(g.mem.filter(n=>n!==c.name).join(", "))+")":"")+": "+fmt(g.av)+(a>0?" → after this "+(cc?"payment":"expense")+": <b class=\""+(nx<0?"dg":"ok")+"\">"+fmt(nx)+"</b>":"");
}

// Make the dashboard show the month of the entry that was just added.
function showMonth(d){const m=String(d).slice(0,7);if($("mo").value&&$("mo").value!==m)$("mo").value=m}

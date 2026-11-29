/**
 * Click and change handlers for buttons and dropdowns that are created by the page while it runs
 * (transaction table dropdowns, delete buttons, tabs, history toggles, Pay buttons).
 */

document.addEventListener("change",ev=>{
  const t=ev.target,id=t.dataset.id;if(!id)return;
  const e=S.expenses.find(x=>x.id===id);if(!e)return;
  const f=t.dataset.f;e[f]=t.value;
  if(f==="pay"&&t.value!=="Credit card"&&!isPay(e))e.card="";
  save();render();
});

document.addEventListener("click",ev=>{
  const v=ev.target.closest("[data-v]");if(v){view(v.dataset.v);return}
  const t=ev.target.closest("button");if(!t)return;
  if(t.dataset.su){switchUser(t.dataset.su);return}
  if(t.dataset.du){if(DU===t.dataset.du)delUser(t.dataset.du);else{DU=t.dataset.du;renderUsers()}return}
  if(t.dataset.ce){openCard(t.dataset.ce);return}
  if(t.dataset.ch){const k=t.dataset.ch;if(HC.has(k))HC.delete(k);else HC.add(k);render();return}
  if(t.dataset.lh){if(HO.has(t.dataset.lh))HO.delete(t.dataset.lh);else HO.add(t.dataset.lh);render();return}
  if(t.dataset.lpay){const e=S.expenses.find(x=>x.id===t.dataset.lpay);if(e&&e.loan)loanPay(e.id,Math.min(e.loan.monthly,lrem(e)),true);return}
  if(t.dataset.del){const x=S.expenses.find(y=>y.id===t.dataset.del);if(x&&x.loanOf){const p=S.expenses.find(y=>y.id===x.loanOf);if(p&&p.loan)p.loan.paid=lpaid(p).filter(k=>k!==x.loanMonth)}
    S.expenses=S.expenses.filter(y=>y.id!==t.dataset.del);save();render()}
});

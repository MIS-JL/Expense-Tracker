/**
 * HTML builders for repeated pieces: dashboard stat boxes and transaction rows.
 */

// HTML for one dashboard stat box.
const stat=(i,bg,l,v,s)=>`<div class="card st"><div class="ic">${i}</div><div><div class="mu">${l}</div><div class="big">${v}</div><div class="mu">${s}</div></div></div>`;

// HTML for one transaction row.
const row=e=>{const p=isPay(e),c=COL[e.cat]||"#5b4ee8";return `<div class="tr"><div class="ic" style="color:${c}">${ic(ICN[e.cat]||"tag")}</div><div class="gr"><b>${esc(e.note||label(e))}</b><div class="mu">${esc(e.date)} · ${p?esc(e.card||"No card")+" paid":e.pay==="Credit card"?esc(e.card||"No card"):esc(e.pay)}</div>${e.loan?`<div class="mu">${esc(ldesc(e))}</div>`:""}</div><span class="chip" style="background:${c}33;color:var(--tx)">${esc(label(e))}</span>${e.loan&&e.loan.kind?`<b>${fmt(e.loan.total)}</b>`:`<b class="${p?"ok":"dg"}">${p?"":"−"}${fmt(e.amount)}</b>`}</div>`};

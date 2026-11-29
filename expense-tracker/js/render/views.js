/**
 * Tabs: shows Dashboard, Transactions, Credit Cards or Loans.
 */

// Show one tab.
function view(v){V=v;["dash","tx","cc","ln"].forEach(x=>{$("v-"+x).classList.toggle("hide",x!==v)});
  document.querySelectorAll(".nb").forEach(b=>b.classList.toggle("on",b.dataset.v===v));$("ttl").textContent=TT[v]}

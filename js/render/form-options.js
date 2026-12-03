/**
 * Keeps dropdowns up to date (cards, categories, loan types, loans) every time the page redraws.
 */

// Refresh dropdowns that depend on your data.
function syncCards(){
  if(!S.cards)S.cards=DEF.map((n,i)=>({name:n,limit:0,color:PAL[i%PAL.length],tc:"#ffffff",text:""}));
  CARDS.length=0;S.cards.forEach(c=>CARDS.push(c.name));
  $("k").innerHTML=opts(CARDS,$("k").value);
  $("lcd").innerHTML=opts(CARDS,$("lcd").value);
  $("c").innerHTML=opts([...new Set(allCats().concat(["Loan","Credit Card"]))],$("c").value);
  fillLoans();
  $("lty").innerHTML=opts(allLTypes(),$("lty").value);
}

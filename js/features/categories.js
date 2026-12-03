/**
 * Expense categories (built-in + the ones you add) and the "New category" button.
 */

// All category names (built-in + yours).
const allCats=()=>["Food","Transportation","Utilities","Etc"].concat(S.cats||[]);

// All loan types (built-in + yours).
const allLTypes=()=>["Credit Card Cash Loan","Other Loan"].concat(S.ltypes||[]);

$("ncb").onclick=()=>{$("ncr").classList.toggle("hide");$("ncn").focus()};

$("ncs").onclick=()=>{
  const n=$("ncn").value.trim();
  if(!n){$("msg").textContent="Enter a category name.";return}
  if(allCats().concat(["Loan","Credit Card"]).some(x=>x.toLowerCase()===n.toLowerCase())){$("msg").textContent="That category already exists.";return}
  S.cats=(S.cats||[]).concat([n]);$("ncn").value="";$("ncr").classList.add("hide");save();render();$("c").value=n;sync();$("msg").textContent="Category added.";
};

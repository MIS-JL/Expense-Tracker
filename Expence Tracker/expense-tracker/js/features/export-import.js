/**
 * Download CSV (month, year or all data) and Import from a JSON file.
 */

// Save a CSV file.
async function saveFile(name,text){
  try{const d=window.claude&&await window.claude.use("downloads");
    if(d){await d.save({filename:name,data:text});return}}catch(e){if(e&&e.code==="declined")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/csv"}));a.download=name;document.body.appendChild(a);a.click();a.remove();
}

$("xd").onclick=()=>{
  const sc=$("xs").value,m=$("mo").value||today().slice(0,7),y=m.slice(0,4);
  const rows=S.expenses.filter(e=>sc==="all"||(sc==="month"?e.date.slice(0,7)===m:e.date.slice(0,4)===y)).sort((a,b)=>a.date.localeCompare(b.date));
  if(!rows.length){$("xmsg").textContent="No data for that period.";return}
  const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
  const H=["Date","Month","Year","Category","Type","Note","Amount","Paid with","Credit card","Loan total","Loan monthly","Loan start","Loan end"];
  const lines=[H.map(q).join(",")].concat(rows.map(e=>[e.date,new Date(+e.date.slice(0,4),+e.date.slice(5,7)-1,1).toLocaleDateString("en",{month:"long"}),e.date.slice(0,4),e.cat,label(e),e.note,e.amount,e.pay,e.card,e.loan?e.loan.total:"",e.loan?e.loan.monthly:"",e.loan?e.loan.start:"",e.loan?e.loan.end:""].map(q).join(",")));
  const un=((USERS.find(u=>u.id===AU)||USERS[0]).name.replace(/[^\w-]+/g,"-").toLowerCase()||"user")+"-",nm=un+(sc==="all"?"expenses-all.csv":sc==="year"?"expenses-"+y+".csv":"expenses-"+m+".csv");
  $("xmsg").textContent="Preparing "+nm+" ("+rows.length+" rows)...";
  saveFile(nm,"\ufeff"+lines.join("\r\n")).then(()=>{$("xmsg").textContent="Month and year follow the month picker at the top."});
};

$("xi").onclick=()=>$("xf").click();

$("xf").onchange=async()=>{
  const f=$("xf").files[0];if(!f)return;
  try{const d=JSON.parse(await f.text()),rows=Array.isArray(d)?d:d.expenses;
    if(!Array.isArray(rows))throw 0;
    if(!S.cards)S.cards=[];
    const have=new Set(S.expenses.map(e=>e.id));let n=0;
    rows.forEach(r=>{
      if(!r||!r.date||!(r.amount>0)||(r.id&&have.has(r.id)))return;
      const e={id:r.id||uid(),date:String(r.date),cat:r.cat||"Etc",util:r.util||"",amount:+r.amount,pay:r.pay||"Cash",card:"",note:r.note||""};
      if(r.card){const ex=S.cards.find(c=>c.name.toLowerCase()===String(r.card).toLowerCase());
        if(ex)e.card=ex.name;else{S.cards.push({name:r.card,limit:0,color:PAL[S.cards.length%PAL.length],tc:"#ffffff",text:""});e.card=r.card}}
      S.expenses.push(e);have.add(e.id);n++});
    save();render();
    $("xmsg").textContent="Imported "+n+" expenses."+(n<rows.length?" Skipped "+(rows.length-n)+" already added.":"");
  }catch(err){$("xmsg").textContent="Could not read that file. Use the import file from Claude."}
  $("xf").value="";
};

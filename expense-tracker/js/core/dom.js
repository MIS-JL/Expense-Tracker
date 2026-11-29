/**
 * Small DOM helpers: $() finds an element, esc() makes text safe for HTML, opts() builds <option> lists.
 */

// Find an element by id.
const $=i=>document.getElementById(i);

// Make text safe to put inside HTML.
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// Build <option> tags from a list.
const opts=(l,s,ph)=>(ph?'<option value="">'+ph+'</option>':"")+l.map(x=>'<option'+(x===s?" selected":"")+'>'+esc(x)+'</option>').join("");

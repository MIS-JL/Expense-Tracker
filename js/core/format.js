/**
 * Formatting helpers: money (₱), dates, month names, ids and ordinal numbers (1st, 2nd...).
 */

// Money format: ₱1,234.50
const fmt=n=>"₱"+Number(n).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});

// Today as YYYY-MM-DD.
const today=()=>{const t=new Date();return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};

// Make a unique id.
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

// "2026-11" -> "Nov 2026".
const mn=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,1).toLocaleDateString("en",{month:"short",year:"numeric"});

// 25 -> "25th".
const ord=n=>{const x=["th","st","nd","rd"],v=n%100;return n+(x[(v-20)%10]||x[v]||x[0])};

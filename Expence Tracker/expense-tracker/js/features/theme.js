/**
 * Dark / Light theme: applies the theme, remembers the choice, and handles the theme button.
 */

// The <html> element (holds the theme).
const root=document.documentElement;

// Switch Dark/Light and remember it.
function theme(t,keep){root.setAttribute("data-theme",t);$("th").innerHTML=t==="dark"?ic("sun")+" Light":ic("moon")+" Dark";if(keep)try{localStorage.setItem("et-theme",t)}catch(e){};if(SETTINGS_READY)applySettings()}

let st=null;try{st=localStorage.getItem("et-theme")}catch(e){}

theme(st==="light"?"light":"dark");

$("th").onclick=()=>theme(root.getAttribute("data-theme")==="dark"?"light":"dark",true);

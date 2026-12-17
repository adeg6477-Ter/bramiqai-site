/* Navigation enhancement only. All existing reports, real-data links and charts remain untouched. */
(function(){"use strict";
function init(){var header=document.querySelector(".nav"),nav=header&&header.querySelector("nav");if(!header||!nav)return;
var btn=header.querySelector(".frontier-menu-toggle");if(!btn)return;
function set(open){header.classList.toggle("frontier-menu-open",open);btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Close menu":"Menu"}
btn.addEventListener("click",function(){set(!header.classList.contains("frontier-menu-open"))});
nav.addEventListener("click",function(e){if(e.target.closest("a"))set(false)});
document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
window.addEventListener("resize",function(){if(window.innerWidth>860)set(false)});
set(false);
}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

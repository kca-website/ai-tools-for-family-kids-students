// Open nested disclosures for links from AI Paths and Creation Missions.
(function(){
 'use strict';
 function revealHash(){
   let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   if(!/^(?:domain-[ECMS]|[ECMS][1-7])$/.test(id))return;
   const target=document.getElementById(id);if(!target)return;
   for(let el=target;el;el=el.parentElement){if(el.tagName==='DETAILS')el.open=true;}
   requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 window.addEventListener('hashchange',revealHash);revealHash();
})();

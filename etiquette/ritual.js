(() => {
'use strict';
let admitted=false;
try{admitted=sessionStorage.getItem('pc-etiquette-admitted')==='yes';}catch{admitted=location.hash==='#admitted'}
if(!admitted){document.documentElement.style.visibility='hidden';location.replace('../puzzle/');}
})();

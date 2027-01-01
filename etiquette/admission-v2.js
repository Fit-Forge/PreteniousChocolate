(() => {
'use strict';
let admitted=false;
try{admitted=sessionStorage.getItem('pc-picture-admitted-v1')==='yes';}catch{admitted=location.hash==='#picture-admitted'}
if(!admitted){document.documentElement.style.visibility='hidden';location.replace('../puzzle/?v=2');}
})();

(() => {
  'use strict';
  const form=document.getElementById('password-form');
  if(!form)return;
  const input=document.getElementById('password');
  const message=document.getElementById('door-message');
  const answer=[86,69,76,86,69,84].map(n=>String.fromCharCode(n)).join('');
  let attempts=0;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(input.value.trim().toUpperCase()===answer){
      input.removeAttribute('aria-invalid');
      message.textContent='Impeccable. The house is expecting you.';
      try{sessionStorage.setItem('pc-etiquette-admitted','yes');location.assign('../ritual/')}
      catch{location.assign('../ritual/#admitted')}
      return;
    }
    attempts++;
    input.setAttribute('aria-invalid','true');
    message.textContent=attempts===1?'A charming attempt. The door remains closed.':'Regrettably, that is not the password. The doorman is still waiting.';
    input.select();
  });
})();

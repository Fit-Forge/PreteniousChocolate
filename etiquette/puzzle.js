(() => {
  'use strict';
  const board=document.getElementById('picture-board');
  if(!board)return;
  const movesText=document.getElementById('move-count');
  const status=document.getElementById('puzzle-status');
  const enter=document.getElementById('enter-house');
  const reset=document.getElementById('reshuffle');
  const tiles=[
    'Marble upper left','Marble and diagonal tray edge','Purple bonbon',
    'Marble and left tray','Central orange bonbon','Amber bonbon and crimson rim',
    'Black-and-gold bonbon','Diagonal crimson rim','Lower-right marble'
  ];
  const key='pc-picture-admitted-v1';
  let pieces=[],selected=null,moves=0,solved=false;
  const buttons=tiles.map((_,position)=>{
    const b=document.createElement('button');
    b.type='button';b.className='picture-tile';b.dataset.position=String(position);
    b.addEventListener('click',()=>choose(position));
    b.addEventListener('keydown',event=>{
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[event.key];
      if(offset===undefined)return;
      const next=position+offset;
      if(next<0||next>8||(event.key==='ArrowLeft'&&position%3===0)||(event.key==='ArrowRight'&&position%3===2))return;
      event.preventDefault();buttons[next].focus();
    });
    board.append(b);return b;
  });
  function shuffle(){
    const old=pieces.join(',');
    do{
      pieces=tiles.map((_,i)=>i);
      for(let i=pieces.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [pieces[i],pieces[j]]=[pieces[j],pieces[i]];
      }
    }while(pieces.filter((p,i)=>p!==i).length<6||pieces.join(',')===old);
    selected=null;moves=0;solved=false;
    try{sessionStorage.removeItem(key)}catch{}
    board.classList.remove('solved');enter.hidden=true;reset.disabled=false;
    status.textContent='';render();
  }
  function render(){
    pieces.forEach((piece,position)=>{
      const b=buttons[position];b.dataset.piece=String(piece);
      b.style.backgroundPosition=`${(piece%3)*50}% ${Math.floor(piece/3)*50}%`;
      b.setAttribute('aria-label',`Position ${position+1}: ${tiles[piece]}`);
      b.setAttribute('aria-pressed',String(selected===position));
      b.classList.toggle('selected',selected===position);
      b.disabled=solved;
    });
    movesText.textContent=moves===1?'1 exchange':`${moves} exchanges`;
  }
  function choose(position){
    if(solved)return;
    if(selected===position){selected=null;status.textContent='Selection withdrawn.';render();return;}
    if(selected===null){selected=position;status.textContent='Choose a second piece.';render();return;}
    [pieces[selected],pieces[position]]=[pieces[position],pieces[selected]];
    selected=null;moves++;
    solved=pieces.every((piece,i)=>piece===i);
    if(solved){
      board.classList.add('solved');reset.disabled=true;
      status.textContent='Impeccable. The house is expecting you.';
      try{sessionStorage.setItem(key,'yes');enter.href='../ritual/'}
      catch{enter.href='../ritual/#picture-admitted'}
      enter.hidden=false;render();enter.focus();
    }else{
      const correct=pieces.reduce((sum,p,i)=>sum+(p===i?1:0),0);
      status.textContent=`${correct} of 9 fragments in place.`;render();
    }
  }
  reset.addEventListener('click',shuffle);
  shuffle();
})();

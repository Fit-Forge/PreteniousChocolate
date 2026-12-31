(()=> {
  const gallery=document.querySelector('#former-gallery');
  const viewer=document.querySelector('#former-viewer');
  if(!gallery||!viewer||typeof viewer.showModal!=='function') return;
  const items=[...gallery.querySelectorAll('a[data-gallery]')];
  const img=viewer.querySelector('img'), caption=viewer.querySelector('figcaption'), count=viewer.querySelector('.gallery-count');
  let current=0, opener;
  function display(index){
    current=(index+items.length)%items.length;
    const item=items[current];
    img.src=item.href;img.alt=item.querySelector('img').alt;
    caption.textContent=item.closest('figure').querySelector('.plate-name').textContent;
    count.textContent=(current+1)+' / '+items.length;
  }
  items.forEach((item,index)=>item.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault();opener=item;display(index);viewer.showModal();
    viewer.querySelector('[data-close]').focus();
  }));
  viewer.querySelector('[data-close]').addEventListener('click',()=>viewer.close());
  viewer.querySelector('[data-prev]').addEventListener('click',()=>display(current-1));
  viewer.querySelector('[data-next]').addEventListener('click',()=>display(current+1));
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();display(current-1)}
    if(e.key==='ArrowRight'){e.preventDefault();display(current+1)}
  });
  viewer.addEventListener('click',e=>{if(e.target===viewer){const b=viewer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close()}});
  viewer.addEventListener('close',()=>{img.removeAttribute('src');opener?.focus()});
})();

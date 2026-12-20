(() => {
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('.mode');
  const scenes = [...document.querySelectorAll('[data-scene]')].map(el => ({el, kind:el.dataset.scene, layers:[...el.querySelectorAll('[data-depth]')]}));
  let request = 0;
  let override;
  let paused = query.matches;
  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
  const grid = new Float32Array(128*128);
  let seed = 49;
  for(let i=0;i<grid.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;grid[i]=seed/4294967296;}
  function noise(x,y){
    let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    u*=u*(3-2*u); v*=v*(3-2*v);
    const r=(j&127)*128,s=((j+1)&127)*128,l=i&127,k=(i+1)&127;
    const a=grid[r+l]+(grid[r+k]-grid[r+l])*u, b=grid[s+l]+(grid[s+k]-grid[s+l])*u;
    return a+(b-a)*v;
  }
  const fogs=[...document.querySelectorAll('canvas.smoke')].map(el=>({el,ctx:el.getContext('2d',{alpha:true}),color:el.dataset.smoke,visible:true,last:-300,frame:null}));
  if('IntersectionObserver' in window){
    const observer = new IntersectionObserver(entries=>{for(const e of entries){const f=fogs.find(f=>f.el===e.target);f.visible=e.isIntersecting;}schedule();});
    fogs.forEach(f=>observer.observe(f.el));
  }
  function paint(f, now){
    if(!f.ctx) return;
    const t=paused?2.75:now/1000;
    const w=Math.min(400,Math.max(140,Math.round(f.el.clientWidth*.35)));
    const h=Math.min(215,Math.max(105,Math.round(f.el.clientHeight*.29)));
    if(!f.frame||f.el.width!==w||f.el.height!==h){
      f.el.width=w;f.el.height=h;f.frame=f.ctx.createImageData(w,h);
    }
    const a=f.frame.data, shift=paused?0:scrollY*.00029, violet=f.color==='violet';
    let k=0;
    for(let yy=0;yy<h;yy++){
      const y=yy/h;
      for(let xx=0;xx<w;xx++){
        const x=xx/w, X=x*5.5+t*.09, Y=y*7.6+t*.15+shift;
        const q=noise(X*.73-4,Y*.69+3);
        const r=noise(X*1.32+11,Y*1.06+t*.07);
        const v=noise(X+q*.85,Y+r*1.4)*.64+noise(X*2.51+r,Y*2.4+q)*.24+noise(X*6.1,Y*5.2)*.12;
        const lane=y-(.69+.135*Math.sin(x*6-t*.24)+q*.24-.06);
        const lane2=y-(.52+.115*Math.sin(x*8+t*.27)+r*.22-.09);
        const lower=Math.exp(-lane*lane*24)*(violet?.90:1);
        const upper=Math.exp(-lane2*lane2*58)*.61;
        const fade=Math.sin(Math.PI*x)*(.62+x*.45);
        const d=Math.max(0,v-.32);
        const filament=Math.pow(Math.max(0,1-Math.abs(v-.67)*18),4)*.038;
        a[k++]=violet?174:224; a[k++]=violet?147:183; a[k++]=violet?236:157;
        a[k++]=Math.min(156,Math.max(0,(d*d*900+filament*260)*(lower+upper)*fade));
      }
    }
    f.ctx.putImageData(f.frame,0,0);
  }
  function draw(t){
    request=0;
    const vh=innerHeight;
    if(!paused){
      for(const {el,kind,layers} of scenes){
        const b=el.getBoundingClientRect();
        if(b.bottom < -80 || b.top > vh+80) continue;
        const narrow=innerWidth<=780;
        let base;
        if(kind==='hero')base=clamp((80-b.top)*(narrow?.55:.68),0,b.height*(narrow?.184:.316));
        else if(kind==='curtain')base=clamp(-b.top/Math.max(1,b.height-vh),0,1)*2-1;
        else base=clamp((vh*.5-(b.top+b.height*.5))/Math.max(350,vh*.74),-1,1);
        for(const layer of layers){
          const depth=Number(layer.dataset.depth);
          const max=kind==='curtain'?(depth<0?Math.min(110,vh*.13):Math.min(narrow?155:282,vh*(narrow?.20:.295))):kind==='hero'?1:Math.min(narrow?108:185,b.height*(narrow?.23:.34));
          layer.style.setProperty('--shift',(base*max*depth).toFixed(1)+'px');
        }
      }
    }
    for(const f of fogs) if(f.visible && (t-f.last>57||!f.frame)){paint(f,t);f.last=t;}
    if(!paused && !document.hidden && fogs.some(f=>f.visible)) schedule();
  }
  function schedule(){if(!request)request=requestAnimationFrame(draw);}
  function apply(){
    paused=override??query.matches;
    document.body.classList.toggle('paused',paused);
    document.body.classList.toggle('explicit-motion',override===false);
    control.textContent=paused?'Motion: Off':'Motion: 11';
    control.setAttribute('aria-pressed',String(!paused));
    control.hidden=false;
    for(const f of fogs)f.last=-300;
    schedule();
  }
  control.addEventListener('click',()=>{override=!paused;apply();});
  query.addEventListener('change',()=>{override=undefined;apply();});
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  apply();
})();

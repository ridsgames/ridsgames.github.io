(() => {
  'use strict';
  const PIPS = [[],[5],[3,7],[3,5,7],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
  const FACE = ['', 'rotateY(0deg)', 'rotateX(90deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(-90deg)', 'rotateY(180deg)'];
  const END = [null,[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]];
  const active = new WeakMap();
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const el = (parent, name) => {
    const n = document.createElement('span'); n.className = name; parent.appendChild(n); return n;
  };
  const curve = (frames,t,i) => {
    let k=1; while(k<frames.length-1 && t>frames[k][0]) k++;
    const a=frames[k-1],b=frames[k],u=clamp((t-a[0])/(b[0]-a[0]),0,1);
    return a[i]+(b[i]-a[i])*u;
  };
  const bounce = [[0,0,1.34],[.17,.98,1.32],[.32,.56,1.23],[.45,0,1.14],[.56,.51,1.12],[.67,0,1.06],[.75,.19,1.04],[.84,0,1.01],[.90,.04,1],[.96,0,1],[1,0,1]];
  const angle = [[0,0],[.17,.20],[.45,.58],[.67,.83],[.84,.96],[.96,1],[1,1]];
  const css = document.createElement('style');
  css.textContent = `
  .rg-throw { position:fixed; z-index:500; overflow:hidden; pointer-events:none; contain:layout paint; }
  .rg-throw-part,.rg-throw-shadow { position:absolute; left:0; top:0; width:var(--d); height:var(--d); }
  .rg-throw-part { perspective:460px; }
  .rg-throw-cube { position:absolute; inset:0; transform-style:preserve-3d; }
  .rg-throw-face { display:grid; grid-template:repeat(3,1fr)/repeat(3,1fr); position:absolute; inset:0;
    box-sizing:border-box; padding:14%; border-radius:18%; backface-visibility:hidden;
    background:linear-gradient(145deg,#fffef8 8%,#f5eedc 63%,#dbd0b9);
    box-shadow:inset 0 0 0 1px #a89b8380,inset 1px 1px 2px #fff,inset -2px -3px 4px #8d7e5b48; }
  .rg-throw-face i { width:70%; aspect-ratio:1; border-radius:50%; place-self:center;
    background:radial-gradient(circle at 52% 65%,#3b414b,#1a201f 70%); box-shadow:0 1px 0 #fff8; }
  .rg-throw-face[data-face="1"] i { width:84%; background:radial-gradient(circle at 60% 68%,#f15847,#a62a26 76%); }
  .rg-throw-shadow { border-radius:50%; background:radial-gradient(ellipse,#0d0805bf 4%,#10090264 50%,transparent 72%); }
  .rg-throw-underlay { visibility:hidden !important; }`;
  document.head.appendChild(css);

  function stop(host) { const f = active.get(host); if (f) f(); }
  function play({host, board, values, targets, speed=1}) {
    if (!host || !board || !values || !values.length || values.some(v=>!END[v])) return false;
    stop(host);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const br=board.getBoundingClientRect();
    if (br.width<130 || br.height<130) return false;
    const docked=!!targets, hidden = docked ? targets : [...host.querySelectorAll('.cube,.shadow')];
    const sizes=values.map((v,i)=>docked ? (targets[i] ? targets[i].offsetWidth : 0) : clamp(br.width*.086,25,56));
    if(sizes.some(n=>n<10)) return false;
    const end=values.map((v,i)=>{
      if(!docked) return {x:br.width*.52, y:br.height*.64};
      const t=targets[i].getBoundingClientRect();
      return {x:t.left+t.width/2-br.left,y:t.top+t.height/2-br.top};
    });
    if (docked && end.some(e=>e.x<0 || e.x>br.width || e.y<0 || e.y>br.height)) return false;
    const layer=el(document.body,'rg-throw');
    layer.setAttribute('aria-hidden','true');
    Object.assign(layer.style,{left:br.left+'px',top:br.top+'px',width:br.width+'px',height:br.height+'px'});
    const duration=(docked?756:750)/clamp(Number(speed)||1,1,4);
    const shows=values.map((v,i)=>{
      const shadow=el(layer,'rg-throw-shadow'), part=el(layer,'rg-throw-part'), cube=el(part,'rg-throw-cube');
      const d=sizes[i], side=i===0?-1:1;
      shadow.style.setProperty('--d',d+'px'); part.style.setProperty('--d',d+'px');
      for(let j=1;j<=6;j++){
        const face=el(cube,'rg-throw-face'); face.dataset.face=j;
        face.style.transform=FACE[j]+' translateZ('+(d/2-.35)+'px)';
        for(const n of PIPS[j]) { const pip=document.createElement('i'); pip.style.gridArea=Math.ceil(n/3)+'/'+((n-1)%3+1); face.appendChild(pip); }
      }
      const x=end[i].x,y=end[i].y, startX=clamp(x+side*br.width*(docked ? 0.17 : 0.29),d*.55,br.width-d*.55);
      return {shadow,part,cube,d,x,y,startX,side, endRot:END[v], delay:(i*24)/clamp(Number(speed)||1,1,4)};
    });
    hidden.forEach(n=>n.classList.add('rg-throw-underlay'));
    let raf=0; let start=performance.now();
    const clean=()=>{
      cancelAnimationFrame(raf); layer.remove(); hidden.forEach(n=>n.classList.remove('rg-throw-underlay'));
      window.removeEventListener('resize',clean); window.removeEventListener('scroll',clean,true);
      document.removeEventListener('visibilitychange',clean);
      if(active.get(host)===clean) active.delete(host);
    };
    active.set(host,clean);
    window.addEventListener('resize',clean,{once:true}); window.addEventListener('scroll',clean,{capture:true,once:true});
    document.addEventListener('visibilitychange',clean,{once:true});
    const paint=now=>{
      if(!host.isConnected || !board.isConnected || host.hidden || document.hidden) return clean();
      let elapsed=now-start;
      for(const o of shows){
        const {d,side}=o;
        const t=clamp((elapsed-o.delay)/(duration-o.delay),0,1);
        const fly=1-Math.pow(1-clamp(t/.95,0,1),2.15);
        const arc=curve(bounce,t,1);
        const s=curve(bounce,t,2);
        const x=o.startX+(o.x-o.startX)*fly + side*Math.sin(Math.PI*fly)*d*.24;
        const floor=br.height+d*.42+(o.y-br.height-d*.42)*fly;
        const lift=arc*d*(side<0 ? 0.98 : 0.71);
        const a=curve(angle,t,1);
        const rx=o.endRot[0] +(side<0?-1:1)*(1-a)*680;
        const ry=o.endRot[1] +(side<0?1:-1)*(1-a)*490;
        const rz=(1-a)*side*174 + (!docked ? 9*a : 0);
        const fade=docked ? 1 : 1-clamp((t-.91)/.09,0,1);
        o.shadow.style.opacity=String((.68-arc*.34)*fade);
        o.part.style.opacity=String(fade);
        o.shadow.style.transform='translate3d('+(x-d/2)+'px,'+(floor-d*.25)+'px,0) scale('+(1+arc*.28)+',.30)';
        o.part.style.transform='translate3d('+(x-d/2)+'px,'+(floor-d/2-lift)+'px,0) scale('+s+')';
        o.cube.style.transform='rotateZ('+rz+'deg) rotateX('+rx+'deg) rotateY('+ry+'deg)';
      }
      if(elapsed<duration) raf=requestAnimationFrame(paint); else clean();
    };
    paint(start);
    return true;
  }
  window.RidsZarAtisi=Object.freeze({play,stop});
})();

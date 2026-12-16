(()=>{
const scenes=[...document.querySelectorAll('.diagram svg')];
const ink='var(--ink)', blue='var(--blue)',green='var(--sea)',gray='var(--dim)',bg='var(--panel)',orange='#d88636';
const path=(d,c=ink,w=2,attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${attr}/>`;
const dot=(x,y,c=blue,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${bg}" stroke-width="1.5"/>`;
const shift=(x,y,g)=>`<g transform="translate(${x} ${y})">${g}</g>`;
const cube=`<path d="M-19 -10 L0 -20 19 -10 0 0Z" fill="#93bbff"/><path d="M-19 -10 L0 0V21L-19 11Z" fill="#427eda"/><path d="M19 -10 L0 0V21L19 11Z" fill="#2757ad"/>`;
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*x*(10-15*x+6*x*x)};
const dash='stroke-dasharray="5 6"';
function plan(t){
 let g=path('M25 132L162 68 414 119 277 184Z','var(--rule)',2)+path('M294 124l31 -15 31 15 -31 15Z',green,2,dash)+shift(114,127,cube);
 const pts=[[114,127],[114,76],[158,44],[240,34],[325,64],[325,113]];
 let n=clamp((t-.08)/.68)*5;
 for(let i=0;i<pts.length&&i<=n;i++){
  const [x,y]=pts[i], [u,v]=pts[i+1]||pts[i],f=ease(n-i);
  g+=path('M'+x+' '+y+'L'+(x+(u-x)*f)+' '+(y+(v-y)*f),blue,2,dash)+dot(x,y);
  if(i===Math.floor(n))g+=shift(x,y,path('M-14 -6v-8h8M6 -14h8v8M14 6v8h-8M-6 14h-8v-8',green));
 }
 return g
}
function route(t){
 const lift=ease((t-.34)/.18),h=101-68*lift;
 let g=path('M28 176H412','var(--rule)')+path('M245 171V'+(153-64*ease((t-.21)/.15)),orange,34);
 const curve=y=>'M45 157C80 157 65 94 135 94C185 94 196 '+y+' 245 '+y+'C330 '+y+' 308 157 395 157';
 g+=path(curve(101),gray,2,dash)+path(curve(h),blue,3);
 for(const [x,y] of [[45,157],[135,94],[245,h],[395,157]])g+=dot(x,y);
 return g+'<circle class="traveller" r="8" fill="'+green+'" stroke="'+bg+'" stroke-width="2"/>'
}
function track(t){
 const dx=80*ease((t-.14)/.15)*(1-ease((t-.34)/.42));
 let g=path('M220 24V180M160 128H352',gray,1.5,dash)+dot(220,128,green,9);
 if(dx>4)g+=path('M220 162H'+(220+dx)+'m-6 -5l6 5 -6 5M226 157l-6 5 6 5',blue);
 if(t>.12&&t<.35)g+=shift(220+dx,0,path('M-127 120H-44m-10 -9 10 9 -10 9',orange,4));
 if(t>=.35&&dx>10)g+=shift(220+dx,0,path('M105 120H44m10 -9 -10 9 10 9',green,4));
 return g+shift(220+dx,0,path('M0 28V70',ink,14)+path('M-27 131V88L-12 72H12L27 88V131',ink,7)+shift(0,120,cube)+dot(0,128))
}
const control=document.getElementById('motion'),cn=document.documentElement.lang==='zh-CN';
let pause=matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=pause?3300:0,last=0;
function label(){control.textContent=cn?(pause?'播放动画':'暂停动画'):(pause?'Play diagrams':'Pause diagrams')}
control.onclick=()=>{pause=!pause;label()};label();
const visible=new Set(scenes);
const io=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)));
scenes.forEach(s=>io.observe(s));
function render(now){
 requestAnimationFrame(render);
 if(last&&now-last<40)return;
 if(!pause)elapsed+=Math.min(80,now-last);
 last=now;
 if(pause&&scenes[0].childElementCount)return;
 const t=elapsed%6000/6000;
 scenes.forEach((s,i)=>{
  if(!visible.has(s)&&s.childElementCount)return;
  s.innerHTML=[plan,route,track][i](t);
  if(i===1){
   const q=s.querySelectorAll('path')[3],pt=q.getPointAtLength(q.getTotalLength()*ease((t-.02)/.92));
   s.lastElementChild.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
  }
 })
}
render(0)
})();

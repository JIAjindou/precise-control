(()=>{
const scenes=[...document.querySelectorAll('.diagram > svg')];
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
const control=document.getElementById('motion'),cn=document.documentElement.lang==='zh-CN';
let pause=matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=pause?3300:0,last=0;
function label(){control.textContent=cn?(pause?'播放动画':'暂停动画'):(pause?'Play diagrams':'Pause diagrams')}
control.onclick=()=>{pause=!pause;label();syncArm()};label();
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
  s.innerHTML=[plan,route][i](t);
  if(i===1){
   const q=s.querySelectorAll('path')[3],pt=q.getPointAtLength(q.getTotalLength()*ease((t-.02)/.92));
   s.lastElementChild.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
  }
 })
}
render(0)


const movie=document.querySelector('#armVideo'),chart=document.querySelector('#signal');

const X=i=>50+388*i/4000;
function drawError(target,scale){
const Y=e=>118-110*e/scale;
let plot='';
for(const n of [0,scale/2,scale]){
 plot+=path('M50 '+Y(n)+'H438','var(--rule)',1)+'<text x="42" y="'+(Y(n)+5)+'" text-anchor="end">'+n+'</text>';
}
for(const t of [0,2,4,6,8])plot+='<text x="'+X(t*500)+'" y="143" text-anchor="middle">'+t+'s</text>';
armData.forEach(({start,end,errors},k)=>{
 if(scale===1&&!k)return;
 const c=k?blue:'#b64417';
 plot+='<rect x="'+X(start)+'" y="5" width="'+(X(end)-X(start))+'" height="113" fill="'+c+'" opacity=".09"/>';
 plot+=path('M'+errors.map((e,i)=>X(i).toFixed(1)+','+Y(e).toFixed(2)).join('L'),c,2.4);
});
target.innerHTML=plot+path('M0 8V118',ink,1.25,'class="timeCursor"');
}
drawError(chart,50);
drawError(document.querySelector('#zoom'),1);
const cursors=document.querySelectorAll('.timeCursor');
function measure(){
 const i=Math.min(3999,Math.round(movie.currentTime*500));
 cursors.forEach(c=>c.setAttribute('transform','translate('+X(i)+' 0)'));
 document.querySelector('#pdNow').textContent=armData[0].errors[i].toFixed(3)+' mm';
 document.querySelector('#ndoNow').textContent=armData[1].errors[i].toFixed(3)+' mm'
}
let onScreen=false;
function syncArm(){if(onScreen&&!pause)movie.play().catch(()=>{});else movie.pause()}
new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;syncArm()}).observe(movie);
movie.addEventListener('timeupdate',measure);measure();
if(movie.requestVideoFrameCallback)movie.requestVideoFrameCallback(function update(){measure();movie.requestVideoFrameCallback(update)});
})();

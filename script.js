const bgm = document.getElementById('bgm');
let unlocked = false;
const Music = {
  start() {
    if (!bgm || !bgm.paused) return;
    bgm.volume = 0.6;
    bgm.play().catch(() => {});
  },
  pause() { if (bgm) bgm.pause(); },
  resume() {
    if (bgm && unlocked && bgm.paused) bgm.play().catch(() => {});
  }
};
addEventListener('pointerdown', () => {
  unlocked = true;
  Music.start();
}, { once: true });
(()=>{
const cv=document.getElementById('c'),g=cv.getContext('2d'),TAU=Math.PI*2;
const R=(a=1,b=0)=>b+Math.random()*(a-b),clamp=v=>v<0?0:v>1?1:v,ease=v=>1-Math.pow(1-clamp(v),3);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return[c,c.getContext('2d')]};
const PAL=[
 {leaf:['#0d3b24','#146b3a','#1f8a4c','#55c983'],light:['#ffd463','#ffd463','#ffd463','#ffffff','#ff8fc4']},
 {leaf:['#072517','#0c4527','#146338','#2f9a63'],light:['#ff6fb5','#ff6fb5','#ff9ed0','#ff9ed0','#ffffff']}];
const kind=0,still=false;
const $=id=>document.getElementById(id);
let deco,decoR,sm,W,H,D,cx,floor,TH,TW,bg,aur,leafC,leafG,gifts,refl,stamped=0,start=performance.now(),hiddenAt=0;

const sprites={};
function glow(x,y,r,col,a,c=g){
 let s=sprites[col];
 if(!s){const[cn,q]=mk(64,64),gr=q.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,col);gr.addColorStop(.18,col+'99');gr.addColorStop(.5,col+'26');gr.addColorStop(1,col+'00');
  q.fillStyle=gr;q.fillRect(0,0,64,64);s=sprites[col]=cn}
 c.globalAlpha=clamp(a);c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=1;
}

/* 8 tầng lá: x theo bề rộng cây, u theo chiều cao (0 = sàn) */
const leaves=[],lights=[];
for(let i=0;i<8;i++){
 const base=.07+i*.103,rad=.5*Math.pow(1-i/9.3,.95),hh=.19-i*.008,n=Math.round(2300-i*210);
 for(let k=0;k<n;k++){
  const v=Math.pow(R(),1.5),half=rad*(1-v*.86),q=Math.pow(R(),.9),sg=R()<.5?-1:1;
  const jag=1+.22*Math.sin(q*23+i*7+sg)*q+R(.1,-.1),x=sg*q*half*jag;
  const u=base+v*hh-.045*Math.pow(x/rad,2)+R(.012,-.012);
  const c=q>.78?0:q>.45?1:(R()<.05?3:2);
  leaves.push({x,u,c,a:q>.85?R(.55,.2):R(.95,.55),s:R(2.1,.8),b:2.2+clamp(u)*2.2+R(.15),ph:R(TAU)});
 }
 for(let k=0;k<46-i*4;k++){
  const x=R(1,-1)*rad*.9;
  lights.push({x,u:base+R(.07)-.04*Math.pow(x/rad,2),c:R(5)|0,r:R(2.3,.9),ph:R(TAU),sp:R(3,1.2)});
 }
}
leaves.sort((a,b)=>a.b-b.b);
const snow=Array.from({length:220},(_,i)=>{const z=i%3+1;return{x:R(),y:R(),r:z*R(1.1,.6),v:z*R(.022,.014),ph:R(TAU),a:.16+z*.1}});
const bigStars=Array.from({length:14},()=>({x:R(),y:R(.6),ph:R(TAU)}));
const X=x=>cx+x*TW,Y=u=>floor-u*TH;

function resize(){
 D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;
 cv.width=W*D;cv.height=H*D;g.setTransform(D,0,0,D,0,0);
 const tall=W<=H;
 cx=W/2;floor=H*(tall?.8:.84);TH=floor-H*(tall?.16:.2);
 TW=Math.min(tall?W*.64:W*.46,TH*.9);
 let q;
 [bg,q]=mk(W,H);
 q.fillStyle='#07060f';q.fillRect(0,0,W,H);
 for(let i=0;i<260;i++){q.fillStyle=`rgba(215,220,255,${R(.6,.1)})`;q.fillRect(R(W),R(H*.8),R(1.6,.5),R(1.6,.5))}
 let gr=q.createLinearGradient(0,0,W,0);
 gr.addColorStop(0,'#b9a8ff00');gr.addColorStop(cx/W,'#d9b8ff55');gr.addColorStop(1,'#b9a8ff00');
 q.fillStyle=gr;q.fillRect(0,floor,W,1);
 [aur,q]=mk(W*1.2,H*.45);
 [['#22d3a6',.25,.09,0],['#8b5cf6',.14,.11,2],['#1fb58f',.31,.06,4]].forEach(([col,yy,amp,p])=>{
  for(let x=0;x<aur.width;x+=3){
   const n=x/aur.width*TAU,y=H*(yy+amp*.4*Math.sin(n*1.3+p)),h=H*(.09+.05*Math.sin(n*3+p));
   const l=q.createLinearGradient(0,y-h,0,y+h*.5);
   l.addColorStop(0,col+'00');l.addColorStop(.7,col);l.addColorStop(1,col+'00');
   q.globalAlpha=.07+.07*Math.abs(Math.sin(n*9+p)*Math.sin(n*23));
   q.fillStyle=l;q.fillRect(x,y-h,4,h*1.5);
  }
 });
 [leafC,leafG]=mk(W*D,H*D);leafG.setTransform(D,0,0,D,0,0);stamped=0;
 makeGifts();makeDeco();
}

function makeGifts(){
 const S=TW*.16,w=S*4,h=S*2;let q;
 [gifts,q]=mk(w*D,h*D);q.setTransform(D,0,0,D,0,0);
 const base=h-4;
 const box=(x,bw,bh,c1,c2,rib)=>{
  const d=bw*.22,y=base-bh;
  const face=(pts,a,b)=>{const l=q.createLinearGradient(0,y-d,0,base);l.addColorStop(0,a);l.addColorStop(1,b);
   q.fillStyle=l;q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill();
   q.strokeStyle='#ffe9f7aa';q.lineWidth=.8;q.stroke()};
  q.shadowColor='#a855f7';q.shadowBlur=16;
  face([[x,y],[x+bw,y],[x+bw,base],[x,base]],c1,c2);q.shadowBlur=0;
  face([[x+bw,y],[x+bw+d,y-d*.6],[x+bw+d,base-d*.6],[x+bw,base]],c2,'#2b0f3d');
  face([[x,y],[x+d,y-d*.6],[x+bw+d,y-d*.6],[x+bw,y]],'#fff4fb',c1);
  q.shadowColor=rib;q.shadowBlur=8;q.fillStyle=rib;
  const m=x+bw*.43,t=bw*.13;
  q.fillRect(m,y,t,bh);
  q.beginPath();q.moveTo(m,y);q.lineTo(m+d,y-d*.6);q.lineTo(m+d+t,y-d*.6);q.lineTo(m+t,y);q.fill();
  const bx=m+t/2+d/2,by=y-d*.3;
  q.strokeStyle=rib;q.lineWidth=Math.max(1.5,bw*.055);q.beginPath();
  for(const s of[-1,1]){q.moveTo(bx,by);q.bezierCurveTo(bx+s*bw*.45,by-bw*.42,bx+s*bw*.5,by+bw*.04,bx,by)}
  q.stroke();glow(bx,by,bw*.16,'#ffffff',.8,q);q.shadowBlur=0;
 };
 box(S*.35,S*1.05,S*.82,'#c9a6ff','#5b2a9d','#fff0b8');
 box(S*2.35,S*.9,S*.66,'#ffe2a8','#a86a3c','#ff8fc4');
 box(S*1.2,S*1.2,S*1.08,'#ff9fce','#8c2468','#ffffff');
 [refl,q]=mk(gifts.width,gifts.height*.6);
 q.translate(0,gifts.height-4*D);q.scale(1,-1);q.drawImage(gifts,0,0);
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';
 const f=q.createLinearGradient(0,0,0,refl.height);f.addColorStop(0,'#0007');f.addColorStop(1,'#0000');
 q.fillStyle=f;q.fillRect(0,0,refl.width,refl.height);
}

/* kẹo gậy và người tuyết, vẽ sẵn một lần */
function makeDeco(){
 let q;[deco,q]=mk(W*D,H*D);q.setTransform(D,0,0,D,0,0);
 const r=Math.max(15,Math.min(TW*.085,W*.05));
 sm={x:Math.min(W-r*1.7,cx+TW*.66),y:floor+4,r};
 const cane=(x,h,tilt,dir)=>{
  q.save();q.translate(x,floor+5);q.rotate(tilt);
  const w=Math.max(4,h*.1),k=h*.17,p=new Path2D();
  p.moveTo(0,0);p.lineTo(0,-h+k);p.arc(dir*k,-h+k,k,dir>0?Math.PI:0,dir>0?TAU:Math.PI,dir<0);p.lineTo(dir*2*k,-h+k*1.6);
  q.lineCap='round';q.lineWidth=w;q.shadowColor='#ff9fd0';q.shadowBlur=10;q.strokeStyle='#fff5f7';q.stroke(p);
  q.shadowBlur=0;q.lineCap='butt';q.setLineDash([w*.8,w*.9]);q.strokeStyle='#d7193f';q.stroke(p);
  q.setLineDash([]);q.translate(-w*.2,0);q.lineWidth=w*.18;q.strokeStyle='#ffffff99';q.stroke(p);q.restore();
 };
 const e=Math.min(TW*.56,W*.45);
 cane(cx-e,TH*.19,-.18,1);cane(cx-e*.8,TH*.12,.12,-1);cane(cx+e*.82,TH*.13,-.1,1);cane(Math.min(W-10,sm.x+r*1.9),TH*.17,.2,-1);
 const{x,y}=sm;
 const ball=(by,br)=>{const l=q.createRadialGradient(x-br*.35,by-br*.4,br*.1,x,by,br);
  l.addColorStop(0,'#ffffff');l.addColorStop(.65,'#cbd8f5');l.addColorStop(1,'#6b72ac');
  q.fillStyle=l;q.shadowColor='#bcd4ff';q.shadowBlur=14;q.beginPath();q.arc(x,by,br,0,TAU);q.fill();q.shadowBlur=0};
 const dot=(px,py,pr)=>{q.fillStyle='#14111f';q.beginPath();q.arc(px,py,pr,0,TAU);q.fill()};
 const path=(col,w,...a)=>{q.strokeStyle=col;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)q.lineTo(a[i],a[i+1]);q.stroke()};
 for(const d of[-1,1]){path('#6d4c3d',r*.1,x+d*r*.6,y-r*1.9,x+d*r*1.4,y-r*2.4,x+d*r*1.7,y-r*2.3);path('#6d4c3d',r*.07,x+d*r*1.4,y-r*2.4,x+d*r*1.45,y-r*2.8)}
 ball(y-r,r);ball(y-r*2.25,r*.68);ball(y-r*3.25,r*.5);
 for(const d of[-1,1])dot(x+d*r*.18,y-r*3.4,r*.065);
 for(let i=-2;i<=2;i++)dot(x+i*r*.09,y-r*3.02-i*i*r*.022,r*.03);
 for(let i=0;i<3;i++)dot(x,y-r*(2.45-i*.3),r*.065);
 const c=q.createLinearGradient(x,0,x-r*.7,0);c.addColorStop(0,'#ff9a2e');c.addColorStop(1,'#d85a0b');
 q.fillStyle=c;q.beginPath();q.moveTo(x,y-r*3.32);q.lineTo(x-r*.7,y-r*3.15);q.lineTo(x,y-r*3.14);q.fill();
 path('#c8204a',r*.24,x-r*.45,y-r*2.83,x,y-r*2.72,x+r*.45,y-r*2.83);
 path('#a81539',r*.22,x+r*.25,y-r*2.75,x+r*.45,y-r*2.1);
 [decoR,q]=mk(W*D,H*D);
 q.translate(0,(2*floor+10)*D);q.scale(1,-1);q.drawImage(deco,0,0);
 q.setTransform(D,0,0,D,0,0);q.globalCompositeOperation='destination-in';
 const f=q.createLinearGradient(0,floor,0,floor+TH*.15);f.addColorStop(0,'#0005');f.addColorStop(1,'#0000');
 q.fillStyle=f;q.fillRect(0,0,W,H);
 const gw=gifts.width/D,gh=gifts.height/D;
 place($('gb'),cx-gw*.42,floor-gh*.85,gw*.84,gh*.9);
 place($('sb'),x-r*1.3,y-r*3.9,r*2.6,r*3.9);
 const say=$('say');say.style.left=Math.max(125,Math.min(W-125,x))+'px';say.style.top=(y-r*4.1)+'px';
}
function place(el,x,y,w,h){Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}

function leafDot(c,p,x,y,a){c.globalAlpha=a;c.fillStyle=PAL[kind].leaf[p.c];c.fillRect(x-p.s/2,y-p.s/2,p.s,p.s)}
function foliage(t){
 /* hạt đã tới chỗ được in vào lớp đệm, hạt đang bay vẽ trực tiếp */
 while(stamped<leaves.length&&leaves[stamped].b+.5<=t){const p=leaves[stamped++];leafDot(leafG,p,X(p.x),Y(p.u),p.a)}
 g.drawImage(leafC,0,0,W,H);
 for(let i=stamped;i<leaves.length&&leaves[i].b<=t;i++){
  const p=leaves[i],k=ease((t-p.b)/.5);
  leafDot(g,p,X(p.x*k),Y(p.u-.05*(1-k)),p.a*k);
 }
 g.globalAlpha=1;
}

function ribbon(t,front,now){
 const prog=clamp((t-5)/3);if(!prog)return;
 const pt=p=>{const a=p*3.6*TAU+1.6,r=TW*(.53*(1-p)+.04);return[cx+Math.cos(a)*r,Y(.09+p*.83)+Math.sin(a)*r*.2,Math.sin(a)]};
 const path=new Path2D();let pen=false;
 for(let p=0;p<=prog;p+=.0025){const[x,y,z]=pt(p);if((z>=0)!==front){pen=false;continue}pen?path.lineTo(x,y):path.moveTo(x,y);pen=true}
 g.globalCompositeOperation='lighter';g.lineCap='round';
 const k=front?1:.35;
 for(const[w,a]of[[18,.035],[12,.06],[7,.1],[4,.18]]){g.strokeStyle=`rgba(255,95,185,${a*k})`;g.lineWidth=w;g.stroke(path)}
 g.strokeStyle=`rgba(255,255,255,${.85*k})`;g.lineWidth=2;g.stroke(path);
 for(let i=0;i<7;i++){const p=(still?i/7:(now*.07+i/7)%1)*prog,[x,y,z]=pt(p);
  if((z>=0)===front){glow(x,y,13,'#ff7ac0',k);glow(x,y,5,'#ffffff',k)}}
 if(prog<1){const[x,y,z]=pt(prog);if((z>=0)===front)glow(x,y,28,'#ffc4e4',1)}
 g.globalCompositeOperation='source-over';
}

function santa(now){
 const p=still?.62:(now/26)%1,x=-160+p*(W+320),f=q=>H*.145-Math.sin(Math.PI*clamp(q))*H*.095;
 g.strokeStyle='#bcd6ff14';g.lineWidth=2;g.beginPath();
 for(let i=0;i<=40;i++){const q=i/40;i?g.lineTo(-160+q*(W+320),f(q)):g.moveTo(-160,f(0))}g.stroke();
 g.save();g.translate(x,f(p));g.rotate(Math.atan((f(p+.01)-f(p-.01))/(.02*(W+320))));
 const s=Math.min(1,W/1100)*.9+.15;g.scale(s,s);
 const bw=Math.max(90,180*s),bh=Math.max(60,60*s);place($('nb'),x+40*s-bw/2,f(p)-5*s-bh/2,bw,bh);
 glow(20,0,90,'#8fb8ff',.18);
 g.fillStyle=g.strokeStyle='#1d1940';g.shadowColor='#cfe4ff';g.shadowBlur=7;g.lineCap='round';
 const el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
 const line=(w,...a)=>{g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()};
 g.beginPath();g.moveTo(-42,-4);g.quadraticCurveTo(-36,14,-4,10);g.quadraticCurveTo(8,8,6,-4);g.lineTo(-6,2);g.lineTo(-30,0);g.fill();
 line(1.6,-42,15,0,15,10,8);line(1.4,-30,9,-30,15);line(1.4,-10,9,-10,15);
 el(-31,-8,9,9);el(-15,-8,7,9);el(-12,-19,5,5);line(3,-13,-23,-22,-26);line(2.5,-12,-11,0,-6);
 line(.7,0,-6,110,-2);
 for(let i=0;i<3;i++){
  const rx=32+i*36,ry=still?0:Math.sin(now*4+i)*2,k=still?3:Math.sin(now*7+i*1.6)*5;
  el(rx,ry,12,6);line(4,rx+8,ry-2,rx+15,ry-10);el(rx+18,ry-12,6,3.5,.35);
  line(1.2,rx+15,ry-15,rx+12,ry-23,rx+8,ry-24);line(1.2,rx+13,ry-20,rx+18,ry-25);
  line(2,rx+7,ry+3,rx+13+k,ry+10,rx+18+k,ry+15);line(2,rx-7,ry+3,rx-13-k,ry+9,rx-19-k,ry+14);
 }
 g.restore();
}

function frame(ms){
 requestAnimationFrame(frame);
 const now=ms/1000,t=still?20:Math.max(0,(ms-start)/1000);
 if(t>=.9)Music.start();
$('re').hidden=t<9;
$('gb').hidden=t<3.4;$('sb').hidden=t<2.2;
 g.drawImage(bg,0,0);
 g.globalCompositeOperation='lighter';
 g.drawImage(aur,-W*.1+(still?0:Math.sin(now*.12)*W*.06),0);
 for(const s of bigStars)glow(s.x*W,s.y*H,7,'#cfdcff',still?.7:.5+.4*Math.sin(now*1.3+s.ph));
 const mx=W*.92,my=H*.11,mr=Math.max(11,Math.min(W,H)*.024);
 glow(mx,my,mr*3.4,'#ffe9b0',.3);
 g.globalCompositeOperation='source-over';
 g.fillStyle='#fff2c9';g.shadowColor='#ffe29a';g.shadowBlur=14;g.beginPath();
 g.arc(mx,my,mr,-1.25,2.3);g.bezierCurveTo(mx-mr*.05,my+mr*.55,mx+mr*.2,my-mr*.35,mx+Math.cos(-1.25)*mr,my+Math.sin(-1.25)*mr);
 g.fill();g.shadowBlur=0;
 santa(now);

 /* quầng sàn */
 const beam=ease((t-1)/1.2),top=Y(beam*1.02);
 g.globalCompositeOperation='lighter';
 g.save();g.translate(cx,floor);g.scale(1,.13);glow(0,0,TW*(.25+.45*beam),'#b94cff',.55);glow(0,0,TW*.35*(.3+beam),'#ff6fc0',.5);g.restore();
 if(t<1.3){const f=clamp((t-.15)/.75),y=H*.45+(floor-H*.45)*f*f;glow(cx,y,26,'#ff8fd0',clamp(t*4));glow(cx,y,8,'#ffffff',clamp(t*4))}
 g.globalCompositeOperation='source-over';

 ribbon(t,false,now);
 foliage(t);
 g.save();g.translate(0,2*floor);g.scale(1,-1);g.globalAlpha=.16;g.drawImage(leafC,0,0,W,H);g.restore();

 g.globalCompositeOperation='lighter';
 if(beam){
  for(const[w,a]of[[34,'14'],[14,'30'],[5,'70']]){
   const l=g.createLinearGradient(cx-w/2,0,cx+w/2,0);l.addColorStop(0,'#ff7ac000');l.addColorStop(.5,'#ff7ac0'+a);l.addColorStop(1,'#ff7ac000');
   g.fillStyle=l;g.fillRect(cx-w/2,top,w,floor-top);
  }
  g.fillStyle='#ffffffd0';g.fillRect(cx-.7,top,1.4,floor-top);
  if(beam<1){glow(cx,top,30,'#ff8fd0',1);glow(cx,top,10,'#ffffff',1)}
 }
 const cols=PAL[kind].light;
 for(const l of lights){
  const on=clamp((t-2.4-l.u*2.3)*2);if(!on)continue;
  const tw=still?.85:.6+.4*Math.sin(now*l.sp+l.ph),x=X(l.x),y=Y(l.u);
  glow(x,y,l.r*5.5,cols[l.c],on*tw);glow(x,y,l.r*1.4,'#ffffff',on*tw);
  glow(x,2*floor-y,l.r*4,cols[l.c],on*tw*.16);
 }
 if(!still&&t>5)for(let i=0;i<220;i++){const p=leaves[(i*67)%leaves.length];
  const a=Math.max(0,Math.sin(now*2+p.ph));glow(X(p.x),Y(p.u),4,'#7dffb4',a*a*.7)}
 ribbon(t,true,now);

 const st=ease(t-8);
 if(st){
  const x=cx,y=Y(1.02),p=still?1:1+.08*Math.sin(now*3),L=TW*.17*st*p;
  glow(x,y,TW*.2*p,'#ffb93a',st*.8);glow(x,y,TW*.075,'#ffe489',st);glow(x,y,TW*.03,'#ffffff',st);
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
   const l=g.createLinearGradient(x,y,x+dx*L,y+dy*L);l.addColorStop(0,'rgba(255,236,170,.9)');l.addColorStop(1,'rgba(255,200,80,0)');
   g.fillStyle=l;g.beginPath();g.moveTo(x+dy*3,y+dx*3);g.lineTo(x+dx*L,y+dy*L);g.lineTo(x-dy*3,y-dx*3);g.fill();
  }
 }
 g.globalCompositeOperation='source-over';

 const da=ease((t-2.2)/1.5);
 g.globalAlpha=da;g.drawImage(decoR,0,0,W,H);g.drawImage(deco,0,0,W,H);g.globalAlpha=1;
 const ga=ease((t-2.6)/1.2);
 if(ga){
  const gw=gifts.width/D,gh=gifts.height/D;
  g.globalAlpha=ga;g.drawImage(gifts,cx-gw/2,floor-gh+8,gw,gh);
  g.drawImage(refl,cx-gw/2,floor+8,gw,refl.height/D);g.globalAlpha=1;
 }
 if(!still){g.globalCompositeOperation='lighter';
  for(const s of snow)glow(((s.x+Math.sin(now*.4+s.ph)*.012)%1)*W,((s.y+now*s.v)%1)*H,s.r*2,'#dfe6ff',s.a);
  g.globalCompositeOperation='source-over'}
}

let sayT;
const veil=$('veil'),shut=()=>veil.classList.remove('on');
$('gb').onclick=()=>{veil.classList.add('on');setTimeout(()=>$('x').focus(),80)};
$('x').onclick=shut;veil.onclick=e=>{if(e.target===veil)shut()};
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('sb').onclick=()=>{const s=$('say');s.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>s.classList.remove('on'),2500)};
/* [câu chúc, tỉ lệ]. Điền câu thứ ba vào cặp nháy trống; câu trống được bỏ qua */
const wishes=[
 ['Ta tặng con 1 ông chồng nhà giàu',30],
 ['Ta tặng con 1 ông chồng giàu tình cảm',30],
 ['',20]
].filter(w=>w[0]);
function pick(){
 let n=Math.random()*wishes.reduce((a,w)=>a+w[1],0);
 return(wishes.find(w=>(n-=w[1])<0)||wishes[0])[0];
}
let hoT;
$('nb').onclick=e=>{
 const h=$('ho'),r=e.currentTarget.getBoundingClientRect(),half=Math.min(150,W*.4)+8;
 h.textContent=pick();
 h.style.left=Math.max(half,Math.min(W-half,r.left+r.width/2))+'px';h.style.top=(r.bottom+4)+'px';
 h.classList.add('on');clearTimeout(hoT);hoT=setTimeout(()=>h.classList.remove('on'),3000);
};
$('re').onclick=()=>{
 start=performance.now();leafG.clearRect(0,0,W,H);stamped=0;shut();
 $('say').classList.remove('on');$('ho').classList.remove('on');
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=performance.now();Music.pause()}
 else{if(hiddenAt)start+=performance.now()-hiddenAt;hiddenAt=0;Music.resume()}
});
addEventListener('resize',resize);
resize();requestAnimationFrame(frame);
})();

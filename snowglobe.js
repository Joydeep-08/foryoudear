/* Snow globe slide, inserted just before "Because you deserve it".
   Load AFTER the main script. Tap = flip, drag = turn. */
(function(){
const W=1280,H=720,CX=640,CY=318,R=258,FLOOR=150,G=110;
let cv,x,yaw=0,angle=0,flipAt=-1,raf,last=0,down=null;
const flakes=Array.from({length:750},()=>{
  const a=Math.random()*6.283,d=Math.sqrt(Math.random())*R*.93;
  return {x:Math.cos(a)*d,y:Math.min(Math.sin(a)*d,FLOOR-4),vx:0,vy:0,r:1.5+Math.random()*3,p:Math.random()*6.283,f:Math.random()*26};
});

const base=buildSite;
buildSite=function(d){
  base(d);
  const s=document.createElement("section");s.className="slide";
  s.style.background="radial-gradient(ellipse at 50% 40%,#4a3f78,#17122f 75%)";
  s.innerHTML='<canvas width="1280" height="720" tabindex="0" role="button" aria-label="Snow globe. Press Enter to flip it" style="display:block;cursor:grab;touch-action:none"></canvas>';
  stage.insertBefore(s,slides[4]);           // 4 = the second GIF slide
  slides=$$("#stage .slide");
  $("#dots").innerHTML=slides.map(()=>"<i></i>").join("");
  cv=s.firstChild;x=cv.getContext("2d");angle=0;flipAt=-1;
  cv.onpointerdown=e=>{down={x:e.clientX,last:e.clientX,moved:false};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!down)return;if(Math.abs(e.clientX-down.x)>8)down.moved=true;
    if(down.moved){const dx=e.clientX-down.last;yaw+=dx*.012;flakes.forEach(f=>f.vx+=dx*1.5)}down.last=e.clientX};
  cv.onpointerup=()=>{if(down&&!down.moved)flip();down=null};
  cv.onpointercancel=()=>down=null;
  cv.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()}};
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
};
function flip(){if(flipAt<0){flipAt=performance.now();if(navigator.vibrate)navigator.vibrate(30)}}

const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function loop(now){
  if(!cv.isConnected)return;
  raf=requestAnimationFrame(loop);
  const dt=Math.min(.033,(now-last)/1000||.016);last=now;
  if(!cv.parentNode.classList.contains("on"))return;
  if(flipAt>=0){                               // turn over, hold, turn back
    const t=(now-flipAt)/1000;
    angle=t<.7?ease(t/.7)*Math.PI : t<1.6?Math.PI : t<2.3?(1-ease((t-1.6)/.7))*Math.PI : 0;
    if(t>=2.3)flipAt=-1;
  }
  step(dt,now/1000);draw();
}
function step(dt,t){
  const gx=Math.sin(angle)*G,gy=Math.cos(angle)*G;   // gravity in the globe's own frame
  const drag=Math.pow(.3,dt),turning=flipAt>=0;
  for(const f of flakes){
    f.vx=(f.vx+(gx*(turning?3:1)+Math.sin(t*1.7+f.p)*40)*dt)*drag;
    f.vy=(f.vy+gy*(turning?3:1)*dt)*drag;
    f.x+=f.vx*dt;f.y+=f.vy*dt;
    const d=Math.hypot(f.x,f.y),max=R-f.r-6;
    if(d>max){f.x*=max/d;f.y*=max/d;f.vx*=.6;f.vy*=.6}
    const ground=FLOOR-f.f*.5;
    if(f.y>ground){f.y=ground;f.vx*=.8;f.vy=0}
  }
}

const dot=(X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,6.283);x.fill()};
function ball(X,Y,r,a,b){
  const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r);g.addColorStop(0,a);g.addColorStop(1,b);dot(X,Y,r,g);
}
function tree(X,Y,k){
  for(let i=0;i<5;i++){
    const y=Y-i*46*k,w=(104-i*17)*k,g=x.createLinearGradient(X-w,0,X+w,0);
    g.addColorStop(0,"#1d8a48");g.addColorStop(.35,"#5fd885");g.addColorStop(1,"#0f6634");
    x.fillStyle=g;x.beginPath();x.moveTo(X,y-92*k);
    x.quadraticCurveTo(X+w*.45,y-35*k,X+w,y);x.quadraticCurveTo(X,y+28*k,X-w,y);
    x.quadraticCurveTo(X-w*.45,y-35*k,X,y-92*k);x.fill();
    ball(X+Math.sin(yaw+i*2.1)*w*.6,y-4*k,7*k,"#fff",i%2?"#d21f3c":"#e8b020");
  }
  x.fillStyle="#ffd75e";x.beginPath();
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=(i%2?11:26)*k;x.lineTo(X+Math.cos(a)*r,Y-280*k+Math.sin(a)*r)}
  x.fill();
}
function snowman(X,Y,k){
  ball(X,Y-30*k,36*k,"#fff","#c9d5ea");ball(X,Y-79*k,26*k,"#fff","#c9d5ea");ball(X,Y-116*k,19*k,"#fff","#c9d5ea");
  x.fillStyle="#1d1a24";x.fillRect(X-14*k,Y-157*k,28*k,27*k);x.fillRect(X-23*k,Y-134*k,46*k,6*k);
  x.fillStyle="#d8234a";x.fillRect(X-19*k,Y-101*k,38*k,8*k);
  dot(X-6*k,Y-120*k,2.5*k,"#222");dot(X+6*k,Y-120*k,2.5*k,"#222");
  x.fillStyle="#f28a1e";x.beginPath();x.moveTo(X,Y-115*k);x.lineTo(X+18*k,Y-111*k);x.lineTo(X,Y-108*k);x.fill();
}
function gift(X,Y,k,c,rib,w,h){
  w*=k;h*=k;x.fillStyle=c;x.fillRect(X-w/2,Y-h,w,h);
  x.fillStyle="rgba(0,0,0,.14)";x.fillRect(X+w*.18,Y-h,w*.32,h);
  x.fillStyle=rib;x.fillRect(X-4*k,Y-h,8*k,h);x.fillRect(X-w/2,Y-h*.6,w,7*k);
  x.strokeStyle=rib;x.lineWidth=5*k;x.beginPath();
  x.ellipse(X-9*k,Y-h-6*k,9*k,6*k,.4,0,6.283);x.ellipse(X+9*k,Y-h-6*k,9*k,6*k,-.4,0,6.283);x.stroke();
}
const ITEMS=[                                   // angle, distance from centre, painter
  [0,0,tree],
  [-1.15,170,snowman],
  [-.55,150,(X,Y,k)=>gift(X,Y,k,"#8fd0f0","#fff",52,40)],
  [-.05,175,(X,Y,k)=>gift(X,Y,k,"#fff1e0","#d9a520",44,52)],
  [.5,155,(X,Y,k)=>gift(X,Y,k,"#e8404f","#fff",66,58)],
  [1.2,165,(X,Y,k)=>gift(X,Y,k,"#2f9e62","#ffd75e",42,38)],
  [3.14,150,(X,Y,k)=>gift(X,Y,k,"#b56ad6","#fff",54,48)]
];
function draw(){
  x.clearRect(0,0,W,H);
  x.save();x.translate(CX,CY);x.rotate(angle);
  // base
  let g=x.createLinearGradient(-270,0,270,0);
  g.addColorStop(0,"#76001f");g.addColorStop(.4,"#ff3358");g.addColorStop(1,"#8a0024");
  x.fillStyle=g;x.beginPath();x.moveTo(-214,150);x.bezierCurveTo(-235,210,-285,245,-265,285);
  x.quadraticCurveTo(0,345,265,285);x.bezierCurveTo(285,245,235,210,214,150);x.fill();
  // glass, then scene
  g=x.createRadialGradient(-70,-90,20,0,0,R);
  g.addColorStop(0,"rgba(255,255,255,.04)");g.addColorStop(.85,"rgba(180,185,255,.14)");g.addColorStop(1,"rgba(230,235,255,.55)");
  x.save();x.beginPath();x.arc(0,0,R,0,6.283);x.fillStyle=g;x.fill();x.clip();
  x.fillStyle="#f4f7ff";x.beginPath();x.ellipse(0,FLOOR+22,222,58,0,0,6.283);x.fill();
  x.fillRect(-R,FLOOR+22,R*2,R);
  ITEMS.map(([a,d,p])=>({X:Math.sin(a+yaw)*d,z:Math.cos(a+yaw)*d,p}))
    .sort((a,b)=>a.z-b.z)
    .forEach(o=>o.p(o.X,FLOOR+14+o.z*.2,1+o.z/900));
  x.fillStyle="rgba(255,255,255,.94)";x.beginPath();
  for(const f of flakes){x.moveTo(f.x+f.r,f.y);x.arc(f.x,f.y,f.r,0,6.283)}
  x.fill();x.restore();
  // shine and gold rim
  x.fillStyle="rgba(255,255,255,.3)";x.beginPath();x.ellipse(-105,-150,62,28,-.65,0,6.283);x.fill();
  x.strokeStyle="#e9b43c";x.lineWidth=11;x.beginPath();x.ellipse(0,172,208,38,0,0,Math.PI);x.stroke();
  x.restore();
  x.fillStyle="#fff";x.textAlign="center";x.font="22px 'Special Elite', monospace";
  x.fillText("Tap the globe to flip it · drag to turn",CX,700);
}
})();

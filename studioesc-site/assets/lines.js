/* 線の絵。同じ44本の線が、場面0〜4の形へ変わっていく。
   0:波 1:ノイズ 2:整った声 3:左右の耳もと 4:引き込まれる穴 */
(() => {
const small=innerWidth<700,N=small?30:44,M=small?84:132,TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion: reduce)');
const cl=x=>x<0?0:x>1?1:x,ss=x=>(x=cl(x),x*x*(3-2*x));
const R=new Float32Array(4096);for(let i=0;i<4096;i++)R[i]=Math.random()*2-1;
const sh=[
(v,u,t,c,o)=>{const x=(u*1.1-.05)*c.W,d=(x-c.mx)/(c.W*(.1+.24*v));
  o[0]=x;o[1]=c.H*(.5+.56*v)-Math.exp(-d*d)*c.H*(.16+.15*v)*c.my+Math.sin(x*.0052+v*6+t*.45)*c.H*.032+Math.sin(x*.011-v*4+t*.3)*c.H*.016;o[2]=.14+.42*v},
(v,u,t,c,o,i,j)=>{const k=t*9,f=Math.floor(k),q=k-f,a=R[(i*131+j*17+f*911)&4095],b=R[(i*131+j*17+f*911+911)&4095],n=a+(b-a)*q;
  const e=.35+.65*Math.abs(Math.sin(u*9+Math.sin(u*4)));
  o[0]=(u*1.1-.05)*c.W;o[1]=c.H*(.38+(v-.5)*.2)+n*c.H*.13*e;o[2]=.34},
(v,u,t,c,o)=>{const w=(v-.5)*2,e=Math.pow(Math.abs(Math.sin(u*Math.PI*3.5+.5)),1.3)*(.45+.55*Math.sin(u*Math.PI));
  o[0]=(u*1.1-.05)*c.W;o[1]=c.H*.38+Math.sin(u*34-t*1.6)*e*w*c.H*.25;o[2]=.14+.55*(1-Math.abs(w))},
(v,u,t,c,o,i)=>{const s=i%2?1:-1,r=((i>>1)/(N/2)+t*.07)%1,a=u*TAU,q=r*Math.min(c.W*.3,c.H*.42)+6;
  o[0]=c.W*(.5+s*.25)+Math.cos(a)*q*.74;o[1]=c.H*.37+Math.sin(a)*q;o[2]=.95*(1-r)*cl(r*9)*(.28+.72*(.5+.5*s*Math.sin(t*.9)))},
(v,u,t,c,o,i)=>{const r=(i/N+t*.035+c.dive)%1,a=u*TAU+r*1.6,z=Math.min(c.W,c.H),q=(z*(c.W<600?.27:.2)+Math.pow(r,2.3)*Math.hypot(c.W,c.H)*.62)*(1+.055*Math.sin(a*3+r*9+t*.5)+.03*Math.sin(a*5-t*.4));
  o[0]=c.W*.5+Math.cos(a)*q*(c.W>c.H?1.15:1);o[1]=c.H*.5+Math.sin(a)*q;o[2]=cl(r*5)*.62*(1-Math.pow(r,6))}
];
window.Lines=class{
constructor(cv,p=0){this.cv=cv;this.g=cv.getContext('2d');this.p=this.q=p;this.c={W:1,H:1,mx:0,my:1,dive:0};this.t=this.last=0;this.px=.68;this.py=.5;
  this.ro=new ResizeObserver(()=>this.size());this.ro.observe(cv);
  this.io=new IntersectionObserver(e=>{const s=this.see;this.see=e[e.length-1].isIntersecting;if(this.see&&!s){this.last=0;requestAnimationFrame(n=>this.tick(n))}});this.io.observe(cv);
  addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){const b=cv.getBoundingClientRect();this.px=(e.clientX-b.left)/b.width;this.py=Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))}},{passive:true})}
size(){const d=Math.min(devicePixelRatio||1,small?1.5:2),c=this.c;c.W=this.cv.clientWidth||1;c.H=this.cv.clientHeight||1;this.cv.width=c.W*d;this.cv.height=c.H*d;this.g.setTransform(d,0,0,d,0,0);if(!c.mx)c.mx=c.W*this.px;this.draw()}
tick(n){if(!this.see)return;const dt=this.last?Math.min(50,n-this.last)/1000:0;this.last=n;const c=this.c,k=still.matches?1:1-Math.exp(-dt*7);
  if(!still.matches){this.t+=dt;c.mx+=(c.W*this.px-c.mx)*k*.6;c.my+=(1.35-this.py*.9-c.my)*k*.6}
  this.p+=(this.q-this.p)*k;this.draw();requestAnimationFrame(m=>this.tick(m))}
draw(){const{g,c,t}=this,p=Math.min(4,Math.max(0,this.p)),s=Math.min(3,Math.floor(p)),f=ss((p-s-.5)/.5),A=sh[s],B=sh[s+1],a=[0,0,0],b=[0,0,0];
  c.dive=Math.max(0,this.p-3.5)*.55;g.clearRect(0,0,c.W,c.H);g.lineWidth=1.1;g.lineJoin='round';g.strokeStyle='#fff';
  for(let i=0;i<N;i++){const v=i/(N-1),q=ss(f*1.5-.5*v);let al=0;g.beginPath();
    for(let j=0;j<M;j++){const u=j/(M-1);let x,y;
      if(q<1)A(v,u,t,c,a,i,j);if(q>0)B(v,u,t,c,b,i,j);
      if(q<=0){x=a[0];y=a[1];al=a[2]}else if(q>=1){x=b[0];y=b[1];al=b[2]}else{x=a[0]+(b[0]-a[0])*q;y=a[1]+(b[1]-a[1])*q;al=a[2]+(b[2]-a[2])*q}
      j?g.lineTo(x,y):g.moveTo(x,y)}
    if(al>.01){g.globalAlpha=al;g.stroke()}}}
};
})();

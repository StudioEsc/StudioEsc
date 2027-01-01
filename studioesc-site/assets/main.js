{
const $=i=>document.getElementById(i),$$=(s,e=document)=>[...e.querySelectorAll(s)],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const hd=document.querySelector('header'),story=document.querySelector('.story'),dock=document.querySelector('.dock'),still=matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');if(story)document.body.classList.add('home');

/* 計測。個人情報は渡さない。同じ操作の重複は once で防ぐ */
const sent=new Set(),track=(n,p={})=>window.gtag?.('event',n,p),once=(n,p)=>{if(!sent.has(n)){sent.add(n);track(n,p)}};
document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(a)track('cta_click',{cta_location:a.dataset.cta,cta_page:location.pathname})});

/* 入力内容をタブの中だけで引き継ぐ */
const box={get(){try{return JSON.parse(sessionStorage.getItem('esc')||'{}')}catch{return{}}},set(o){try{sessionStorage.setItem('esc',JSON.stringify({...this.get(),...o}))}catch{}}};

/* 線の絵 */
for(const c of $$('canvas[data-state]'))new Lines(c,+c.dataset.state);
if($('proc')){const L=new Lines($('proc'),1);for(const b of $$('.proc button'))b.addEventListener('click',()=>{L.q=+b.dataset.p;$$('.proc button').forEach(x=>x.setAttribute('aria-pressed',x===b))})}

/* スクロール：トップの場面、DAWの再生位置、ヘッダー */
const art=story&&new Lines($('art')),caps=$$('.cap'),bar=document.querySelector('.bar i'),daws=$$('.daw');
const go=()=>{
  if(story){const k=cl(-story.getBoundingClientRect().top/(story.offsetHeight-innerHeight)),p=k*4.45;art.q=p;bar.style.transform=`scaleX(${k})`;
    caps.forEach((e,i)=>{const a=i?cl((p-i+.2)/.25):1,b=i<4?1-cl((p-i-.5)/.18):1,o=a*b;e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.firstElementChild.style.clipPath=a<1?`inset(-10% ${(1-a)*100}% -20% 0)`:'none'});
    dock.classList.toggle('show',scrollY>innerHeight*.9)}
  hd.classList.toggle('on',scrollY>(story?story.offsetHeight-80:30));
  for(const d of daws){const r=d.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=still.matches?.55:cl((innerHeight*.9-r.top)/(innerHeight*.8)),s=d.querySelector('.scroll');d.style.setProperty('--p',p.toFixed(4));if(!d.held&&s.scrollWidth>s.clientWidth)s.scrollLeft=(s.scrollWidth-s.clientWidth)*p}}
};
let wait=0;addEventListener('scroll',()=>{if(!wait){wait=1;requestAnimationFrame(()=>{wait=0;go()})}},{passive:true});addEventListener('resize',go);go();
/* 狭い画面では再生位置に合わせて図を送る。触ったあとは本人に任せる */
for(const d of daws)for(const t of['pointerdown','wheel','keydown'])d.querySelector('.scroll').addEventListener(t,()=>d.held=1,{passive:true});
for(const d of daws)for(const b of $$('button',d))b.addEventListener('click',()=>{d.dataset.mode=b.dataset.m;$$('button',d).forEach(x=>x.setAttribute('aria-pressed',x===b));once('daw_toggle')});

/* 定位の図 */
if($('voice')){
  const f=document.querySelector('.pan'),v=$('voice'),px=$('px'),pz=$('pz'),cv=$('panc'),g=cv.getContext('2d');let cx=+px.value,cz=+pz.value,raf=0,hold=0,t=0,last=0,see=0;
  const mean=(x,z)=>z>70?(Math.abs(x)<25?'目の前で呼びかけられている':'耳打ちをされている'):z>35?'同じ部屋で話しかけられている':'離れた場所から呼ばれている';
  const paint=()=>{const W=f.clientWidth,H=f.clientHeight,d=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const x=W/2+cx/100*W*.34,y=H*(.24+.38*cz/100),n=cz/100;g.strokeStyle='#fff';g.lineWidth=1.1;
    for(let i=0;i<16;i++){const r=((i/16)+t*.06)%1;g.globalAlpha=(1-r)*Math.min(1,r*8)*(.12+.55*n);g.beginPath();g.ellipse(x,y,20+r*W*(.12+.34*n),14+r*H*(.16+.5*n),0,0,7);g.stroke()}
    const s=.42+1.15*n*n+.15*n;v.style.fontSize=`${Math.max(15,Math.min(Math.min(W*.085,62)*s,(W-44)/7.6))}px`;v.style.opacity=.55+.45*n;const w=v.offsetWidth/2;v.style.transform=`translate(-50%,-50%) translate(${cl(x,w,W-w)-W/2}px,${y-H/2}px)`};
  const tick=n=>{if(!see){raf=0;return}const dt=last?Math.min(50,n-last)/1000:0;last=n;if(!still.matches)t+=dt;const k=still.matches?1:1-Math.exp(-dt*9);cx+=(px.value-cx)*k;cz+=(pz.value-cz)*k;paint();raf=requestAnimationFrame(tick)};
  const say=()=>{const x=+px.value,z=+pz.value;$('ptxt').textContent=`${Math.abs(x)<15?'正面':x<0?'左':'右'}の、${z>70?'すぐ近く':z>35?'少し離れた所':'遠く'}`;$('pmean').textContent=mean(x,z)};
  for(const i of[px,pz])i.addEventListener('input',()=>{say();once('pan_demo')});
  v.addEventListener('pointerdown',e=>{hold=1;v.setPointerCapture(e.pointerId)});
  v.addEventListener('pointermove',e=>{if(!hold)return;const r=f.getBoundingClientRect();px.value=((e.clientX-r.left)/r.width-.5)/.34*100;pz.value=((e.clientY-r.top)/r.height-.24)/.38*100;say();once('pan_demo')});
  for(const n of['pointerup','pointercancel'])v.addEventListener(n,()=>hold=0);
  new IntersectionObserver(e=>{see=e.at(-1).isIntersecting;if(see&&!raf){last=0;raf=requestAnimationFrame(tick)}}).observe(f);say();paint();
}

/* 料金シミュレーター */
const yen=n=>n.toLocaleString('ja-JP'),len=s=>{const m=Math.floor(s/60),r=s%60;return`${m}分${r?r+'秒':''}`};
const quote=tr=>{const s=tr.reduce((a,t)=>a+t[0]*60+t[1],0),raw=Math.round(s*500/60),ex=s?Math.max(5000,raw):0;return{s,raw,ex,inc:Math.round(ex*11/10),n:tr.filter(t=>t[0]||t[1]).length}};
if($('tracks')){
  let tr=box.get().tracks||[[30,0]],shown=0,an=0;const T=$('tracks');
  const roll=(to)=>{cancelAnimationFrame(an);const from=shown,s=performance.now();const st=n=>{const k=still.matches?1:cl((n-s)/450),e=1-Math.pow(1-k,3);shown=Math.round(from+(to-from)*e);$('yen').textContent=yen(shown);if(k<1)an=requestAnimationFrame(st)};st(s);an=requestAnimationFrame(st)};
  const calc=()=>{const q=quote(tr);$('tlen').textContent=len(q.s)+(q.n>1?`（${q.n}音源）`:'');roll(q.ex);$('inc').textContent=yen(q.inc);
    $('why').textContent=!q.s?'音源の長さを入れてください。':q.raw<5000?`計算上は${yen(q.raw)}円のため、最低ご依頼料金を適用しています。`:`${len(q.s)} × 1分500円`;box.set({tracks:tr})};
  const draw=()=>{T.replaceChildren(...tr.map((t,i)=>{const d=document.createElement('div');d.className='tr';
    d.innerHTML=`<b>音源${i+1}</b><label>分<input id="tm${i}" type="number" inputmode="numeric" min="0" max="999"></label><label>秒<input id="ts${i}" type="number" inputmode="numeric" min="0" max="59"></label><button type="button" aria-label="音源${i+1}を削除">削除</button>`;
    $$('input',d).forEach((n,k)=>{n.value=t[k]||(k?'0':'');n.addEventListener('input',()=>{tr[i][k]=cl(Math.floor(+n.value)||0,0,k?59:999);calc();once('simulator_use')});n.addEventListener('blur',()=>{n.value=tr[i][k]})});
    const x=d.querySelector('button');x.hidden=tr.length<2;x.addEventListener('click',()=>{tr.splice(i,1);draw();calc();$(`tm${Math.min(i,tr.length-1)}`).focus()});return d}))};
  $('add').addEventListener('click',()=>{tr.push([0,0]);draw();calc();$(`tm${tr.length-1}`).focus();once('simulator_use')});
  $('take').addEventListener('click',()=>{if(quote(tr).s)box.set({sim:tr})});
  draw();calc();
}

/* メール欄：assets/contact.js にアドレスがあるときだけ出す */
const MAIL=window.CONTACT_MAIL||'';
for(const e of $$('.mail'))e.hidden=!MAIL;
for(const a of $$('a.addr')){a.textContent=MAIL;if(MAIL)a.href='mailto:'+MAIL}

/* 相談フォーム（Web3Forms経由で届く） */
if($('f')){
  const F=$('f'),ids=['kind','yosan','who','re','fl','due','mat','sef','fmt','memo'],d=box.get(),say=(t,bad)=>{$('said').textContent=t;$('said').classList.toggle('bad',!!bad)};
  for(const i of ids)if(d[i])$(i).value=d[i];
  if(location.search.includes('kind=scenario')&&!d.kind)$('kind').value='シナリオ制作';
  let sim=d.sim;const show=()=>{const q=sim&&quote(sim);$('quote').hidden=!q;if(q){$('qt').textContent=`${len(q.s)}（${q.n}音源）、概算 ${yen(q.ex)}円（税別）／${yen(q.inc)}円（税込）`;if(!$('fl').value)$('fl').value=len(q.s)}};show();
  $('qx').addEventListener('click',()=>{if($('fl').value===len(quote(sim).s))$('fl').value='';sim=null;box.set({sim:null,fl:$('fl').value});show()});
  F.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');say('');box.set(Object.fromEntries(ids.map(i=>[i,$(i).value])))});
  F.addEventListener('submit',async e=>{e.preventDefault();
    const bad=['who','re','memo'].filter(i=>!$(i).value.trim()||!$(i).checkValidity());
    for(const i of bad)$(i).setAttribute('aria-invalid','true');
    if(bad.length){$(bad[0]).focus();return say(bad[0]=='re'&&$('re').value?'メールアドレスの形を確認してください。':'必須の欄を入力してください。',1)}
    if(!window.FORM_KEY)return say('送信の設定がまだ終わっていません。下のご連絡先をご利用ください。',1);
    const v=i=>$(i).value.trim()||'未定',b=$('go');b.disabled=true;b.textContent='送信しています';
    try{
      const q=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({
        access_key:window.FORM_KEY,subject:`制作の相談：${v('kind')}（${v('who')}）`,from_name:'StudioESC 相談フォーム',botcheck:$('pot').checked,
        name:v('who'),email:v('re'),'相談したいこと':v('kind'),'収録尺':v('fl'),...(sim?{'料金シミュレーター':$('qt').textContent,'音源の内訳':sim.map((t,i)=>`音源${i+1}：${len(t[0]*60+t[1])}`).join('、')}:{}),'希望納期':v('due'),'ご予算':v('yosan'),'台本・編集前データ':v('mat'),'SEの入れ方':v('sef'),'差分・納品形式':v('fmt'),message:v('memo')})});
      const o=await q.json();if(!q.ok||!o.success)throw 0;
      track('generate_lead',{with_simulator:sim?'yes':'no'});F.reset();sim=null;show();try{sessionStorage.removeItem('esc')}catch{}say('送信しました。いただいたメールアドレスへ返信します。');
    }catch{say('送信できませんでした。入力内容は残っています。時間をおいてもう一度送るか、下のご連絡先をご利用ください。',1)}
    b.disabled=false;b.textContent='相談を送る';
  });
}

/* サンプル音源：assets/samples.js に書いたときだけ再生欄が出る */
if($('samples')&&window.SAMPLES?.length){$('sw').hidden=false;
  $('samples').replaceChildren(...SAMPLES.map(s=>{const r=document.createElement('div'),h=document.createElement('h3'),b=document.createElement('div'),p=document.createElement('p'),a=document.createElement('audio');
    h.textContent=s.title;p.textContent=s.text||'';a.controls=true;a.preload='none';a.src=s.file;a.addEventListener('play',()=>track('sample_play'));b.append(p,a);r.append(h,b);return r}));
}
}

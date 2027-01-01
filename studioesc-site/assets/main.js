{
const $=i=>document.getElementById(i),cl=x=>Math.min(1,Math.max(0,x)),hd=document.querySelector('header'),story=document.querySelector('.story');
document.documentElement.classList.add('js');
const head=()=>hd.classList.toggle('on',scrollY>(story?story.offsetHeight-80:30));

/* 下層ページなど、形が決まっている線 */
for(const c of document.querySelectorAll('canvas[data-state]'))new Lines(c,+c.dataset.state);

/* トップのスクロール演出 */
if(story){
  const L=new Lines($('art')),caps=[...story.querySelectorAll('.cap')],bar=story.querySelector('.bar i');
  const go=()=>{const k=cl(-story.getBoundingClientRect().top/(story.offsetHeight-innerHeight)),p=k*4.45;L.q=p;bar.style.transform=`scaleX(${k})`;
    caps.forEach((e,i)=>{const a=i?cl((p-i+.2)/.25):1,b=i<4?1-cl((p-i-.5)/.18):1,o=a*b;e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';
      e.firstElementChild.style.clipPath=a<1?`inset(-10% ${(1-a)*100}% -20% 0)`:'none'})};
  addEventListener('scroll',go,{passive:true});addEventListener('resize',go);go();
}
addEventListener('scroll',head,{passive:true});head();

/* 入力途中の内容を、同じタブの中だけで引き継ぐ */
const box={get(){try{return JSON.parse(sessionStorage.getItem('esc')||'{}')}catch{return{}}},set(o){try{sessionStorage.setItem('esc',JSON.stringify({...this.get(),...o}))}catch{}}};
const track=n=>window.gtag?.('event',n);

/* 料金計算 */
if($('len')){
  const d=box.get();if(d.fl)$('len').value=d.fl;
  const f=()=>{const m=+$('len').value,r=500;$('mins').textContent=m;$('yen').textContent=(m*r).toLocaleString('ja-JP');$('sum').textContent=`${m}分 × ${r}円`};
  const save=()=>{f();box.set({fl:$('len').value})};
  $('len').addEventListener('input',save);f();
}

/* メール欄：assets/contact.js にアドレスがあるときだけ出す */
const MAIL=window.CONTACT_MAIL||'',live=/studio-esc\.com$/.test(location.hostname);
/* 未入力のとき、公開サイトでは隠し、確認用の画面では入る位置だけを見せる */
for(const e of document.querySelectorAll('.mail'))e.hidden=!MAIL&&live;
for(const a of document.querySelectorAll('a.addr')){a.textContent=MAIL||'ここにメールアドレスが入ります';if(MAIL)a.href='mailto:'+MAIL}

/* 相談フォーム：Web3Forms経由で届く。入力途中の内容は同じタブの中だけに残す */
if($('f')){
  const F=$('f'),ids=['kind','yosan','who','re','fl','due','mat','sef','fmt','memo'],d=box.get(),say=(t,bad)=>{$('said').textContent=t;$('said').classList.toggle('bad',!!bad)};
  for(const i of ids)if(d[i])$(i).value=d[i];
  F.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');say('');box.set(Object.fromEntries(ids.map(i=>[i,$(i).value])))});
  F.addEventListener('submit',async e=>{e.preventDefault();
    const bad=['who','re','memo'].filter(i=>!$(i).value.trim()||!$(i).checkValidity());
    for(const i of bad)$(i).setAttribute('aria-invalid','true');
    if(bad.length){$(bad[0]).focus();return say(bad[0]=='re'&&$('re').value?'メールアドレスの形を確認してください。':'必須の欄を入力してください。',1)}
    if(!window.FORM_KEY)return say('送信の設定がまだ終わっていません。下のご連絡先をご利用ください。',1);
    const v=i=>$(i).value.trim()||'未定',b=$('go');b.disabled=true;b.textContent='送信しています';
    try{
      const q=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({
        access_key:window.FORM_KEY,subject:`制作の相談：${v('kind')}（${v('who')}）`,from_name:'StudioEsc 相談フォーム',botcheck:$('pot').checked,
        name:v('who'),email:v('re'),'相談したいこと':v('kind'),'収録尺（分）':v('fl'),'希望納期':v('due'),'ご予算':v('yosan'),'台本・編集前データ':v('mat'),'SEの入れ方':v('sef'),'差分・納品形式':v('fmt'),message:v('memo')})});
      const o=await q.json();if(!q.ok||!o.success)throw 0;
      track('generate_lead');F.reset();try{sessionStorage.removeItem('esc')}catch{}say('送信しました。いただいたメールアドレスへ返信します。');
    }catch{say('送信できませんでした。入力内容は残っています。時間をおいてもう一度送るか、下のご連絡先をご利用ください。',1)}
    b.disabled=false;b.textContent='相談を送る';
  });
}

/* サンプル音源：assets/samples.js に書くと再生欄が出る */
if($('samples')&&window.SAMPLES?.length){
  $('samples').replaceChildren(...SAMPLES.map(s=>{const r=document.createElement('div'),h=document.createElement('h3'),b=document.createElement('div'),p=document.createElement('p'),a=document.createElement('audio');
    h.textContent=s.title;p.textContent=s.text||'';a.controls=true;a.preload='none';a.src=s.file;a.addEventListener('play',()=>track('sample_play'));b.append(p,a);r.append(h,b);return r}));
}
}

/* サイトを組み立てる。使い方： node site-src/build.mjs
   文章はこのファイル、FAQは faq.json、実績は works.json、記事は column/*.md にある。出力先は studioesc-site/ */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.join(here,'../studioesc-site');
const U='https://studio-esc.com',N='StudioESC',XU='https://x.com/nokonoko_lolu',X=`<a href="${XU}">@nokonoko_lolu</a>`;
const read=f=>fs.readFileSync(path.join(here,f),'utf8'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const faq=JSON.parse(read('faq.json')),works=JSON.parse(read('works.json'));
for(const w of works)if(w.permission!==true)throw Error(`公開許可（permission: true）がない実績です：${w.title}`);

/* ---- 共通 ---- */
const org={'@type':'Organization','@id':U+'/#org',name:N,alternateName:'StudioEsc',url:U+'/',image:U+'/assets/og.png',description:'ASMR・音声作品の編集、音響演出、シナリオ制作、企画・ディレクションを行うクリエイティブスタジオ',sameAs:[XU]};
const offer={'@type':'Offer',url:U+'/price',priceCurrency:'JPY',price:500,priceSpecification:{'@type':'UnitPriceSpecification',price:500,priceCurrency:'JPY',valueAddedTaxIncluded:false,unitText:'収録尺1分'},eligibleTransactionVolume:{'@type':'PriceSpecification',minPrice:5000,priceCurrency:'JPY',valueAddedTaxIncluded:false}};
const service=(name,description,url,o)=>({'@type':'Service',name,description,url:U+url,serviceType:name,provider:{'@id':U+'/#org'},...(o?{offers:offer}:{})});
const NAV=[['/service','音声編集'],['/sound-design','音響演出'],['/price','料金'],['/flow','流れ'],['/faq','FAQ'],['/contact','相談']];
const FOOT=[['サービス',[['/service','音声編集'],['/asmr','ASMR・同人音声'],['/voice-drama','ボイスドラマ'],['/narration','ナレーション・動画'],['/sound-design','音響演出・SE'],['/scenario','シナリオ・企画']]],['ご依頼',[['/price','料金シミュレーター'],['/flow','制作の流れ'],['/faq','よくある質問'],['/contact','ご相談']]],[N,[['/about','スタジオについて'],['/works','制作実績'],['/column','コラム'],['/se','効果音素材'],['/privacy','プライバシーポリシー']]]];
const pages=[];
function page(url,{title,desc,body,crumb,ld=[],noindex,head='',call=true,scripts='',type='website'}){
  const name=crumb?.at(-1),trail=crumb?[['ホーム','/'],...crumb.slice(0,-1),[name,url]]:null;
  if(trail)ld=[...ld,{'@type':'BreadcrumbList',itemListElement:trail.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:U+u}))}];
  const bc=trail?`<nav class="bc" aria-label="現在位置"><ol>${trail.map(([n,u],i)=>`<li>${i<trail.length-1?`<a href="${u}">${n}</a>`:`<span aria-current="page">${n}</span>`}</li>`).join('')}</ol></nav>`:'';
  const html=`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head}<title>${title}</title>
<meta name="description" content="${desc}">
${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${U+url}">`}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${N}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${U+url}"><meta property="og:image" content="${U}/assets/og.png"><meta property="og:locale" content="ja_JP"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050505">
<link rel="preload" href="/assets/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;800&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;800&display=swap"></noscript>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/ga.js"></script>
${ld.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c')}</script>`:''}
</head>
<body${url==='/contact'?' class="nobar"':''}>
<a class="skip" href="#main">本文へ移動</a>
<header><a class="brand" href="/">${N}</a><nav aria-label="メイン">${NAV.map(([u,n])=>`<a href="${u}"${u===url?' aria-current="page"':''}>${n}</a>`).join('')}</nav></header>
<main id="main">
${body.replace('<!--bc-->',bc)}
${call?`<section class="call"><canvas data-state="4" aria-hidden="true"></canvas><div><h2>まだ決まっていなくて、<br>大丈夫です。</h2><p>編集内容や演出の方向性が決まる前でも、ご相談いただけます。</p><div class="acts"><a class="btn w" href="/contact" data-cta="footer">制作の相談をする</a><a class="btn" href="/price#simulator" data-cta="footer_sim">料金を計算する</a></div></div></section>`:''}
</main>
<footer><div class="fm"><div><a class="brand" href="/">${N}</a><p>演出から考える、音声編集スタジオ</p></div>${FOOT.map(([h,l])=>`<div><h2>${h}</h2><ul>${l.map(([u,n])=>`<li><a href="${u}">${n}</a></li>`).join('')}</ul></div>`).join('')}<div><h2>連絡先</h2><ul><li><a href="/contact">相談フォーム</a></li><li>Discord：koodain17727</li><li><a href="${XU}">X：@nokonoko_lolu</a></li></ul></div></div><small>© ${N}</small></footer>
<div class="dock"><a href="/price#simulator" data-cta="dock_sim">料金を計算</a><a href="/contact" data-cta="dock">相談する</a></div>
<script src="/assets/lines.js" defer></script>
${scripts}<script src="/assets/main.js" defer></script>
</body>
</html>
`;
  const f=path.join(out,url==='/'?'index.html':url.slice(1)+'.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);
  pages.push({url,noindex});
}
const top=(s,h,p)=>`<div class="top"><canvas data-state="${s}" aria-hidden="true"></canvas><!--bc--><h1>${h}</h1><p>${p}</p></div>`;
const row=(h,p)=>`<div><h3>${h}</h3><p>${p}</p></div>`;
const rows=(...a)=>`<div class="rows">${a.map(x=>row(...x)).join('')}</div>`;
const sec=(h,b,c='')=>`<section class="s ${c}"><h2>${h}</h2>${b}</section>`;
const two=(h,b,c='')=>`<section class="s two ${c}"><h2>${h}</h2><div>${b}</div></section>`;
const more=l=>`<section class="s next"><h2>あわせて読む</h2><ul>${l.map(([u,n,p])=>`<li><a href="${u}"><strong>${n}</strong><span>${p}</span></a></li>`).join('')}</ul></section>`;
const qa=l=>`<div class="faq">${l.map(([,q,a])=>`<details><summary><h3>${q}</h3></summary><div><p>${a.replace(/\n/g,'</p><p>')}</p></div></details>`).join('')}</div>`;
const pick=(...k)=>k.map(w=>faq.find(f=>f[1].includes(w))??(()=>{throw Error('FAQなし:'+w)})());
const terms=`<dl class="terms"><div><dt>基本料金</dt><dd>収録尺1分あたり500円（税別）</dd></div><div><dt>最低ご依頼料金</dt><dd>5,000円（税別）</dd></div><div><dt>収録尺の数え方</dt><dd>ご提出いただいた全音源の総再生時間。複数ある場合は合算します</dd></div><div><dt>通常納期</dt><dd>作業着手から2〜3週間程度</dd></div><div><dt>修正</dt><dd>2回まで無料。3回目以降は作業工数に応じてお見積もり。当方の編集ミスは回数に含みません</dd></div><div><dt>納品形式</dt><dd>WAV、MP3など、ご希望に対応</dd></div><div><dt>お支払い期限</dt><dd>初回は納品した月の月末、2回目以降は納品した月の翌月末</dd></div><div><dt>キャンセル</dt><dd>作業着手後はお受けできません</dd></div><div><dt>クレジット表記・実績公開</dt><dd>どちらも任意です</dd></div></dl>`;
const FLOW=[['お問い合わせ','作品の概要や、困っていることをお送りください。決まっていない項目があっても構いません。','ご依頼者さま'],['ヒアリング・お見積もり','作品の意図、必要な作業、納期を伺い、お見積もりをお伝えします。','ご一緒に'],['素材の受領・作業着手','台本と収録音源をお預かりし、作業に入ります。着手後のキャンセルはお受けできません。','ご一緒に'],['音声編集・音響演出','整音、ノイズ処理、カット、SEの配置を進めます。追加したい音があれば、ここでご提案します。',N],['ご確認・修正','仕上がりをご確認いただきます。修正は2回まで無料です。','ご一緒に'],['納品','ご希望の形式と差分で、データをお渡しします。',N]];
const flow=`<ol class="flow">${FLOW.map(([h,p,w],i)=>`<li style="--i:${i}"><span class="who">${w}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;
/* DAWの図解：[トラック名, [[開始%,終了%,ラベル]], 提案か] */
const DAW=[['声',[[40,54,'ただいま。'],[74,97,'まだ起きてたの？']],0],['鍵・ドア',[[3,15,'鍵が回る'],[17,30,'静かに閉まる']],1],['足音',[[28,41,'廊下を近づく']],1],['衣擦れ',[[57,71,'上着を脱ぐ']],1]];
const daw=`<div class="daw" data-mode="add"><div class="dh"><p>台本：<b>「ただいま。……まだ起きてたの？」</b></p><div role="group" aria-label="表示の切り替え"><button type="button" data-m="script" aria-pressed="false">台本どおり</button><button type="button" data-m="add" aria-pressed="true">提案を加える</button></div></div><div class="scroll" tabindex="0" role="region" aria-label="音の配置を表した図"><div class="lanes">${DAW.map(([n,c,p])=>`<div class="lane${p?' sug':''}"><b>${n}</b><div>${c.map(([a,z,l])=>`<span style="left:${a}%;width:${z-a}%">${l}</span>`).join('')}</div></div>`).join('')}<div class="lane sug auto"><b>声の距離</b><div><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34H40C56 34 62 30 74 8H100" vector-effect="non-scaling-stroke"/></svg><em style="left:41%">離れた玄関から</em><em class="n" style="left:78%">すぐ隣へ</em></div></div><i class="ph" aria-hidden="true"></i></div></div><p class="m">演出の考え方を示した図で、音は出ません。追加するSEは、ご相談のうえで入れます。</p></div>`;

/* ---- トップ ---- */
page('/',{title:`ASMR・音声作品の編集と音響演出の依頼｜${N}`,desc:'StudioESCは、ASMR、同人音声、ボイスドラマ、ナレーションなどの音声編集と音響演出を行うスタジオです。収録尺1分500円（税別）、最低5,000円（税別）。台本や企画からのご相談も承ります。',
head:'<meta name="google-site-verification" content="-7U-pV3l6Q99Jt-dn2xTi784NRgF-VpoWcI3J1WT1zM">\n',
ld:[org,{'@type':'WebSite','@id':U+'/#site',name:N,alternateName:'StudioEsc',url:U+'/',inLanguage:'ja',publisher:{'@id':U+'/#org'}},service('音声編集・音響演出','ASMR、同人音声、ボイスドラマ、ナレーション、動画音声の編集と音響演出','/service',1)],
body:`<div class="story"><div class="stage"><canvas id="art" aria-hidden="true"></canvas>
<div class="cap hero"><h1><span class="en" lang="en">No Escape.<br>Just Immersion.</span><span class="lead">演出から考える、音声編集スタジオ</span></h1><p>ASMR、同人音声、ボイスドラマからナレーションまで。収録尺1分500円（税別）、作業着手から2〜3週間程度でお届けします。</p><div class="acts"><a class="btn w" href="/contact" data-cta="hero">制作の相談をする</a><a class="btn" href="/price#simulator" data-cta="hero_sim">料金を計算する</a></div></div>
<div class="cap"><h2>録った音には、<br>雑音が混じる。</h2><p>空調、機材、リップノイズ。囁きが小さいほど、雑音は目立ちます。</p></div>
<div class="cap"><h2>消して、整える。</h2><p>雑音を取り除き、囁きも地声も聴きやすい大きさと質感にそろえます。</p></div>
<div class="cap"><h2>台本にない音も、<br>提案する。</h2><p>場面に必要だと感じたSEは、ご相談のうえで入れます。</p></div>
<div class="cap end"><h2>気づけば、<br>もう中にいる。</h2></div>
<div class="bar" aria-hidden="true"><i></i></div></div></div>
<section class="s say"><p><span>${N}は、ASMRや音声作品の</span><span>編集・音響演出を行うスタジオです。</span><span>台本の意図を読み、</span><span>場面に足りない音まで考えます。</span></p></section>
<section class="s"><div class="two z"><h2>台本の行間にある音を、提案する。</h2><div><p>シナリオ制作とディレクションも手がけてきました。だから台本を、作り手の目で読みます。</p><p>「ここに音があると、もっと伝わる」と感じた場面では、台本にないSEもご提案します。入れるかどうかは、ご相談のうえで決めます。</p></div></div>${daw}<div class="acts"><a class="btn" href="/sound-design">音響演出の考え方を見る</a></div></section>
<section class="s svc"><h2>体験全体を設計する。</h2><article class="big"><h3><a href="/service">音響編集</a></h3><div><p class="l">聴き手が、雑音にも音量にも気を取られず、物語だけを追える音にします。</p><ul><li>整音・ノイズ処理・カット</li><li>音量と音質の調整</li><li>効果音の選定と配置</li><li>定位、距離感、空間の表現</li><li>納品データの作成</li></ul><p>収録尺1分500円（税別）。音声編集だけのご依頼も承ります。</p></div></article><div class="pair"><article><h3><a href="/scenario">シナリオライティング</a></h3><p>聴こえ方まで考えて、台本を書きます。構成、世界観の設計、台本制作。</p></article><article><h3><a href="/scenario#direction">企画・ディレクション</a></h3><p>作品の核になる体験を決め、音と物語が噛み合う形に組み立てます。</p></article></div></section>
<section class="s"><h2>ジャンルを問わず、承ります。</h2><ul class="gen"><li><a href="/asmr"><b>ASMR・バイノーラル</b><span>囁き、耳かき、添い寝。近い音ほど丁寧に</span></a></li><li><a href="/asmr#doujin"><b>同人音声・成人向け</b><span>差分や納品形式もまとめて対応</span></a></li><li><a href="/voice-drama"><b>シチュエーションボイス・ボイスドラマ</b><span>場面と距離が見える音に</span></a></li><li><a href="/narration"><b>ナレーション・動画音声</b><span>言葉がまっすぐ届く音に</span></a></li></ul></section>
<section class="s inv"><h2>収録尺1分あたり</h2><div class="price"><p class="num">500<small>円（税別）</small></p><div><p>初回も2回目以降も、同じ料金です。最低ご依頼料金は5,000円（税別）。整音、ノイズ処理、カット、SE演出、納品データの作成を含みます。</p><dl><div><dt>納期</dt><dd>着手から2〜3週間程度</dd></div><div><dt>修正</dt><dd>2回まで無料</dd></div></dl><div class="acts"><a class="btn w" href="/price#simulator" data-cta="home_price">料金を計算する</a></div></div></div></section>
<section class="s"><div class="two z"><h2>初めての方も、<br>この順番で進みます。</h2><p>ご依頼から納品まで、6つの工程です。</p></div>${flow}<div class="acts"><a class="btn" href="/flow">準備するものを見る</a></div></section>
<section class="s two"><h2>よくある質問</h2><div>${qa(pick('初めて','効果音や','収録素材','修正には'))}<div class="acts"><a class="btn" href="/faq">質問をすべて見る</a></div></div></section>
<section class="s two"><h2>音は、ただの素材ではありません。</h2><div class="about"><p>空気を作り、距離を変え、感情の流れを支配するための設計要素です。</p><p>${N}は、音響編集・シナリオ・企画構成を横断しながら、触れた人が気づけば深く入り込んでいるような体験を目指して制作しています。</p><p><a href="/about">スタジオについて</a></p></div></section>`});

/* ---- サービス ---- */
const sv=[['/asmr','ASMR・同人音声の編集','囁きやバイノーラルの扱い方'],['/voice-drama','ボイスドラマの編集','場面と距離の作り方'],['/narration','ナレーション・動画音声の編集','言葉を届けるための整音'],['/sound-design','音響演出・SE','台本にない音の提案'],['/scenario','シナリオ・企画','台本や企画からのご相談']],nx=(...u)=>more([...sv,['/price','料金シミュレーター','音源ごとの長さから概算を出す'],['/flow','制作の流れ','準備するものと進み方']].filter(x=>u.includes(x[0])));
page('/service',{crumb:['音声編集'],title:`音声編集の依頼｜整音・ノイズ除去・カット・SE演出｜${N}`,desc:'整音、ノイズ除去、カット編集、SE演出、納品データ作成まで、音声編集をまとめて依頼できます。収録尺1分500円（税別）。収録環境や音声形式に原則として制限はありません。',
ld:[service('音声編集','整音、ノイズ処理、カット編集、音量・音質調整、効果音の配置、納品データ作成','/service',1)],
body:top(2,'音声編集','聴き手が雑音にも音量にも気を取られず、作品だけを追える音に仕上げます。')+`<section class="s"><div class="two z"><h2>収録したままの音が、作品になるまで。</h2><p>工程を選ぶと、線の形が変わります。音の変化を線で表したイメージ図です。</p></div><div class="proc"><canvas id="proc" aria-hidden="true"></canvas><div role="group" aria-label="工程"><button type="button" data-p="1" aria-pressed="true">収録したまま</button><button type="button" data-p="2" aria-pressed="false">雑音を消し、整える</button><button type="button" data-p="3" aria-pressed="false">左右と距離をつける</button></div></div></section>`
+sec('作業と、その効果',rows(['整音','声の大きさと質感をそろえます。囁きから地声に変わっても、聴き手が音量を触らずに済む状態を目指します。'],['ノイズ処理','空調や機材の音、リップノイズ、クリック音を取り除きます。静かな場面で、作品の世界から引き戻されなくなります。'],['カット編集','言い直しや不要な間を整理します。演技に必要な間は残し、台本の流れが途切れないようにつなぎます。'],['SE演出','台本の指定に沿って効果音を選び、置きます。指定がない場面でも、必要だと感じた音はご提案し、ご相談のうえで入れます。'],['定位・距離・空間','声や音が、どこから、どのくらいの近さで聴こえるかを作ります。部屋の広さや、外との境目も音で表します。'],['納品データ作成','WAV、MP3など、ご希望の形式で書き出します。SEあり・なしなどの差分にも対応します。']))
+two('難しい素材も、まずお見せください。','<p>収録環境や音声形式に、原則として制限はありません。スマートフォンで録った音源でも構いません。</p><p>ただし、素材の状態によって、できる演出や仕上がりは変わります。音割れや強い反響のように、後から完全には戻せないものもあります。難しい場合は、その理由もお伝えします。</p>')
+two('制作環境','<p>Pro ToolsとRX11を中心に、案件に応じて必要な環境で作業します。</p>')+nx('/asmr','/voice-drama','/narration','/price')});

page('/asmr',{crumb:[['音声編集','/service'],'ASMR・同人音声'],title:`ASMR・同人音声の編集を依頼｜バイノーラル対応｜${N}`,desc:'ASMR、バイノーラル、同人音声、成人向け音声作品の編集を外注できます。囁きを残したノイズ処理、耳もとの定位、SEの提案、差分の書き出しまで。収録尺1分500円（税別）。',
ld:[service('ASMR・同人音声の編集','ASMR、バイノーラル音声、同人音声作品、成人向け音声作品の編集と音響演出','/asmr',1)],
body:top(3,'ASMR・同人音声の編集','近くで聴かれる音ほど、小さな違和感が目立ちます。囁きと息づかいを残しながら仕上げます。')+sec('ASMRの編集で、気をつけていること',rows(['消しすぎない','囁きは、雑音と近い成分をたくさん含みます。強く処理すると、息の気配まで消えて平たい声になります。雑音の種類ごとに分けて、必要な分だけ処理します。'],['左右を崩さない','バイノーラル音声は、左右の耳に届くわずかな差で位置を感じさせます。片側だけを大きく加工すると位置がずれるため、左右の関係を確かめながら整えます。'],['急に驚かせない','リラックスして聴いている人にとって、突然の大きな音は負担です。場面のつながりと、音量の差を通して確認します。'],['近さに意味を持たせる','ずっと耳もとにいると、近さに慣れてしまいます。離れる場面があるから、近づいた瞬間が効きます。']))
+`<section class="s two" id="doujin"><h2>同人音声・成人向け作品も承ります。</h2><div><p>サークルの方、個人で初めて制作する方、どちらもご依頼いただけます。成人向け音声作品にも対応しています。</p><p>SEあり・なしの差分や、WAV・MP3などの納品形式は、ご依頼時にお伝えください。クレジット表記と、制作実績としての公開は任意です。公開を希望されない作品は掲載しません。</p></div></section>`
+two('費用の例',`<p>料金は、ご提出いただいた音源の総再生時間で決まります。</p><ul class="ex"><li><span>30分の音源を1本</span><b>15,000円（税別）</b></li><li><span>25分と20分の音源を2本</span><b>22,500円（税別）</b></li><li><span>6分の音源を1本（最低ご依頼料金）</span><b>5,000円（税別）</b></li></ul><div class="acts"><a class="btn" href="/price#simulator" data-cta="asmr_sim">自分の音源で計算する</a></div>`)
+two('よくある質問',qa(pick('短い','効果音や','制作実績として')))+nx('/sound-design','/voice-drama','/scenario','/flow')});

page('/voice-drama',{crumb:[['音声編集','/service'],'ボイスドラマ'],title:`ボイスドラマ・シチュエーションボイスの編集｜${N}`,desc:'ボイスドラマ、シチュエーションボイスの音声編集と音響演出。複数の声の音量と質感をそろえ、足音や部屋の響きで場面を見せます。台本からのご相談も可能です。収録尺1分500円（税別）。',
ld:[service('ボイスドラマ・シチュエーションボイスの編集','複数話者の整音、場面転換、効果音と空間の演出','/voice-drama',1)],
body:top(2,'ボイスドラマ・<wbr>シチュエーションボイスの編集','映像がないから、場所も距離も、音で伝えます。')+sec('場面が見える音にする',rows(['声をそろえる','出演者ごとに収録環境が違うと、同じ部屋にいるように聴こえません。音量、質感、響きを近づけて、会話として成り立たせます。'],['居場所を決める','誰がどこに立ち、どちらを向いて話しているか。台本から位置関係を読み取り、左右と距離に置き換えます。'],['場面を切り替える','扉、外の空気、急な静けさ。説明のセリフがなくても、場所や時間が変わったと分かる音を考えます。'],['間を残す','沈黙も演技の一部です。詰めるべき間と、残すべき間を、セリフの意味から判断します。']))
+`<section class="s"><h2>たとえば、帰宅の場面。</h2>${daw}</section>`
+two('収録素材の数え方',`<p>出演者ごとに音源が分かれている場合は、それぞれの再生時間を足した総尺が料金の基準になります。20分の音源が2人分なら、合計40分で20,000円（税別）です。</p><div class="acts"><a class="btn" href="/price#simulator" data-cta="drama_sim">料金を計算する</a></div>`)
+two('よくある質問',qa(pick('収録尺は','収録素材','修正には')))+nx('/sound-design','/scenario','/asmr','/flow')});

page('/narration',{crumb:[['音声編集','/service'],'ナレーション・動画音声'],title:`ナレーション・動画の音声編集｜ノイズ除去の依頼｜${N}`,desc:'ナレーション、動画音声の編集とノイズ除去を依頼できます。言い直しのカット、音量調整、聴き取りやすい整音まで。収録尺1分500円（税別）、最低5,000円（税別）。',
ld:[service('ナレーション・動画の音声編集','ナレーションと動画音声のノイズ除去、カット、音量と音質の調整','/narration',1)],
body:top(2,'ナレーション・<wbr>動画音声の編集','内容に集中できるように、言葉のまわりを片づけます。')+sec('こんなときに',rows(['部屋の音が入っている','空調、パソコン、外の音。声の聴き取りやすさを保ちながら、気になる音を抑えます。'],['言い直しや間が多い','言い直しと不要な間を取り除き、話の流れに合わせてつなぎます。'],['声の大きさがばらつく','録った日や場所が違う音源も、続けて聴いて違和感がない音量と質感に近づけます。'],['音だけが浮いている','動画の雰囲気に合う質感に整えます。必要があれば、効果音の追加もご提案します。']))
+two('個人の方も、企業の方も。',`<p>収録環境や音声形式に、原則として制限はありません。納品形式や、用途に合わせたご希望があれば、ご相談の際にお伝えください。</p><p>10分のナレーション音源1本なら、5,000円（税別）です。</p><div class="acts"><a class="btn" href="/price#simulator" data-cta="narration_sim">料金を計算する</a></div>`)
+two('よくある質問',qa(pick('納期は','収録素材','納品形式')))+nx('/service','/sound-design','/price','/flow')});

page('/sound-design',{crumb:['音響演出・SE'],title:`音声作品のSE演出・音響演出｜台本にない音も提案｜${N}`,desc:'音声作品の効果音選び、定位、距離感、空間表現まで任せられる音響演出。シナリオ制作とディレクションの経験から、台本にないSEもご提案し、ご相談のうえで入れます。',
ld:[service('音響演出・SE演出','効果音の選定と配置、定位・距離感・空間表現、追加演出の提案','/sound-design',1)],
body:top(3,'台本にない音も、<br>提案する。','効果音を並べるだけでなく、その場面で聴き手に何を感じてほしいかから考えます。')+`<section class="s"><div class="two z"><h2>同じセリフでも、置く場所で意味が変わる。</h2><p>文字をつかんで動かすか、下のつまみで位置を変えてみてください。声の位置と近さを、見た目で表した図です。音は出ません。</p></div><div class="pan"><canvas id="panc" aria-hidden="true"></canvas><span class="lr">左</span><span class="lr r">右</span><p id="voice">ねえ、起きてる？</p></div><div class="panc"><label>左右<input type="range" id="px" min="-100" max="100" value="58"></label><label>近さ<input type="range" id="pz" min="0" max="100" value="72"></label><p role="status"><b id="ptxt">右の、すぐ近く</b><span id="pmean"></span></p></div></section>`
+`<section class="s"><h2>1行の台本から、ここまで考える。</h2>${daw}</section>`
+sec('演出を決めるときの考え方',rows(['誰の耳で聴いているか','聴き手が主人公なのか、そばで見ているのか。立場が決まると、音の位置と大きさが決まります。'],['何を先に気づかせるか','足音が先か、声が先か。順番を変えるだけで、安心にも緊張にもなります。'],['鳴らさない音を決める','すべての動作に音をつけると、大事な音が埋もれます。足すことと同じくらい、引くことも考えます。'],['声を邪魔しない','演技の息づかいに効果音が重ならないように、置く位置と長さを調整します。']))
+two('勝手には、入れません。','<p>基本は、台本の指定に沿って進めます。追加したい音があるときは、理由と一緒にご提案し、ご相談のうえで入れます。指定どおりに仕上げたい場合は、そのようにお伝えください。</p>')+nx('/asmr','/voice-drama','/scenario','/price')});

page('/scenario',{crumb:['シナリオ・企画'],title:`音声作品の台本制作・企画・ディレクション｜${N}`,desc:'音声作品の台本制作、シナリオ構成、世界観設計、企画、ディレクションのご相談を承ります。音になったときの聴こえ方まで考えて設計します。料金は内容に応じた個別のお見積もりです。',
ld:[service('音声作品のシナリオ制作','台本制作、シナリオ構成、世界観設計','/scenario'),service('音声作品の企画・ディレクション','作品企画、体験設計、演出設計、制作構成','/scenario')],
body:top(0,'シナリオ・<wbr>企画・<wbr>ディレクション','編集の段階では間に合わないことがあります。だから、書く前から音を考えます。')+sec('シナリオライティング',rows(['台本制作','音だけで伝わるセリフと構成で書きます。説明に頼らず、状況が自然に分かる台本を目指します。'],['シナリオ構成','導入、山場、余韻。聴き手がどこで引き込まれ、どこで落ち着くかを、尺の中で組み立てます。'],['世界観設計','登場人物の関係、場所、時間。セリフに出ない設定まで決めておくと、音の選び方がぶれません。'],['音の演出を含めた執筆','距離の変化や効果音のきっかけを、台本の時点で組み込みます。']))
+`<section class="s" id="direction"><h2>企画・ディレクション</h2>${rows(['作品企画','誰に、どんな時間を届ける作品なのか。核になる体験を一緒に言葉にします。'],['体験設計','聴き始めから聴き終わりまで、感情がどう動くかを設計します。'],['演出設計','声の距離、音の密度、静けさの使い方を、作品全体で決めます。'],['制作構成','台本、収録、編集に必要なものを整理し、進め方を組み立てます。'])}</section>`
+two('料金は、個別にお見積もりします。',`<p>作品の長さや、どこから関わるかによって変わります。アイデアだけの段階でもご相談ください。音声編集とあわせたご依頼も、シナリオや企画だけのご依頼も承ります。</p><div class="acts"><a class="btn w" href="/contact?kind=scenario" data-cta="scenario">シナリオ・企画を相談する</a></div>`)+nx('/sound-design','/voice-drama','/service','/flow')});

/* ---- ご依頼 ---- */
page('/price',{crumb:['料金'],title:`音声編集の料金｜1分500円・料金シミュレーター｜${N}`,desc:'音声編集の料金は収録尺1分あたり500円（税別）、最低ご依頼料金5,000円（税別）。音源ごとの長さを入れると、税別・税込の概算がその場で分かります。修正2回まで無料。',
ld:[service('音声編集','収録尺1分あたり500円（税別）、最低ご依頼料金5,000円（税別）','/price',1)],
body:top(0,'収録尺1分、500円。','税別。最低ご依頼料金は5,000円（税別）です。初回も2回目以降も変わりません。')+`<section class="s" id="simulator"><h2>料金シミュレーター</h2><p class="m">ご提出いただく音源ごとに、長さを入れてください。</p><div class="sim"><div><div id="tracks"></div><button class="btn" type="button" id="add">音源を追加する</button></div><div class="res" aria-live="polite"><p>合計 <b id="tlen">30分</b></p><p class="num b"><span id="yen">15,000</span><small>円（税別）</small></p><p class="inc">税込 <b id="inc">16,500</b>円</p><p id="why">30分 × 500円</p><p class="m">概算です。正式な金額は、素材と内容を確認してお見積もりします。</p><div class="acts"><a class="btn w" href="/contact" id="take" data-cta="sim_result">この内容で相談する</a></div></div></div><noscript><p>料金は「音源の総再生時間（分）× 500円」です。5,000円に満たない場合は5,000円（税別）になります。</p></noscript></section>`
+two('料金に含むもの','<ul class="ul"><li>整音・音量と音質の調整</li><li>ノイズ処理</li><li>カット編集</li><li>SE演出（追加するSEのご提案も含む）</li><li>納品データの作成</li></ul><p>シナリオ制作、企画・ディレクションは、内容に応じて個別にお見積もりします。</p>')
+sec('ご依頼の条件',terms)+two('料金についての質問',qa(pick('収録尺は','短い','支払い期限','修正には')))});

page('/flow',{crumb:['制作の流れ'],title:`音声編集を依頼する流れと準備するもの｜${N}`,desc:'音声編集のお問い合わせから納品までの6つの工程と、準備していただくものをまとめました。初めて音声作品を作る方、方向性が決まっていない方もご相談いただけます。',
body:top(0,'制作の流れ','お問い合わせから納品まで、6つの工程で進みます。')+`<section class="s"><h2>ご依頼から納品まで</h2>${flow}</section>`
+sec('ご用意いただくもの',rows(['台本','最終版でなくても構いません。効果音や声の位置の指定があれば、書き込んでおいてください。'],['収録音源','ご自身で加工する前のデータがあれば、そちらもお送りください。'],['希望納期','通常は作業着手から2〜3週間程度です。公開日が決まっていれば、一緒にお伝えください。'],['差分と納品形式','SEあり・なし、WAV・MP3など、必要な組み合わせをお知らせください。'],['演出のご希望','参考になる作品や、避けたい表現があれば教えてください。未定でも問題ありません。'])+'<p class="m">全部そろっていなくても、ご相談いただけます。</p>')
+sec('ご依頼の条件',terms)+more([['/column/before-request','依頼する前に準備しておきたいこと','総尺の数え方と、納期の考え方'],['/price','料金シミュレーター','音源ごとの長さから概算を出す'],['/faq','よくある質問','料金、納期、修正、公開について']])});

const cats=[...new Set(faq.map(f=>f[0]))];
page('/faq',{crumb:['よくある質問'],title:`よくある質問｜音声編集の料金・納期・修正｜${N}`,desc:'音声編集の料金、収録尺の数え方、納期、修正回数、対応ジャンル、収録素材、支払い期限、キャンセル、クレジット表記など、ご依頼前によくいただく質問にお答えします。',
ld:[{'@type':'FAQPage',mainEntity:faq.map(([,q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a.replace(/\n/g,'')}}))}],
body:top(2,'よくある質問','ご依頼の前に、気になることをここで。')+cats.map(c=>two(c==='料金'?'料金とお支払い':c==='公開'?'クレジットと実績':c,qa(faq.filter(f=>f[0]===c)),'tight')).join('')});

page('/contact',{crumb:['ご相談'],call:false,title:`制作のご相談｜音声編集・音響演出・台本｜${N}`,desc:'ASMR、音声作品、ナレーションなどの音声編集、音響演出、シナリオ、企画のご相談はこちらのフォームから。方向性が決まっていない段階でもご相談いただけます。',scripts:'<script src="/assets/contact.js" defer></script>\n',
body:top(4,'ご相談','決まっているところまでで構いません。必須は3つだけです。')+`<section class="s"><form id="f" novalidate>
<div class="f quote" id="quote" hidden><p>料金シミュレーターの結果を添えて送ります</p><p><b id="qt"></b></p><button type="button" id="qx">結果を外す</button></div>
<label>お名前・会社名・サークル名<small>必須</small><input id="who" name="name" autocomplete="name" required></label>
<label>返信先メールアドレス<small>必須</small><input id="re" name="email" type="email" autocomplete="email" required></label>
<label class="f">ご相談の内容<small>必須</small><textarea id="memo" rows="6" required placeholder="作品の概要や、困っていることをお書きください"></textarea></label>
<label>相談したいこと<select id="kind"><option>音声編集</option><option>シナリオ制作</option><option>企画・ディレクション</option><option>まとめて相談したい</option><option>まだ決まっていない</option></select></label>
<label>収録尺<input id="fl" placeholder="30分、未定など"></label>
<details class="f opt"><summary>決まっていれば教えてください（任意）</summary><div class="og">
<label>希望納期<input id="due" placeholder="3月中旬ごろ"></label>
<label>ご予算<input id="yosan" placeholder="未定でも構いません"></label>
<label>台本・編集前データ<select id="mat"><option>未定</option><option>両方そろっている</option><option>台本のみある</option><option>編集前データのみある</option><option>これから用意する</option></select></label>
<label>SEの入れ方<select id="sef"><option>相談して決めたい</option><option>追加の提案もほしい</option><option>台本の指定どおりにしたい</option><option>SEは不要</option></select></label>
<label class="f">差分・納品形式<input id="fmt" placeholder="WAVとMP3、SEあり・なし"></label></div></details>
<input class="pot" type="checkbox" id="pot" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="f"><p class="m">送信した内容の扱いは<a href="/privacy">プライバシーポリシー</a>をご覧ください。</p><div class="acts" style="margin-top:20px"><button class="btn w" id="go">相談を送る</button></div><p id="said" role="status"></p></div></form></section>`
+`<section class="s two"><h2>フォーム以外のご連絡先</h2><div><div class="mail" hidden><a class="addr"></a></div>${rows(['Discord','koodain17727'],['X',X])}</div></section>`
+two('送信したあと','<p>内容を確認し、いただいたメールアドレスへ返信します。必要な作業と納期を伺ったうえで、お見積もりをお伝えします。</p><p><a href="/flow">制作の流れを見る</a></p>')});

/* ---- スタジオ ---- */
page('/about',{crumb:['スタジオについて'],title:`${N}について｜演出から考える音声編集スタジオ`,desc:'StudioESCは、音響編集、シナリオライティング、企画・ディレクションを横断する音声編集スタジオです。編集への考え方、できること、制作環境を紹介します。',
ld:[org,{'@type':'AboutPage',url:U+'/about',name:`${N}について`,about:{'@id':U+'/#org'}}],
body:top(4,'音を通じて、<br>没入を設計する。',`${N}は、ASMRや音声作品の編集・音響演出を行うクリエイティブスタジオです。`)+two('編集者である前に、作り手として読む。','<p>シナリオ制作とディレクションも手がけてきました。台本を受け取ったら、まず「この場面で、聴き手に何が起きてほしいのか」を考えます。</p><p>そのうえで音を整え、足りないものがあればご提案します。指示を待つだけの編集ではなく、作品を一緒に作る相手でありたいと考えています。</p>')
+sec('ほかの音声編集との違い',rows(['演出の提案まで含む','効果音の配置だけでなく、定位、距離、静けさの使い方までご提案します。入れるかどうかは、ご相談のうえで決めます。'],['台本と企画から相談できる','音響編集、シナリオ、企画・ディレクションをひとつの窓口で受けています。'],['料金の基準がひとつ','収録尺1分500円（税別）。最低ご依頼料金は5,000円（税別）で、初回も2回目以降も変わりません。'],['ジャンルを選ばない','ASMR、同人音声、成人向け、ボイスドラマ、ナレーション、動画音声に対応します。']))
+two('制作環境','<p>Pro ToolsとRX11を中心に、案件に応じて必要な環境で作業します。</p>')
+two('名前について','<p lang="en" class="en q">No Escape. Just Immersion.</p><p>逃げ場のないほど、深く入り込む。作品に触れた人が、気づけばその中にいる。そういう体験を目指しています。</p>')+nx('/service','/sound-design','/scenario','/flow')});

page('/works',{crumb:['制作実績'],noindex:!works.length,title:`制作実績｜${N}`,desc:'StudioESCが担当した音声作品の制作実績です。',scripts:'<script src="/assets/samples.js" defer></script>\n',
body:top(2,'制作実績','公開の許可をいただいた作品を紹介します。')+(works.length?`<section class="s"><ul class="works">${works.map(w=>`<li>${w.jacket?`<img src="${esc(w.jacket)}" alt="${esc(w.title)}のジャケット" loading="lazy" width="600" height="600">`:''}<h2>${esc(w.title)}</h2><p>担当：${esc(w.role)}</p>${w.url?`<p><a href="${esc(w.url)}">作品ページを見る</a></p>`:''}</li>`).join('')}</ul></section>`:two('ただいま準備中です。','<p>掲載の許可をいただけた作品から、このページで公開します。制作実績としての公開は任意で、希望されない作品は掲載しません。</p>'))+'<section class="s" id="sw" hidden><h2>編集サンプル</h2><div id="samples" class="rows"></div></section>'});

page('/se',{crumb:['効果音素材'],title:`無料の効果音素材（準備中）｜ASMR・音声作品・動画に｜${N}`,desc:'音声作品や動画に使える自作の効果音素材を準備しています。公開はXでお知らせします。',
body:top(3,'効果音素材','音声作品や動画に使える効果音を、自作して配布する準備をしています。')+sec('公開に向けて準備中です',rows(['料金','無料で配布する予定です。'],['クレジット','ご利用の際は、記載をお願いする予定です。詳しい利用条件は、公開時にこのページでお知らせします。'],['公開のお知らせ',`Xの${X}でお知らせします。`]))+nx('/sound-design','/service')});

/* ---- コラム ---- */
const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[(.+?)\]\(((?:\/|https:\/\/)[^)\s]+)\)/g,'<a href="$2">$1</a>');
const md=s=>s.trim().split(/\n{2,}/).map(b=>b.startsWith('### ')?`<h3>${inl(b.slice(4))}</h3>`:b.startsWith('## ')?`<h2>${inl(b.slice(3))}</h2>`:b.startsWith('- ')?`<ul>${b.split('\n').map(l=>`<li>${inl(l.replace(/^- /,''))}</li>`).join('')}</ul>`:`<p>${inl(b).replace(/\n/g,'<br>')}</p>`).join('\n');
const posts=fs.readdirSync(path.join(here,'column')).filter(f=>f.endsWith('.md')).map(f=>{const [,h,b]=read('column/'+f).match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/),m=Object.fromEntries(h.split('\n').map(l=>{const i=l.indexOf(':');return[l.slice(0,i).trim(),l.slice(i+1).trim()]}));return{...m,body:b,url:'/column/'+f.slice(0,-3)}}).filter(p=>p.draft!=='true').sort((a,b)=>b.date.localeCompare(a.date));
const jd=d=>{const[y,m,x]=d.split('-');return`${y}年${+m}月${+x}日`};
for(const p of posts)page(p.url,{crumb:[['コラム','/column'],p.title],type:'article',title:`${p.title}｜${N}`,desc:p.description,
ld:[{'@type':'Article',headline:p.title,description:p.description,datePublished:p.date,dateModified:p.updated||p.date,inLanguage:'ja',mainEntityOfPage:U+p.url,image:U+'/assets/og.png',author:{'@type':'Organization','@id':U+'/#org',name:N},publisher:{'@type':'Organization','@id':U+'/#org',name:N}}],
body:`<article class="post"><!--bc--><h1>${p.title}</h1><p class="m"><time datetime="${p.date}">${jd(p.date)}</time></p>${md(p.body)}</article>`+nx('/price','/flow','/asmr')});
page('/column',{crumb:['コラム'],noindex:!posts.length,title:`音声作品づくりのコラム｜${N}`,desc:'音声編集の依頼や、音声作品の制作に役立つ情報をまとめています。',
body:top(0,'コラム','音声作品を作る人のための、編集と演出の話。')+`<section class="s"><ul class="posts">${posts.map(p=>`<li><a href="${p.url}"><time datetime="${p.date}">${jd(p.date)}</time><h2>${p.title}</h2><p>${p.description}</p></a></li>`).join('')}</ul></section>`});

page('/privacy',{crumb:['プライバシーポリシー'],call:false,title:`プライバシーポリシー｜${N}`,desc:'StudioESCのプライバシーポリシー。',
body:top(0,'プライバシー<wbr>ポリシー',`${N}のサイトでの情報の取り扱いについて。`)+`<section class="s"><h2>情報の取り扱い</h2>${rows(['アクセス解析','利用状況を知るため、Googleアナリティクスを使用します。Cookieにより、閲覧したページ、ボタンの利用などの情報がGoogleに送信されます。お名前、メールアドレス、ご相談の内容は送信しません。データの扱いは<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Googleの説明</a>をご覧ください。'],['ご相談の内容','いただいたお名前やご相談内容は、返信とご依頼の対応に使用します。相談フォームの内容は、送信サービスの<a href="https://web3forms.com/">Web3Forms</a>を通じてメールで届きます。'],['ブラウザへの一時保存','入力途中の内容と料金シミュレーターの結果は、ページを移動しても消えないように、お使いのブラウザに一時的に保存します。タブを閉じると消えます。'],['お問い合わせ','<a href="/contact">相談フォーム</a>からご連絡ください。'])}</section>`});
page('/404',{noindex:true,call:false,title:`ページが見つかりません｜${N}`,desc:'お探しのページは見つかりませんでした。',body:top(2,'ここには、<br>音がありません。','お探しのページは、移動したか、なくなった可能性があります。')+`<section class="s"><h2>こちらからお探しください</h2><div class="acts"><a class="btn w" href="/">トップへ戻る</a><a class="btn" href="/service">音声編集</a><a class="btn" href="/price">料金</a><a class="btn" href="/contact">ご相談</a></div></section>`});

fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p=>!p.noindex).map(p=>{const a=posts.find(x=>x.url===p.url);return`<url><loc>${U+p.url}</loc>${a?`<lastmod>${a.updated||a.date}</lastmod>`:''}</url>`}).join('\n')}\n</urlset>\n`);
console.log(`${pages.length}ページを書き出しました`);

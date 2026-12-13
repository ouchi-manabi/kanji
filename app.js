'use strict';
const chars='一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六';
// General first-grade curriculum; no learner-specific selection.
const entries=`一|いち|_ねんせい:いち;_つ:ひと
右|みぎ|_の て:みぎ
雨|あめ|_が ふる:あめ;_てん:う
円|えん|百_:えん
王|おう|_さま:おう
音|おと|_が する:おと
下|した|_を みる:した;_校:げ
火|ひ|_を けす:ひ;_ようび:か
花|はな|_が さく:はな
貝|かい|_を ひろう:かい
学|がく（がっこう）|_ねん:がく;_ぶ:まな
気|き（げんき）|げん_:き
九|きゅう|_にん:きゅう;_つ:ここの
休|やすむ|_む:やす
玉|たま|_を ころがす:たま
金|きん（きんいろ）|_いろ:きん;お_ :かね
空|そら|_を みる:そら;_き:くう
月|つき|_が でる:つき;_ようび:げつ
犬|いぬ|_が いる:いぬ
見|みる|_る:み;_学:けん
五|ご|_にん:ご;_つ:いつ
口|くち|_を あける:くち
校|こう（がっこう）|学_:こう
左|ひだり|_の て:ひだり
三|さん|_にん:さん;_つ:みっ
山|やま|_に のぼる:やま;ふじ_:さん
子|こ（こども）|_ども:こ;女_:し
四|よん|_にん:よん;_つ:よっ
糸|いと|_を むすぶ:いと
字|じ（もじ）|文_:じ
耳|みみ|_で きく:みみ
七|なな|_つ:なな;_じ:しち
車|くるま|_に のる:くるま
手|て|_を あらう:て;_話:しゅ
十|じゅう|_えん:じゅう;_:とお
出|でる|_る:で
女|おんな|_の 子:おんな;男_:じょ
小|ちいさい|_さい:ちい;_がくせい:しょう
上|うえ|_を みる:うえ;_がる:あ
森|もり|_の なか:もり
人|ひと|_が いる:ひと
水|みず|_を のむ:みず;_ようび:すい
正|ただしい|_しい:ただ;_かい:せい
生|いきる|_きる:い;学_:せい
青|あお|_い:あお;_ねん:せい
夕|ゆう（ゆうがた）|_がた:ゆう
石|いし|_を ひろう:いし
赤|あか|_い:あか
千|せん（かず）|_えん:せん
川|かわ|_を わたる:かわ
先|さき|_に いく:さき;_生:せん
早|はやい（じかん）|_い:はや
草|くさ|_が はえる:くさ
足|あし|_を あげる:あし
村|むら|_に すむ:むら
大|おおきい|_きい:おお;_すき:だい
男|おとこ|_の 子:おとこ;_女:だん
竹|たけ|_が のびる:たけ
中|なか|_に はいる:なか
虫|むし|_を みつける:むし
町|まち|_を あるく:まち
天|てん（てんき）|_き:てん;_の がわ:あま
田|た（たんぼ）|_んぼ:た;水_:でん
土|つち|_を ほる:つち
二|に|_かい:に;_つ:ふた
日|ひ（おひさま）|_が のぼる:ひ
入|はいる|_る:はい
年|ねん（いちねん）|一_:ねん
白|しろ|_い:しろ
八|はち|_じ:はち;_つ:やっ
百|ひゃく|_えん:ひゃく
文|ぶん（ぶんしょう）|_を かく:ぶん;_字:も
木|き|_の えだ:き;_ようび:もく
本|ほん|_を よむ:ほん
名|な（なまえ）|_まえ:な
目|め|_を とじる:め
立|たつ|_つ:た
力|ちから|_を いれる:ちから
林|はやし|_の なか:はやし
六|ろく|_じ:ろく;_つ:むっ`;
const bank=Object.fromEntries(entries.split('\n').map(s=>{let [k,c,r]=s.split('|');return[k,{c,r:r.split(';').map(x=>{let [p,a]=x.split(':');return{p,a}})}]}));
const app=document.querySelector('#app'), key='kanji-study-v1';let d={n:5,reg:{},enabled:{},h:{},session:null},storage=true;try{Object.assign(d,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storage=false}function save(){try{localStorage.setItem(key,JSON.stringify(d))}catch{storage=false}}
let data={},timer,epoch=0,phase,tries,paths,current,step,locked,model,reference,offline=false;const $=id=>document.getElementById(id),shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),day=()=>new Date().toLocaleDateString('sv-SE');function btn(id,t,fn,cls=''){let b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=fn;$(id).append(b);return b}function reset(html){clearTimeout(timer);epoch++;app.innerHTML=html}function home(){reset('<div class="row"><small>ver.13</small><div id="settings"></div></div><h1>かんじれんしゅう</h1><div id="menu"></div><div id="count"></div><p id="status"></p>');btn('settings','⚙',parent);btn('menu',d.session?'つづきから':'かんじ れんしゅう',()=>d.session?resume():start(false),'main');btn('menu','ふくしゅう',()=>d.session?resume():start(true),'main');[5,10,20].forEach(n=>btn('count',n+'もじ',()=>{d.n=n;save();home()},d.n===n?'good':''));$('status').textContent=(offline?'オフライン準備済み':'オフライン準備未確認')+' / '+Object.keys(d.reg).length+'字'+(storage?'':' / 保存不可');if(!Object.keys(d.reg).length)$('status').textContent+='　最初に⚙で習った漢字を登録してください。'}
const hist=t=>d.h[t.k]?.[t.m==='r'?'r'+t.i:'w']||[];function weak(t){let w=false,ds=[];for(let v of hist(t)){if(v.g!=='A'){w=true;ds=[]}else if(w&&!ds.includes(v.day)){ds.push(v.day);if(ds.length>=3)w=false}}return w}const tasks=k=>bank[k].r.map((r,i)=>({k,m:'r',i})).filter(t=>d.enabled[k]?.includes(t.i));const all=k=>[...tasks(k),{k,m:'w'}];function start(review){let pool=Object.keys(d.reg),ks=shuffle(pool.filter(k=>all(k).some(weak))).slice(0,d.n),left=d.n-ks.length,rest=pool.filter(k=>!ks.includes(k)),fresh=k=>Date.now()-d.reg[k]<604800000;if(!review){ks.push(...shuffle(rest.filter(fresh)).slice(0,Math.round(left*.7)),...shuffle(rest.filter(k=>!fresh(k))).slice(0,left-Math.round(left*.7)));ks.push(...shuffle(pool.filter(k=>!ks.includes(k))).slice(0,d.n-ks.length))}let r=shuffle(ks.flatMap(tasks)),queue=[];while(r.length){let i=r.findIndex(t=>t.k!==queue.at(-1)?.k);queue.push(r.splice(Math.max(0,i),1)[0])}queue.push(...shuffle(ks).map(k=>({k,m:'w'})));if(review)queue=queue.filter(weak);if(!queue.length){alert('練習する漢字がありません');return}d.session={queue,i:0,results:[],pending:false};save();prepare()}
const task=()=>d.session.queue[d.session.i],q=()=>bank[task().k];function resume(){d.session.pending?advance():prepare()}function prepare(){phase=task().m==='r'?'read':'free';tries=0;paths=[];current=[];step=0;locked=false;model=false;if(phase!=='read')reference=data[task().k].map(p=>{let e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',p);let l=e.getTotalLength();return Array.from({length:33},(_,i)=>{let v=e.getPointAtLength(l*i/32);return[v.x/109,v.y/109]})});render()}
function render(){reset('<div class="row"><div id="back"></div><b>'+({read:'よむ',free:'かく',trace:'なぞる',retry:'もういちど かく'}[phase])+'</b><small>'+(d.session.i+1)+' / '+d.session.queue.length+'</small></div><div id="body"></div><div id="next"></div>');btn('back','⌂',home);if(phase==='read'){let r=q().r[task().i],p=r.p.split('_');$('body').innerHTML='<div class="phrase" id="phrase"></div><div id="choices"></div><div id="mark" class="readmark"></div>';let el=$('phrase');const safe=s=>s.replace(/[一-龯]/g,k=>d.reg[k]?k:({百:"ひゃく",学:"がく",校:"こう",女:"じょ",男:"だん",子:"こ",文:"も",水:"すい",生:"せい",話:"話",一:"いち",年:"ねん"}[k]||'？'));el.append(document.createTextNode(safe(p[0])));let u=document.createElement('u');u.textContent=task().k;el.append(u,document.createTextNode(safe(p[1])));let opts=shuffle([r.a,...shuffle([...new Set(Object.values(bank).flatMap(b=>b.r.map(v=>v.a)).filter(a=>a!==r.a))]).slice(0,2)]);opts.forEach(a=>{let b=btn('choices',a,()=>read(a===r.a,b),'choice');b.dataset.ok=a===r.a?'1':'0'})}else{$('body').innerHTML='<h2 id="cue"></h2><div class="pad"><canvas id="canvas" width="500" height="500"></canvas><div class="mark" id="mark"></div></div><div id="tools"></div>';$('cue').textContent=phase==='trace'?'ピンクを なぞろう':q().c;if(phase!=='trace'){btn('tools','↶',()=>{if(!locked){paths.pop();paint()}});btn('tools','わからない',()=>{if(!locked)fail()});btn('tools','まるつけ',check,'good')}setup();paint()}}
function mark(g){$('mark').textContent={A:'◎',B:'○',C:'×'}[g]||'';if(g==='A'){$('mark').innerHTML='<svg viewBox="0 0 200 200" width="75%" style="max-width:260px"><g fill="none" stroke="#d33" stroke-width="6"><path d="M100 37 C76 5 40 19 45 55 C5 47 5 94 35 106 C9 139 48 169 76 147 C79 188 123 188 125 147 C157 169 191 137 166 106 C200 87 185 48 155 55 C162 17 124 6 100 37Z"/><circle cx="100" cy="100" r="53"/></g></svg>'}if(g==='C'){$('mark').style.fontSize='30px';$('mark').style.placeItems='start end'}else{$('mark').style.fontSize='160px';$('mark').style.placeItems='center'}}
function read(ok,b){if(locked)return;if(ok){b.classList.add('good');complete(tries?'B':'A',4000)}else{tries++;b.disabled=true;b.textContent+=' ×';if(tries>=2){app.querySelector('[data-ok="1"]').classList.add('good');complete('C',10000)}}}function complete(g,ms){locked=true;mark(g);let t=task(),k=t.m==='r'?'r'+t.i:'w';d.h[t.k]??={};d.h[t.k][k]??=[];d.h[t.k][k].push({g,day:day()});d.session.results.push({...t,g});d.session.pending=true;save();app.querySelectorAll('#tools button,#choices button').forEach(b=>b.disabled=true);btn('next','→',advance);timer=setTimeout(advance,ms)}function advance(){clearTimeout(timer);if(!d.session?.pending)return;d.session.pending=false;if(++d.session.i>=d.session.queue.length){let s=d.session;d.session=null;save();finish(s)}else{save();prepare()}}function finish(s){reset('<h1>おしまい</h1><h2>'+s.results.filter(t=>t.g==='A').length+' / '+s.results.length+' ○</h2><div id="end"></div>');let missed=s.results.filter(t=>t.g!=='A').map(({g,...t})=>t);if(missed.length)btn('end','ふくしゅう',()=>{d.session={queue:missed,i:0,results:[],pending:false};save();prepare()},'main');btn('end','ホーム',home,'main')}
function paint(){let c=$('canvas'),x=c.getContext('2d');x.clearRect(0,0,500,500);x.strokeStyle='#ddd';x.lineWidth=1;x.setLineDash([7,7]);x.beginPath();x.moveTo(250,0);x.lineTo(250,500);x.moveTo(0,250);x.lineTo(500,250);x.stroke();x.setLineDash([]);if(model){x.font='400 420px Klee';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#40363d';x.fillText(task().k,250,250);return}if(phase==='trace')data[task().k].forEach((p,i)=>{x.save();x.scale(500/109,500/109);x.strokeStyle=i<step?'#40363d':i===step?'#e99fbe':'#ddd';x.lineWidth=3.5;x.lineCap='round';x.stroke(new Path2D(p));x.restore()});for(let p of [...(phase==='trace'?[]:paths),current]){if(!p.length)continue;x.beginPath();x.strokeStyle='#40363d';x.lineWidth=14;x.lineCap='round';x.lineJoin='round';p.forEach(([a,b],i)=>i?x.lineTo(a*500,b*500):x.moveTo(a*500,b*500));x.stroke()}}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);function resample(p){let l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+dist(p[i],p[i-1]));return Array.from({length:33},(_,i)=>{let t=l.at(-1)*i/32,j=1;while(j<l.length-1&&l[j]<t)j++;let f=(t-l[j-1])/(l[j]-l[j-1]||1);return p[j-1].map((v,k)=>v+f*(p[j][k]-v))})}function norm(ps){let a=ps.flat(),xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),lo=Math.min(...xs),hi=Math.max(...xs),ly=Math.min(...ys),hy=Math.max(...ys),s=Math.max(hi-lo,hy-ly,.025);return ps.map(p=>p.map(([x,y])=>[(x-(lo+hi)/2)/s,(y-(ly+hy)/2)/s]))}function direction(p,t){let a=resample(p),b=resample(t),v=(p,i,j)=>p[j].map((x,k)=>x-p[i][k]),cos=(a,b)=>(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)||1);let s=[[0,8],[8,16],[16,24]].map(([i,j])=>cos(v(a,i,j),v(b,i,j)));return cos(v(a,0,24),v(b,0,24))>.15&&s.filter(x=>x>.15).length>=2&&s.reduce((a,b)=>a+b,0)/3>.28}function cost(p,t){let a=resample(p),b=resample(t);return a.slice(0,29).reduce((s,v,i)=>s+dist(v,b[i]),0)/29+.35*(dist(a[0],b[0])+dist(a[24],b[24]))}function grade(){if(paths.length!==reference.length)return false;let a=norm(paths),b=norm(reference);return a.every((p,i)=>direction(p,b[i])&&cost(p,b[i])<=.65&&!b.some((t,j)=>j!==i&&direction(p,t)&&cost(p,t)+.20<cost(p,b[i])))}function check(){if(!locked&&paths.length){if(grade())complete(phase==='retry'?'B':'A',4000);else fail()}}function fail(){paths=[];current=[];if(phase==='free'){phase='trace';step=0;render()}else{model=true;paint();complete('C',10000)}}function setup(){let c=$('canvas'),active=false;function pt(e){let r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}c.onpointerdown=e=>{if(locked||active)return;e.preventDefault();c.setPointerCapture(e.pointerId);active=true;current=[pt(e)];mark('');paint()};c.onpointermove=e=>{if(active){current.push(pt(e));paint()}};c.onpointerup=e=>{if(!active)return;active=false;current.push(pt(e));let p=current;current=[];if(p.reduce((s,v,i)=>i?s+dist(v,p[i-1]):0,0)<.008){paint();return}if(phase!=='trace')paths.push(p);else if(direction(p,reference[step])&&cost(p,reference[step])<.30){if(++step===reference.length){locked=true;mark('B');timer=setTimeout(()=>{locked=false;phase='retry';paths=[];render()},4000)}}else mark('C');paint()};c.onpointercancel=()=>{active=false;current=[];paint()};for(let n of ['touchstart','touchmove','touchend'])c.addEventListener(n,e=>{if(e.cancelable)e.preventDefault()},{passive:false})}
function parent(){reset('<div id="back"></div><h2>保護者用</h2><p>習った漢字を選択。読み方も確認してください。</p><div class="grid" id="grid"></div><h3>まとめて追加</h3><textarea id="import" placeholder="習った漢字を貼り付け"></textarea><div id="add"></div><p>緑：既習　ピンク：登録7日以内　灰：未登録</p><p>記録はこの端末のみ。端末のデータ削除で失われる場合があります。</p><p><a href="KanjiVG.txt">筆画データの出典</a> / <a href="OFL.txt">字体ライセンス</a></p>');btn('back','⌂',home);for(let k of chars){let h=hist({k,m:'w'}).at(-1)?.g;btn('grid',k+({A:'○',B:'△',C:'×'}[h]||''),()=>detail(k),!d.reg[k]?'off':Date.now()-d.reg[k]<604800000?'new':'old')}btn('add','追加',()=>{if(d.session){alert('学習を終了してから変更してください');return}for(let k of $('import').value)if(bank[k]&&!d.reg[k]){d.reg[k]=Date.now();d.enabled[k]=[0]}save();parent()})}function detail(k){reset('<div id="back"></div><h1>'+k+'</h1><div id="toggle"></div><div id="readings"></div><h3>履歴</h3><div id="history"></div>');btn('back','戻る',parent);btn('toggle',d.reg[k]?'登録を解除':'習った漢字に登録',()=>{if(d.session){alert('学習を終了してから変更してください');return}if(d.reg[k])delete d.reg[k];else{d.reg[k]=Date.now();d.enabled[k]??=[0]}save();detail(k)});bank[k].r.forEach((r,i)=>{let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=d.enabled[k]?.includes(i)||false;c.disabled=!d.reg[k]||!!d.session;c.onchange=()=>{let a=new Set(d.enabled[k]||[]);c.checked?a.add(i):a.delete(i);d.enabled[k]=[...a];save()};l.append(c,document.createTextNode(r.p.replace('_',k)+'（'+r.a+'）'));$('readings').append(l)});for(let [skill,records] of Object.entries(d.h[k]||{})){let p=document.createElement('p');p.textContent=(skill==='w'?'書き':bank[k].r[Number(skill.slice(1))]?.a)+': '+records.slice(-10).map(v=>v.day+' '+v.g).join(' / ');$('history').append(p)}}
(async()=>{try{data=await fetch('./strokes.json').then(r=>{if(!r.ok)throw Error();return r.json()});if([...chars].some(k=>!data[k]?.length))throw Error();let f=await document.fonts.load('40px Klee');if(!f.length||!f.every(x=>x.status==='loaded'))throw Error();if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;if($('menu'))home()}).catch(()=>{})}home()}catch{app.textContent='字体または書き順データを読み込めません。公開ビルドと通信状態を確認してください。'}})();

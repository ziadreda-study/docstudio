'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const FMT={pdf:{W:794,H:1123},slides:{W:1280,H:720}};
const PALS=[['#1e4fd8','#00b3a4','#e8f0ff'],['#e8590c','#f5b700','#fff1e6'],['#0b7a57','#7bc96f','#e6f7ef'],['#3b1d8f','#e0457b','#f0e9ff'],['#111827','#c9a227','#f3f4f6'],['#c2255c','#ff8fab','#ffe8ef'],['#0f766e','#f59e0b','#ecfeff'],['#7c2d12','#ea580c','#fff7ed'],['#1d4ed8','#f43f5e','#eff6ff'],['#334155','#38bdf8','#f1f5f9'],['#581c87','#facc15','#faf5ff'],['#14532d','#a3e635','#f7fee7']];
const FONTS=['Cairo','Tajawal','Georgia'];
const ANIMS=[['','بدون'],['fade','ظهور'],['up','من تحت'],['down','من فوق'],['left','من الشمال'],['right','من اليمين'],['zoom','تكبير'],['bounce','نط'],['spin','لف']];
const TRANS=[['','بدون'],['fade','تلاشي'],['slide','سحب'],['zoom','تكبير']];
const INK='#1f2937';
const uid=()=>Math.random().toString(36).slice(2,8);
const isRTL=t=>/[\u0590-\u08FF]/.test(t||'');
const AR2=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
let S={imgMode:'',userStyle:false,userTheme:false,doc:null,page:0,sel:null,fmt:'pdf',mode:'text',theme:{c1:PALS[0][0],c2:PALS[0][1],c3:PALS[0][2]},style:0,target:0,hist:[],fut:[],clip:null,pid:null};

/* ---------- measuring / wrapping ---------- */
const mctx=document.createElement('canvas').getContext('2d');
const fam=f=>f==='Georgia'?'Georgia,"Times New Roman",serif':`"${f}",Tahoma,sans-serif`;
const fontStr=(e,size)=>`${e.bold?700:400} ${size}px ${fam(e.font||'Cairo')}`;
function wrap(ctx,text,w){const out=[];for(const para of String(text).split('\n')){const words=para.split(' ');let cur='';for(const wd of words){const t=cur?cur+' '+wd:wd;if(cur&&ctx.measureText(t).width>w){out.push(cur);cur=wd}else cur=t}out.push(cur)}return out}
function lines(e,size){size=size||e.size;mctx.font=fontStr(e,size);return wrap(mctx,e.text,e.w)}
function textH(e,size){return lines(e,size).length*size*1.35}
function fits(e,size){return textH(e,size)<=e.h+0.5&&lines(e,size).every(l=>{mctx.font=fontStr(e,size);return mctx.measureText(l).width<=e.w+0.5})}
function autoFit(e,max,min){let s=max;while(s>min&&!fits(e,s))s-=1;e.size=Math.max(min,s);return e}

/* ---------- element builders ---------- */
function builders(th,W,H){const u=W/1280,font=th.font||'Cairo';
 const T=(text,x,y,w,h,o={})=>{const e={id:uid(),t:'text',x,y,w,h,text,size:o.size||28*u,color:o.color||INK,bold:!!o.bold,align:o.align||(isRTL(text)?'right':'left'),va:o.va||'top',font,op:o.op??1,anim:o.anim||''};if(o.max)autoFit(e,o.max,o.min||10);return e};
 const R=(x,y,w,h,fill,o={})=>({id:uid(),t:'rect',x,y,w,h,fill,r:o.r||0,op:o.op??1,stroke:o.stroke||'',sw:o.sw||0,anim:o.anim||''});
 const E=(x,y,w,h,fill,o={})=>({id:uid(),t:'ellipse',x,y,w,h,fill,op:o.op??1,stroke:o.stroke||'',sw:o.sw||0,anim:o.anim||''});
 return{T,R,E,u}}

/* ---------- styles ---------- */
const STY=[
 {n:'نظيف',font:'Cairo',cover:'split',tb:'plain',card:'soft',deco:'bar',ink:INK},
 {n:'مجلة',font:'Tajawal',cover:'editorial',tb:'big',card:'line',deco:'rules',ink:'#222222'},
 {n:'جريء',font:'Cairo',cover:'full',tb:'band',card:'solid',deco:'none',ink:INK},
 {n:'دوائر',font:'Tajawal',cover:'center',tb:'center',card:'pill',deco:'circles',ink:INK},
 {n:'جانبي',font:'Cairo',cover:'band',tb:'side',card:'outline',deco:'stripe',ink:INK},
 {n:'مينيمال',font:'Tajawal',cover:'frame',tb:'line',card:'line',deco:'dot',ink:'#2b2b2b'},
 {n:'كرتوني',font:'Cairo',cover:'brutal',tb:'tag',card:'brutal',deco:'grid',ink:'#111111'},
 {n:'متدرج',font:'Cairo',cover:'gradfull',tb:'plain',card:'glass',deco:'blobs',ink:INK},
 {n:'رسمي',font:'Tajawal',cover:'top',tb:'corp',card:'outline',deco:'footer',ink:INK}];
const STYLES=STY.map(s=>s.n);
const PALS2=[['#1e4fd8','#00b3a4','#e8f0ff'],['#e8590c','#f5b700','#fff1e6'],['#0b7a57','#7bc96f','#e6f7ef'],['#3b1d8f','#e0457b','#f0e9ff'],['#111827','#c9a227','#f3f4f6'],['#c2255c','#ff8fab','#ffe8ef'],['#0f766e','#f59e0b','#ecfeff'],['#7c2d12','#ea580c','#fff7ed'],['#1d4ed8','#f43f5e','#eff6ff'],['#334155','#38bdf8','#f1f5f9'],['#581c87','#facc15','#faf5ff'],['#14532d','#a3e635','#f7fee7']];

/* ---------- parsing ---------- */
/* ---------- parsing ---------- */
const KV=/^(.+?)\s*[:：=]\s*([\d.,٠-٩]+\s*%?)\s*$/;
const BUL=/^\s*[-•*–—]\s+/,NUM=/^\s*(\d+|[٠-٩]+)\s*[.)\-]\s+/;
function smartSplit(src){return analyzeLocal(src)}

/* ---------- local content analysis ---------- */
const STOPW=new Set('في من على الى إلى عن مع هذا هذه ذلك تلك التي الذي اللي ان أن إن كان كانت يكون هو هي هم كل بعد قبل بين حتى او أو ثم لكن لا ما لم لن قد كما عند هناك دي ده دا فيه علشان عشان لما اما إما كمان بس مش ده زي كده يعني the and for with that this from are was were have has not you your can will all any but into its our out use more also than then them they what when which who how about'.split(' '));
const normW=w=>w.replace(/[ًٌٍَُِّْ]/g,'').replace(/^(وال|بال|كال|فال|لل|ال)(?=..)/,'');
function kwAll(t){return(String(t).match(/[\u0600-\u06ffA-Za-z]{3,}/g)||[]).filter(w=>!STOPW.has(w.toLowerCase())&&!STOPW.has(w)).map(normW).filter(w=>w.length>=3)}
function kw(t,k){const c={},first={};for(const w of String(t).match(/[\u0600-\u06ffA-Za-z]{3,}/g)||[]){if(STOPW.has(w.toLowerCase())||STOPW.has(w))continue;const n=normW(w);if(n.length<3)continue;c[n]=(c[n]||0)+1;if(!first[n])first[n]=w}return Object.keys(c).sort((a,b)=>c[b]-c[a]||b.length-a.length).slice(0,k).map(n=>first[n])}
const ORD=/^\s*(أولا|أولاً|اولا|ثانيا|ثانياً|ثانيًا|ثالثا|ثالثاً|رابعا|رابعاً|خامسا|خامساً|سادسا|first|second|third|fourth|then|next|finally|الخطوة|خطوة|step|بعدين|بعد كده|ثم|وأخيرا|وأخيراً|واخيرا)(?=[\s:،,.\-]|$)[\s:،,.\-]*/i;
function phraseTitle(x){const ws=String(x).replace(/[:：].*$/,'').trim().split(/\s+/),out=[];for(const w of ws){if(out.length&&(/^(هو|هي|هم|هما|اللي|الذي|التي|في|من|على|عشان|علشان|ان|أن|إن|يعتبر|تعتبر|بيـ?)$/.test(w)||/^(بي|بت|ي|ت)[\u0600-\u06ff]{3,}$/.test(w)&&out.length>=2))break;out.push(w);if(out.length>=4)break}return out.join(' ')}
function splitSents(t){t=t.replace(/[:：]\s*(?=(?:أولا|أولاً|اولا|first|الخطوة)(?=[\s:،,.]|$))/i,':\n');return t.split(/\n|(?<=[.!؟?۔])\s+/).map(x=>x.trim()).filter(Boolean)}
function analyzeLocal(src){const t=String(src).replace(/\r/g,'').trim();const paras=t.split(/\n\s*\n/).map(p=>p.split(/\n+/).map(l=>l.trim()).filter(Boolean)).filter(p=>p.length);let units=[];const pidx=[];paras.forEach((p,pi)=>p.flatMap(l=>l.length>70?splitSents(l):[l]).map(l=>l.trim()).filter(Boolean).forEach(u=>{units.push(u);pidx.push(pi)}));if(units.length<4)return src;
 const isHead=u=>u.length<=48&&!/[.!؟?:,،;]$/.test(u)&&!BUL.test(u)&&!NUM.test(u)&&!KV.test(u)&&!ORD.test(u)&&u.split(/\s+/).length<=7;
 let topic=null;if(isHead(units[0])){topic=units.shift();pidx.shift()}else topic=kw(t,2).join(' و ');
 const chunks=[];let cur=[],curW=new Set();
 for(let ui=0;ui<units.length;ui++){const u=units[ui],newPara=ui>0&&pidx[ui]!==pidx[ui-1];const w=new Set(kwAll(u));let inter=0;w.forEach(x=>{if(curW.has(x))inter++});const head=isHead(u);
  const stepLine=ORD.test(u)||NUM.test(u);const prevStep=cur.length&&(ORD.test(cur[cur.length-1])||NUM.test(cur[cur.length-1]));
  const split=cur.length&&(newPara||head||cur.length>=5||(!stepLine&&prevStep&&cur.length>=2)||(cur.length>=2&&!stepLine&&w.size>=3&&inter===0));
  if(split){chunks.push(cur);cur=[];curW=new Set()}cur.push(u);w.forEach(x=>curW.add(x))}
 if(cur.length)chunks.push(cur);
 // a sentence with "intro: a. b. c." -> split intro off
 const out=['# '+topic];const sub=chunks[0]&&!isHead(chunks[0][0])&&chunks[0][0].length<=100?'':'';
 let n=0;
 for(const ch of chunks){let lines2=ch.slice(),title=null;if(isHead(lines2[0])&&lines2.length>1)title=lines2.shift();
  // "label: rest" on first sentence with steps after
  const m0=lines2[0]&&lines2[0].match(/^(.{3,60}?)[:：]\s*(.+)$/);
  const stepsN=lines2.filter(l=>ORD.test(l)||NUM.test(l)).length;
  const pct=lines2.filter(l=>/\d+(?:[.,]\d+)?\s*%/.test(AR2(l)));
  const block=[];let kind='';
  if(stepsN>=2||(m0&&ORD.test(m0[2]))){if(lines2[0]&&!ORD.test(lines2[0])&&!NUM.test(lines2[0])){const intro=lines2.shift();if(!title)title=intro.replace(/[:：]\s*$/,'').replace(/\s*(اتبع|إتبع)?\s*(الخطوات|الخطوه|النقاط)\s*(دي|التالية|الاتية|التالي)?\s*$/,'').trim()}
   const st=lines2.map(l=>l.replace(ORD,'').replace(NUM,'').replace(/[.،]\s*$/,'').trim()).filter(Boolean);
   const rest=st.slice(0,6);if(rest.length>=2){rest.forEach((l,i)=>block.push((i+1)+'. '+l));kind='steps'}}
  if(!block.length&&pct.length>=2){const rows=pct.slice(0,4).map(l=>{const mm=AR2(l).match(/(.{2,48}?)\s*(\d+(?:[.,]\d+)?\s*%)/);if(!mm)return null;let lab=mm[1].replace(/[:،,.\-]+\s*$/,'').trim();lab=lab.split(/\s+/).slice(-7).join(' ');return lab+': '+mm[2].replace(/\s+/g,'')}).filter(Boolean);if(rows.length>=2){rows.forEach(r=>block.push(r));kind='stats'}}
  if(!block.length){const flat=lines2.flatMap(l=>{const mm=l.match(/^(.{3,60}?)[:：]\s*(.+)$/);if(mm&&/[،,]/.test(mm[2])&&mm[2].split(/[،,]/).length>=3){if(!title)title=mm[1];return mm[2].split(/[،,]/).map(x=>x.replace(/^(و)(?=\S)/,'').trim()).filter(Boolean)}return[l]});
   if(flat.length>=3&&flat.length<=6&&flat.every(l=>l.length<=60)){flat.forEach(l=>block.push('- '+l));kind='cards'}
   else if(flat.length>=2){const ls3=flat.map(l=>l.replace(/[.]\s*$/,''));ls3.slice(0,7).forEach(l=>block.push('- '+l));kind=ls3.length<=6?'cards':'bullets'}
   else{block.push(flat.join(' '));kind='text'}}
  if(!title)title=phraseTitle(ch[0])||kw(ch.join(' '),2).join(' و ');
  out.push('');out.push('# '+title);out.push(...block);if(kind)out.push('@kind '+kind);n++}
 return out.join('\n')}
function parse(src){if(!/^\s*#/m.test(src))src=smartSplit(src);const raw=String(src).replace(/\r/g,'').split('\n');const hasH=raw.some(l=>/^\s*#/.test(l));const blocks=[];let cur=[];
 const flush=()=>{if(cur.length)blocks.push(cur);cur=[]};
 for(const l of raw){if(!l.trim()){flush();continue}if(/^\s*#/.test(l)){flush()}cur.push(l.trim())}
 flush();
 if(hasH){const mg=[];for(const ls of blocks){const prev=mg[mg.length-1];const single=ls.length===1&&ls[0].length<=40;if(prev&&!/^#/.test(ls[0])&&!/^>/.test(ls[0])&&!single&&/^#/.test(prev[0]))prev.push(...ls);else mg.push(ls)}blocks.length=0;blocks.push(...mg)}
 return blocks.map((ls,i)=>{const dir={};ls=ls.filter(l=>{const m=l.match(/^@(img|kind)\s+(.+)$/i);if(m){dir[m[1].toLowerCase()]=m[2].trim();return false}return true});let title=null,body=ls.slice();
  if(/^#/.test(body[0])){title=body.shift().replace(/^#+\s*/,'')}
  else if(i===0&&body.length>1){title=body.shift()}
  else if(body.length>1&&!BUL.test(body[0])&&!NUM.test(body[0])&&!KV.test(body[0])&&!/^>/.test(body[0])&&body[0].length<=70){title=body.shift()}
  return{title,body,i,img:dir.img||'',kind:dir.kind||''}})}
function classify(blk){const b=blk.body;if(!blk.title&&b.length===1&&b[0].length<=40&&!BUL.test(b[0])&&!NUM.test(b[0])&&!KV.test(b[0])&&!/^>/.test(b[0])){blk.title=b[0];blk.body=[];return'divider'}const bb=b;return classify2(blk)}
function classify2(blk){const b=blk.body,all=(re)=>b.length&&b.every(l=>re.test(l));
 if(!b.length)return'divider';
 if(/^>/.test(b[0]))return'quote';
 if(b.length>=2&&all(KV)){const vals=b.map(l=>parseFloat(AR2(l.match(KV)[2]).replace(/,/g,'')));const pct=b.some(l=>/%/.test(l));
   if(b.length>=3&&vals.every(v=>v<=100&&v>=0))return'chart';if(b.length<=4)return'stats';return'chart'}
 if(all(NUM))return b.length<=6?'steps':'text';
 if(all(BUL)||b.length>1&&b.filter(l=>BUL.test(l)).length>=b.length-1)return b.length<=6?'cards':'bullets';
 if(b.length>=2&&b.length<=5&&b.every(l=>l.length<=60))return'cards';
 return'text'}
const clean=l=>l.replace(BUL,'').replace(NUM,'').trim();
const splitKV=l=>{const m=l.match(/^(.{1,40}?)\s*[:：]\s+(.+)$/);return m?[m[1],m[2]]:[l,null]};



/* ---------- images (Wikipedia / Wikimedia Commons, keyless, CORS-open) ---------- */
const IMGC={};
const imgKey=b=>String(b.img||b.title||'').trim();
async function jget(u){const r=await fetch(u);if(!r.ok)throw new Error('http');return r.json()}
const stripH=h=>String(h||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function shrinkImg(url){return new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';const to=setTimeout(()=>rej(new Error('timeout')),15000);i.onload=()=>{clearTimeout(to);try{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))}catch(e){rej(e)}};i.onerror=()=>{clearTimeout(to);rej(new Error('img'))};i.src=url})}
async function licenseOf(file){try{const j=await jget('https://commons.wikimedia.org/w/api.php?action=query&titles='+encodeURIComponent('File:'+file)+'&prop=imageinfo&iiprop=extmetadata&format=json&origin=*');const p=Object.values(j.query.pages)[0],m=((p.imageinfo&&p.imageinfo[0])||{}).extmetadata||{};return[stripH(m.Artist&&m.Artist.value).slice(0,28),stripH(m.LicenseShortName&&m.LicenseShortName.value)].filter(Boolean).join(' · ')}catch(_){return''}}
async function findImage(q){q=String(q||'').trim();if(!q)return null;const lang=/[\u0600-\u06ff]/.test(q)?'ar':'en';
 const base='https://'+lang+'.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=name|thumbnail&pithumbsize=900&format=json&origin=*';let cands=[];
 try{const j=await jget(base+'&redirects=1&titles='+encodeURIComponent(q));cands.push(...Object.values(j.query.pages))}catch(_){}
 if(!cands.some(p=>p.thumbnail))try{const j=await jget(base+'&generator=search&gsrlimit=4&gsrsearch='+encodeURIComponent(q));cands.push(...Object.values(j.query.pages).sort((a,b)=>a.index-b.index))}catch(_){}
 const ok=cands.filter(p=>p.thumbnail&&p.pageimage&&/\.(jpe?g|png)$/i.test(p.pageimage));
 for(const p of ok.slice(0,2)){try{const src=await shrinkImg(p.thumbnail.source);const lic=await licenseOf(p.pageimage);return{src,credit:'Wikimedia'+(lic?' · '+lic:'')}}catch(_){}}
 try{const j=await jget('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch='+encodeURIComponent(q+' filetype:bitmap')+'&gsrlimit=4&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=900&format=json&origin=*');
  for(const p of Object.values(j.query.pages).sort((a,b)=>a.index-b.index)){const i=p.imageinfo&&p.imageinfo[0];if(!i||!/jpeg|png/.test(i.mime))continue;try{const m=i.extmetadata||{};const src=await shrinkImg(i.thumburl);return{src,credit:'Wikimedia · '+[stripH(m.Artist&&m.Artist.value).slice(0,28),stripH(m.LicenseShortName&&m.LicenseShortName.value)].filter(Boolean).join(' · ')}}catch(_){}}}catch(_){}
 return null}
async function prefetchImages(src,cb,force){const bl=parse(src).slice(1);let keys=bl.filter(b=>b.img).map(imgKey);
 let local=false;if(!keys.length){const all=parse(src).map(b=>(b.title||'')+' '+b.body.join(' ')).join(' ');keys=kw(all,3).slice(0,1);local=true}
 keys=[...new Set(keys)];const allKeys=keys.slice();keys=keys.filter(k=>force||!(k in IMGC));let n=0;
 for(let i=0;i<keys.length;i+=3){await Promise.all(keys.slice(i,i+3).map(async k=>{IMGC[k]=await findImage(k).catch(()=>null);n++;if(cb)cb(n,keys.length)}))}
 if(local)S.localImgs=allKeys.filter(k=>IMGC[k]);return allKeys.filter(k=>IMGC[k]).length}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- generator v2 ---------- */
function mkCtx(theme,style,fmt){const{W,H}=FMT[fmt],cfg=STY[style]||STY[0],u=W/1280,pdf=fmt==='pdf',font=cfg.font,ink=cfg.ink;
 const T=(text,x,y,w,h,o={})=>{const e={id:uid(),t:'text',x,y,w,h,text:String(text),size:o.size||28*u,color:o.color||ink,bold:!!o.bold,align:o.align||(isRTL(text)?'right':'left'),va:o.va||'top',font:o.font||font,op:o.op??1,anim:o.anim||''};if(o.max)autoFit(e,o.max,o.min||10);return e};
 const R=(x,y,w,h,fill,o={})=>({id:uid(),t:'rect',x,y,w,h,fill,r:o.r||0,op:o.op??1,stroke:o.stroke||'',sw:o.sw||0,anim:o.anim||''});
 const E=(x,y,w,h,fill,o={})=>({id:uid(),t:'ellipse',x,y,w,h,fill,op:o.op??1,stroke:o.stroke||'',sw:o.sw||0,anim:o.anim||''});
 return{W,H,cfg,u,pdf,T,R,E,th:theme,c1:theme.c1,c2:theme.c2,c3:theme.c3,ink,m:W*.07,fmt,style}}
function decorEls(X,idx){const{R,E,W,H,c1,c2,c3,cfg}=X,o=[];
 switch(cfg.deco){
 case'bar':o.push(R(0,0,W,H*.012,c1),R(W*.07,H-H*.045,W*.86,1.5,c3));break;
 case'rules':o.push(R(W*.07,H*.045,W*.86,2,X.ink),R(W*.07,H*.945,W*.86,1,X.ink,{op:.4}));break;
 case'circles':o.push(E(-W*.07,-W*.07,W*.22,W*.22,c1,{op:.14}),E(W-W*.1,H-W*.1,W*.2,W*.2,c2,{op:.18}));break;
 case'stripe':if(!X.pdf)break;o.push(R(0,0,W*.025,H,c2));break;
 case'dot':o.push(E(W*.92,H*.045,W*.022,W*.022,c2),R(W*.07,H-H*.05,W*.12,2,c1));break;
 case'grid':o.push(R(0,0,W,H*.018,'#111111'),R(0,H*.982,W,H*.018,'#111111'),E(W*.9,H*.04,W*.04,W*.04,c2,{stroke:'#111111',sw:3}));break;
 case'blobs':o.push(E(-W*.1,H*.7,W*.3,W*.3,c1,{op:.1}),E(W*.8,-W*.08,W*.26,W*.26,c2,{op:.14}));break;
 case'footer':o.push(R(0,H*.955,W,H*.045,c1),R(0,H*.945,W,H*.01,c2));break}
 return o}
/* title block: returns {els,area} */
function titleBlock(X,t,idx){const{T,R,E,W,H,c1,c2,c3,cfg,u,m,pdf}=X,els=[];let area={x:m,y:H*(pdf?.24:.27),w:W-2*m,h:H*.92-H*(pdf?.24:.27)};
 if(!t){area={x:m,y:H*.1,w:W-2*m,h:H*.82};if(cfg.tb==='side'&&!pdf)area={x:m,y:H*.1,w:W*.66-m,h:H*.82};return{els,area}}
 const tt=(x,y,w,h,o={})=>T(t,x,y,w,h,{size:56*u,max:56*u,min:20*u,bold:1,va:'middle',anim:'down',...o});
 switch(cfg.tb){
 case'band':els.push(R(0,0,W,H*.17,c1));els.push(tt(m,H*.02,W-2*m,H*.13,{color:'#ffffff',max:52*u}));els.push(R(0,H*.17,W,H*.012,c2));area.y=H*(pdf?.23:.25);break;
 case'big':els.push(T(String(idx+1).padStart(2,'0'),m,H*.03,W*.4,H*.2,{size:170*u,max:170*u,min:40,bold:1,color:c2,op:.28,align:'left',va:'middle',font:'Cairo'}));els.push(tt(m,H*.07,W-2*m-(pdf?0:W*.0),H*.14,{color:X.ink,max:58*u,align:isRTL(t)?'right':'left'}));els.push(R(m,H*.225,W-2*m,3,X.ink));area.y=H*(pdf?.27:.3);break;
 case'side':if(pdf){els.push(R(W*.84,0,W*.16,H,c1));els.push(T(String(idx+1).padStart(2,'0'),W*.84,H*.4,W*.16,H*.2,{size:70*u,max:70*u,min:20,bold:1,color:'#ffffff',align:'center',va:'middle',font:'Cairo',op:.9}));els.push(tt(m,H*.07,W*.84-2*m,H*.12,{color:c1}));els.push(R(W*.84-m-W*.08,H*.2,W*.08,5,c2));area={x:m,y:H*.25,w:W*.84-2*m,h:H*.67}}
  else{els.push(R(W*.7,0,W*.3,H,c1));els.push(E(W*.78,H*.72,W*.3,W*.3,c2,{op:.5}));els.push(T(String(idx+1).padStart(2,'0'),W*.72,H*.06,W*.26,H*.15,{size:56,max:56,min:20,bold:1,color:c2,align:'right',font:'Cairo',va:'middle'}));els.push(tt(W*.72,H*.25,W*.25,H*.4,{color:'#ffffff',max:48,va:'middle',min:20}));area={x:m,y:H*.1,w:W*.7-2*m,h:H*.8}}break;
 case'center':els.push(tt(m,H*.06,W-2*m,H*.13,{align:'center',color:c1}));els.push(E(W/2-7,H*.205,14,14,c2));els.push(R(W/2-W*.1,H*.214,W*.07,3,c2),R(W/2+W*.03,H*.214,W*.07,3,c2));area.y=H*(pdf?.26:.28);break;
 case'line':els.push(T(String(idx+1).padStart(2,'0'),W-m-W*.08,H*.075,W*.08,H*.06,{size:26*u,max:26*u,min:10,bold:1,color:c2,align:'right',font:'Cairo',va:'middle'}));els.push(tt(m,H*.075,W-2*m-W*.1,H*.06,{size:40*u,max:40*u,color:X.ink,bold:0}));els.push(R(m,H*.15,W-2*m,1.5,X.ink,{op:.5}));area.y=H*(pdf?.2:.22);break;
 case'tag':{const h=H*.11,tw=Math.min(W-2*m,Math.max(W*.3,t.length*34*u+W*.06));const lw=T(t,0,0,tw-W*.04,h-H*.02,{size:48*u,max:48*u,min:18*u,bold:1,va:'middle',color:'#111111'});mctx.font=fontStr(lw,lw.size);const lines2=wrap(mctx,t,lw.w);const need=Math.min(tw,Math.max(...lines2.map(l=>mctx.measureText(l).width))+W*.05);const bw=Math.max(need,W*.25),bx=W-m-bw,by=H*.06;
  els.push(R(bx+8*u,by+8*u,bw,h,'#111111',{r:12*u}));els.push(R(bx,by,bw,h,c2,{r:12*u,stroke:'#111111',sw:4*u,anim:'right'}));els.push({...lw,x:bx+W*.02,y:by+H*.01,w:bw-W*.04,h:h-H*.02,anim:'fade'});area.y=H*(pdf?.26:.27);break}
 case'corp':els.push(tt(m,H*.05,W-2*m,H*.1,{color:c1,max:50*u}));els.push(R(m,H*.16,W-2*m,Math.max(4,H*.006),c1));els.push(R(m,H*.16,W*.15,Math.max(4,H*.006),c2));area.y=H*(pdf?.23:.25);area.h=H*.9-area.y;break;
 default:{const h=H*.12;els.push(tt(m,H*.07,W-2*m,h,{color:c1}));els.push(R(W-m-W*.08,H*.07+h+H*.01,W*.08,Math.max(4,H*.007),c2,{anim:'right'}))}}
 area.h=Math.max(area.h,H*.3);return{els,area}}
/* card shape, returns {els,tr,tc,bc} */
function cardShape(X,x,y,w,h,i,fillIdx=i,forceMode){const{R,E,T,c1,c2,c3,u,ink}=X,cfg={card:forceMode||X.cfg.card},els=[],col=fillIdx%2?c2:c1,pad=Math.min(w,h)*.08;let tr={x:x+pad*1.4,y:y+pad*.6,w:w-pad*2.8,h:h-pad*1.2},tc=col,bc=ink;
 switch(cfg.card){
 case'solid':els.push(R(x,y,w,h,col,{r:18*u,anim:'up'}));tc='#ffffff';bc='#ffffff';break;
 case'outline':els.push(R(x,y,w,h,'',{r:14*u,stroke:col,sw:3*u,anim:'up'}));els.push(R(x+w-8*u,y+h*.15,8*u,h*.7,col));tr.w-=10*u;break;
 case'brutal':els.push(R(x+8*u,y+8*u,w,h,'#111111',{r:10*u}));els.push(R(x,y,w,h,fillIdx%2?c3:'#ffffff',{r:10*u,stroke:'#111111',sw:4*u,anim:'up'}));tc='#111111';bc='#111111';break;
 case'line':{const nw=Math.min(h*.9,w*.18);els.push(R(x,y+h-2,w,2,c1,{op:.3}));els.push(T(String(i+1).padStart(2,'0'),x+w-nw,y,nw,h,{size:46*u,max:46*u,min:10,bold:1,color:c2,align:'center',va:'middle',font:'Cairo'}));tr={x:x+pad,y:y+pad*.4,w:w-nw-pad*2,h:h-pad*.8};break}
 case'pill':{const d=h*.72;els.push(R(x,y,w,h,c3,{r:h/2,anim:'up'}));els.push(E(x+w-d-h*.14,y+(h-d)/2,d,d,col));els.push(T(String(i+1),x+w-d-h*.14,y+(h-d)/2,d,d,{size:34*u,max:34*u,min:10,bold:1,color:'#fff',align:'center',va:'middle',font:'Cairo'}));tr={x:x+h*.45,y:y+pad*.4,w:w-d-h*.45-h*.3,h:h-pad*.8};break}
 case'glass':els.push(R(x,y,w,h,'#ffffff',{r:24*u,stroke:c3,sw:3*u,anim:'up'}));els.push(R(x,y,w,Math.max(6,h*.04),'g:'+c1+','+c2,{r:6}));tr.y+=h*.05;tr.h-=h*.05;break;
 default:els.push(R(x,y,w,h,col,{r:18*u,op:.09,anim:'up'}));els.push(R(x+w-8*u,y+h*.12,8*u,h*.76,col,{r:4}))}
 return{els,tr,tc,bc}}
function cardText(X,cs,item,big){const{T,u}=X,{tr,tc,bc}=cs,[tt,dd]=splitKV(item),o=[],base=big||34*u;
 if(dd){const th=tr.h*.42;o.push(T(tt,tr.x,tr.y,tr.w,th,{size:base,max:base,min:11,bold:1,color:tc,va:'bottom'}),T(dd,tr.x,tr.y+th+tr.h*.04,tr.w,tr.h*.54,{size:base*.82,max:base*.82,min:10,color:bc,va:'top'}))}
 else o.push(T(tt,tr.x,tr.y,tr.w,tr.h,{size:base,max:base,min:11,color:bc,va:'middle',bold:X.cfg.card==='solid'}));return o}
const sw1=(X,a,b)=>X.pdf?a:b;
/* kind layouts */
const LAY={
 cards(X,A,items,v){const{pdf,u}=X,n=items.length,o=[];const mode=pdf?['row','grid','feat'][v%3]:['row','grid','feat','col'][v%4];
  if(n===1||mode==='row'){const g=A.h*.03,h=Math.min((A.h-g*(n-1))/n,pdf?X.H*.2:X.H*.2);const oy=A.y+Math.max(0,(A.h-(h*n+g*(n-1)))*(pdf?0:.3));items.forEach((it,i)=>{const cs=cardShape(X,A.x,oy+i*(h+g),A.w,h,i);o.push(...cs.els,...cardText(X,cs,it))})}
  else if(mode==='grid'||(mode==='col'&&n>4)){const cols=pdf?2:(n<=3?n:(n===4?2:3)),rows=Math.ceil(n/cols),g=X.W*.025,cw=(A.w-g*(cols-1))/cols,ch=Math.min((A.h-g*(rows-1))/rows,pdf?X.H*.22:X.H*.5);items.forEach((it,i)=>{const cI=i%cols,rI=Math.floor(i/cols),x=A.x+A.w-cw-cI*(cw+g),y=A.y+rI*(ch+g),cs=cardShape(X,x,y,cw,ch,i);o.push(...cs.els,...cardText(X,cs,it,28*u))})}
  else if(mode==='col'){const g=X.W*.025,cw=(A.w-g*(n-1))/n,ch=A.h*.8;items.forEach((it,i)=>{const x=A.x+A.w-cw-i*(cw+g),cs=cardShape(X,x,A.y+A.h*.05,cw,ch,i);o.push(...cs.els,...cardText(X,cs,it,30*u))})}
  else{const g=X.W*.025,rest=items.slice(1),k=rest.length;if(pdf){const fh=A.h*.38,cs0=cardShape(X,A.x,A.y,A.w,fh,0);o.push(...cs0.els,...cardText(X,cs0,items[0],42*u));const rh=Math.min((A.h-fh-g*k)/k,X.H*.12);rest.forEach((it,i)=>{const cs=cardShape(X,A.x,A.y+fh+g+i*(rh+g),A.w,rh,i+1);o.push(...cs.els,...cardText(X,cs,it,28*u))})}
   else{const fw=A.w*.5,cs0=cardShape(X,A.x+A.w-fw,A.y,fw,A.h*.9,0);o.push(...cs0.els,...cardText(X,cs0,items[0],44));const rw=A.w-fw-g,rh=Math.min((A.h*.9-g*(k-1))/k,A.h*.3);rest.forEach((it,i)=>{const cs=cardShape(X,A.x,A.y+i*(rh+g),rw,rh,i+1);o.push(...cs.els,...cardText(X,cs,it,28))})}}
  return o},
 steps(X,A,items,v){const{T,R,E,c1,c2,c3,u,pdf}=X,n=items.length,o=[],mode=pdf?['v','n'][v%2]:['h','n','z'][v%3];
  if(mode==='h'){const cw=A.w/n,d=Math.min(cw*.5,110),y=A.y+A.h*.18;o.push(R(A.x+cw/2,y+d/2-2,A.w-cw,4,c3));items.forEach((t,i)=>{const cx=A.x+A.w-cw*(i+.5);o.push(E(cx-d/2,y,d,d,i%2?c2:c1,{anim:'zoom'}),T(String(i+1),cx-d/2,y,d,d,{size:46,bold:1,color:'#fff',align:'center',va:'middle',font:'Cairo'}),T(t,cx-cw*.46,y+d+X.H*.04,cw*.92,A.h*.5,{size:30,max:30,min:13,align:'center',anim:'up'}))})}
  else if(mode==='v'||mode==='z'){const rh=Math.min(A.h/n,pdf?X.H*.13:X.H*.17),bh=rh*.8;items.forEach((t,i)=>{const y=A.y+i*rh,right=mode==='v'||i%2===0,cx=right?A.x+A.w-bh:A.x;o.push(E(cx,y,bh,bh,i%2?c2:c1,{anim:'zoom'}),T(String(i+1),cx,y,bh,bh,{size:44*u,bold:1,color:'#fff',align:'center',va:'middle',font:'Cairo'}));if(i<n-1&&mode==='v')o.push(R(cx+bh/2-1.5,y+bh,3,rh-bh,c3));
   const tw=mode==='z'?A.w*.62:A.w-bh-X.W*.03;o.push(T(t,right?A.x+A.w-bh-X.W*.02-tw:A.x+bh+X.W*.02,y,tw,bh,{size:32*u,max:32*u,min:12,va:'middle',align:right?'right':'left',anim:right?'right':'left'}))})}
  else{const cols=pdf?1:n,cw=pdf?A.w:A.w/n,rh=pdf?Math.min(A.h/n,X.H*.14):A.h*.8;items.forEach((t,i)=>{const x=pdf?A.x:A.x+A.w-cw*(i+1),y=pdf?A.y+i*rh:A.y+A.h*.05;const nw=pdf?W_(X)*.2:cw;o.push(T(String(i+1).padStart(2,'0'),pdf?x+A.w-nw:x,y,pdf?nw:cw,pdf?rh:A.h*.35,{size:pdf?80*u:130,max:pdf?80*u:130,min:20,bold:1,color:i%2?c2:c1,align:pdf?'center':'right',va:'middle',font:'Cairo',op:.9,anim:'zoom'}),R(pdf?x:x+cw*.04,pdf?y+rh-2:y+A.h*.37,pdf?A.w:cw*.88,3,X.ink,{op:.25}),T(t,pdf?x:x+cw*.04,pdf?y:y+A.h*.4,pdf?A.w-nw:cw*.88,pdf?rh:A.h*.45,{size:30*u,max:30*u,min:12,va:pdf?'middle':'top',anim:'up'}))})}
  return o},
 stats(X,A,rows,v){const{T,R,E,c1,c2,c3,u,pdf}=X,n=rows.length,o=[],mode=X.cfg.card==='line'?'inline':['cards','inline'][v%2];
  if(mode==='cards'){const g=X.W*.03,cw=pdf?A.w:(A.w-g*(n-1))/n,ch=pdf?Math.min((A.h-g*(n-1))/n,X.H*.2):A.h*.7;rows.forEach((r,i)=>{const x=pdf?A.x:A.x+A.w-cw-i*(cw+g),y=pdf?A.y+i*(ch+g):A.y+(A.h-ch)/2,cs=cardShape(X,x,y,cw,ch,i);o.push(...cs.els);const nc=X.cfg.card==='solid'?'#ffffff':(i%2?c2:c1);
   o.push(T(r[1],x+cw*.06,y+ch*.12,cw*.88,ch*.52,{size:110*u,max:110*u,min:18,bold:1,color:X.cfg.card==='brutal'?'#111111':nc,align:'center',va:'middle',font:'Cairo',anim:'zoom'}),T(r[0],x+cw*.06,y+ch*.66,cw*.88,ch*.28,{size:30*u,max:30*u,min:12,color:cs.bc,align:'center',va:'middle',anim:'fade'}))})}
  else{const cw=pdf?A.w:A.w/n,ch=pdf?A.h/n:A.h*.7;rows.forEach((r,i)=>{const x=pdf?A.x:A.x+A.w-cw*(i+1),y=pdf?A.y+i*ch:A.y+(A.h-ch)/2;o.push(T(r[1],x+cw*.05,y+ch*.1,cw*.9,ch*.5,{size:130*u,max:130*u,min:18,bold:1,color:i%2?c2:c1,align:'center',va:'middle',font:'Cairo',anim:'zoom'}),T(r[0],x+cw*.05,y+ch*.62,cw*.9,ch*.25,{size:30*u,max:30*u,min:12,align:'center',va:'top',anim:'fade'}));if(pdf?i<n-1:i<n-1)o.push(pdf?R(x+cw*.3,y+ch-2,cw*.4,2,X.ink,{op:.3}):R(x-1,y+ch*.15,2,ch*.7,X.ink,{op:.25}))})}
  return o},
 chart(X,A,rows,v){const{T,R,c1,c2,c3,u,pdf}=X,o=[],n=rows.length,mx=Math.max(...rows.map(r=>r[1]),1),mode=['bars','cols'][v%2];
  if(mode==='bars'){const rh=Math.min(A.h/n,pdf?X.H*.09:X.H*.13),gap=rh*.3,lw=X.W*.24,vw=X.W*.1,tw=A.w-lw-vw-X.W*.02,bx=A.x+A.w-lw-10;rows.forEach((r,i)=>{const y=A.y+i*rh,bh=rh-gap,bw=Math.max(8,tw*(r[1]/mx));o.push(T(r[0],A.x+A.w-lw,y,lw,bh,{size:26*u,max:26*u,min:11,va:'middle',bold:1,anim:'right'}),R(bx-tw,y+bh*.15,tw,bh*.7,c3,{r:bh*.35}),R(bx-bw,y+bh*.15,bw,bh*.7,i%2?c2:c1,{r:bh*.35,anim:'right'}),T(r[2],A.x,y,vw,bh,{size:24*u,max:24*u,min:11,bold:1,va:'middle',align:'left',anim:'fade'}))})}
  else{const g=A.w*.04,cw=(A.w-g*(n-1))/n,bw=Math.min(cw*.7,160),ch=A.h*.68,base=A.y+A.h*.78;rows.forEach((r,i)=>{const x=A.x+A.w-cw*(i+1)-g*i+(cw-bw)/2,hh=Math.max(10,ch*(r[1]/mx));o.push(R(x,base-ch,bw,ch,c3,{r:bw*.15}),R(x,base-hh,bw,hh,i%2?c2:c1,{r:bw*.15,anim:'up'}),T(r[2],x-cw*.1,base-hh-A.h*.1,bw+cw*.2,A.h*.09,{size:28*u,max:28*u,min:10,bold:1,align:'center',va:'bottom',anim:'fade'}),T(r[0],x-cw*.15,base+A.h*.03,bw+cw*.3,A.h*.18,{size:24*u,max:24*u,min:10,align:'center',va:'top'}))});o.push(R(A.x,base,A.w,2,X.ink,{op:.4}))}
  return o},
 quote(X,A,q,who,v){const{T,R,E,c1,c2,c3,u,H,W}=X,o=[],mode=v%3;
  if(mode===0){o.push(T('”',A.x,H*.08,W*.3,H*.26,{size:200*u,max:200*u,min:60,color:c2,op:.45,bold:1,anim:'zoom'}),T(q,A.x+W*.03,H*.3,A.w-W*.06,H*.34,{size:48*u,max:48*u,min:18,bold:1,color:c1,align:'center',va:'middle',anim:'up'}));if(who)o.push(T('— '+who,A.x,H*.68,A.w,H*.08,{size:28*u,max:28*u,min:12,op:.7,align:'center',anim:'fade'}))}
  else if(mode===1){o.push(R(A.x+A.w-10*u,H*.25,10*u,H*.4,c2,{r:5}),T(q,A.x,H*.25,A.w-W*.04,H*.4,{size:46*u,max:46*u,min:18,bold:1,color:c1,va:'middle',anim:'right'}));if(who)o.push(T('— '+who,A.x,H*.68,A.w-W*.04,H*.08,{size:28*u,max:28*u,min:12,op:.7,anim:'fade'}))}
  else{o.push(R(A.x,H*.2,A.w,H*.5,c3,{r:30*u,anim:'zoom'}),E(A.x+A.w-W*.06,H*.17,W*.1,W*.1,c1),T('”',A.x+A.w-W*.06,H*.17,W*.1,W*.1,{size:90*u,color:'#fff',align:'center',va:'middle',bold:1,font:'Cairo'}),T(q,A.x+W*.05,H*.26,A.w-W*.1,H*.34,{size:42*u,max:42*u,min:16,bold:1,color:X.ink,align:'center',va:'middle',anim:'up'}));if(who)o.push(T('— '+who,A.x,H*.72,A.w,H*.07,{size:26*u,max:26*u,min:12,color:c1,bold:1,align:'center',anim:'fade'}))}
  return o},
 text(X,A,txt,v,bul){const{T,R,u,pdf}=X,o=[],two=!pdf&&v%2===1&&txt.length>120;
  if(two){const parts=txt.split('\n'),h=Math.ceil(parts.length/2);const g=X.W*.04,cw=(A.w-g)/2;o.push(T(parts.slice(0,h).join('\n'),A.x+cw+g,A.y,cw,A.h,{size:30,max:30,min:11,anim:'fade'}),T(parts.slice(h).join('\n')||' ',A.x,A.y,cw,A.h,{size:30,max:30,min:11,anim:'fade'}),R(A.x+cw+g/2-1,A.y+A.h*.05,2,A.h*.8,X.c2,{op:.6}))}
  else if(!bul&&v%2===1&&txt.length<260){o.push(R(A.x+A.w-8*u,A.y,8*u,Math.min(A.h,X.H*.5),X.c2,{r:4}),T(txt,A.x,A.y,A.w-X.W*.03,A.h,{size:38*u,max:38*u,min:11,anim:'fade'}))}
  else o.push(T(txt,A.x,A.y,A.w,A.h,{size:34*u,max:34*u,min:11,anim:'fade'}));return o}};
const W_=X=>X.W;
function coverEls(X,title,sub){const{T,R,E,W,H,c1,c2,c3,u,pdf,m,cfg}=X,o=[],tt=(x,y,w,h,col,o2={})=>T(title,x,y,w,h,{size:68*u,max:68*u,min:22*u,bold:1,color:col,va:'middle',anim:'up',...o2}),ss=(x,y,w,h,col,o2={})=>sub?T(sub,x,y,w,h,{size:30*u,max:30*u,min:12*u,color:col,op:.88,anim:'fade',...o2}):null,P=(a)=>a.filter(Boolean);
 switch(cfg.cover){
 case'full':o.push(R(0,0,W,H,c1),E(W*.55,-H*.15,W*.7,W*.7,c2,{op:.55}),E(-W*.1,H*.65,W*.35,W*.35,'#ffffff',{op:.12}),R(m,H*.62,W*.14,8,c2),tt(m,H*.28,W-2*m,H*.32,'#ffffff',{va:'bottom'}),ss(m,H*.66,W-2*m,H*.18,'#ffffff'));break;
 case'center':o.push(E(W*.5-W*.3,H*.5-W*.3,W*.6,W*.6,c3),E(W*.08,H*.1,W*.1,W*.1,c2,{op:.8}),E(W*.8,H*.72,W*.14,W*.14,c1,{op:.85}),E(W*.7,H*.12,W*.05,W*.05,c1,{op:.5}),tt(m*1.4,H*.3,W-2.8*m,H*.25,c1,{align:'center'}),R(W/2-W*.06,H*.57,W*.12,7,c2),ss(m*1.6,H*.61,W-3.2*m,H*.15,X.ink,{align:'center'}));break;
 case'band':o.push(R(0,H*.33,W,H*.34,c1),R(0,H*.33,W,H*.012,c2),R(0,H*.668,W,H*.012,c2),E(W*.04,H*.1,W*.08,W*.08,c2,{op:.7}),tt(m,H*.35,W-2*m,H*.3,'#ffffff'),ss(m,H*.72,W-2*m,H*.14,X.ink));break;
 case'frame':o.push(R(W*.05,H*.05,W*.9,H*.9,'',{stroke:c1,sw:Math.max(3,5*u)}),R(W*.065,H*.065,W*.87,H*.87,'',{stroke:c2,sw:1.5}),tt(m*1.3,H*.32,W-2.6*m,H*.24,c1,{align:'center',bold:0}),R(W/2-W*.05,H*.585,W*.1,3,c2),ss(m*1.5,H*.62,W-3*m,H*.14,X.ink,{align:'center'}),E(W/2-8,H*.84,16,16,c2));break;
 case'brutal':o.push(R(0,0,W,H,c3),R(m+14*u,H*.2+14*u,W-2*m,H*.4,'#111111',{r:18*u}),R(m,H*.2,W-2*m,H*.4,c2,{r:18*u,stroke:'#111111',sw:5*u}),E(W*.8,H*.12,W*.12,W*.12,c1,{stroke:'#111111',sw:5*u}),tt(m+W*.03,H*.22,W-2*m-W*.06,H*.36,'#111111'),ss(m,H*.7,W-2*m-W*.1,H*.15,'#111111',{op:1}));break;
 case'gradfull':o.push(R(0,0,W,H,'g:'+c1+','+c2),E(W*.6,-W*.1,W*.5,W*.5,'#ffffff',{op:.14}),E(-W*.1,H*.6,W*.45,W*.45,'#ffffff',{op:.1}),tt(m,H*.27,W-2*m,H*.26,'#ffffff',{align:'center'}),R(W/2-W*.05,H*.56,W*.1,6,'#ffffff'),ss(m*1.5,H*.6,W-3*m,H*.16,'#ffffff',{align:'center'}));break;
 case'editorial':o.push(T('01',W*.1,H*.02,W*.8,H*.5,{size:420*u,max:420*u,min:60,bold:1,color:c2,op:.22,align:'left',va:'middle',font:'Cairo'}),R(m,H*.08,W-2*m,3,X.ink),tt(m,H*.5,W-2*m,H*.28,X.ink,{va:'bottom',size:74*u,max:74*u}),R(m,H*.8,W*.1,6,c1),ss(m,H*.83,W-2*m,H*.1,X.ink));break;
 case'top':o.push(R(0,0,W,H*(pdf?.5:.56),c1),R(0,H*(pdf?.5:.56),W,H*.015,c2),E(W*.82,H*.05,W*.12,W*.12,c2,{op:.7}),tt(m,H*.12,W-2*m,H*(pdf?.3:.34),'#ffffff'),ss(m,H*(pdf?.56:.63),W-2*m,H*.15,X.ink));break;
 default:if(pdf){o.push(R(0,0,W,H*.43,c1),E(W*.64,H*.43-W*.2,W*.28,W*.28,c2,{op:.9}),E(W*.5,H*.43-W*.07,W*.1,W*.1,c3,{op:.9}),tt(m,H*.12,W-2*m,H*.24,'#ffffff'),R(m,H*.47,W*.12,6,c2),ss(m,H*.5,W-2*m,H*.18,X.ink))}
  else{o.push(R(0,0,W*.36,H,c1),E(-W*.08,H*.62,W*.3,W*.3,c2,{op:.9}),E(W*.2,-W*.05,W*.12,W*.12,c3,{op:.9}),tt(W*.42,H*.2,W*.5,H*.3,c1,{va:'bottom'}),R(W*.82,H*.53,W*.1,8,c2),ss(W*.42,H*.58,W*.5,H*.22,X.ink))}}
 return P(o)}
function dividerEls(X,t,v){const{T,R,E,W,H,c1,c2,c3,u,pdf,m}=X,o=[];
 if(v%2===0)o.push(E(pdf?W*.1:W*.62,pdf?H*.14:H*.1,pdf?W*.8:W*.55,pdf?W*.8:W*.55,c3,{op:.9}),T(t,m,H*.32,W-2*m,H*.3,{size:78*u,max:78*u,min:22,bold:1,color:c1,align:'center',va:'middle',anim:'zoom'}),R(W/2-W*.06,H*.64,W*.12,8,c2));
 else o.push(R(0,H*.3,W,H*.3,c1,{anim:'right'}),R(0,H*.6,W,H*.012,c2),T(t,m,H*.31,W-2*m,H*.28,{size:70*u,max:70*u,min:22,bold:1,color:'#ffffff',align:'center',va:'middle',anim:'zoom'}));return o}
function buildBlock(X,blk,kind,v,idx){const bd=blk.body.slice(),els=decorEls(X,idx);
 if(kind==='cover'){const ttl=blk.title||bd.shift()||'';const sub=bd.map(l=>l.replace(/^>\s*/,'')).join('\n');return coverEls(X,ttl,sub)}
 if(kind==='divider'){return[...els,...dividerEls(X,blk.title||'',v)]}
 const tb=titleBlock(X,blk.title,idx);let A=tb.area;els.push(...tb.els);
 {const im=blk.imk&&IMGC[blk.imk];if(im&&!['quote','stats','chart'].includes(kind)){const gap=X.m*.4,ch=34*X.u;
  if(X.pdf){const ih=Math.min(A.h*.3,A.w*.55);els.push({id:uid(),t:'image',src:im.src,x:A.x,y:A.y,w:A.w,h:ih,op:1,anim:'',cover:1},X.T(im.credit,A.x,A.y+ih+2,A.w,ch,{size:11*X.u,max:11*X.u,min:6,color:'#888888',align:'left'}));const d=ih+ch+gap;A={x:A.x,y:A.y+d,w:A.w,h:A.h-d}}
  else{const iw=A.w*.33;els.push({id:uid(),t:'image',src:im.src,x:A.x,y:A.y,w:iw,h:A.h-ch-4,op:1,anim:'',cover:1},X.T(im.credit,A.x,A.y+A.h-ch,iw,ch,{size:11*X.u,max:11*X.u,min:6,color:'#888888',align:'left'}));const d=iw+gap;A={x:A.x+d,y:A.y,w:A.w-d,h:A.h}}}}
 if(kind==='quote'){const q=bd[0].replace(/^>\s*/,'').replace(/^["“]|["”]$/g,'');const who=bd.slice(1).map(l=>l.replace(/^[-—–]\s*/,'')).join(' ');els.push(...LAY.quote(X,{x:A.x,y:A.y,w:A.w,h:A.h},q,who,v));return els}
 if(kind==='chart'){const rows=bd.map(l=>{const mm=l.match(KV);return[mm[1].trim(),parseFloat(AR2(mm[2]).replace(/[,%]/g,''))||0,mm[2].trim()]});els.push(...LAY.chart(X,A,rows,v));return els}
 if(kind==='stats'){const rows=bd.map(l=>{const mm=l.match(KV);return[mm[1].trim(),mm[2].trim()]});els.push(...LAY.stats(X,A,rows,v));return els}
 if(kind==='steps'){els.push(...LAY.steps(X,A,bd.map(clean),v));return els}
 if(kind==='cards'){els.push(...LAY.cards(X,A,bd.map(clean),v));return els}
 if(kind==='bullets'){els.push(...LAY.text(X,A,bd.map(l=>'• '+clean(l)).join('\n'),v,true));return els}
 els.push(...LAY.text(X,A,bd.join('\n'),v,false));return els}
const TRANS_BY={cover:'fade',divider:'zoom',quote:'fade',chart:'slide',stats:'zoom',steps:'slide',cards:'slide',bullets:'fade',text:'fade'};
function forceKind(blk){const k=blk.kind,b=blk.body;if(!k)return null;if(k==='divider')return'divider';if(!b.length)return null;
 if(k==='steps')return b.length>=2&&b.length<=6&&b.every(l=>NUM.test(l))?'steps':null;
 if(k==='cards')return b.length>=2&&b.length<=6?'cards':null;
 if(k==='bullets')return'bullets';if(k==='text')return'text';
 if(k==='stats')return b.length>=2&&b.length<=4&&b.every(l=>KV.test(l))?'stats':null;
 if(k==='chart')return b.length>=3&&b.length<=6&&b.every(l=>KV.test(l))?'chart':null;
 if(k==='quote')return/^>/.test(b[0])?'quote':null;return null}
function fitCount(blocks,n){n=Math.max(0,Math.min(40,Math.round(+n||0)));if(!n||!blocks.length)return blocks;const len=b=>b.body.join(' ').length+(b.title||'').length;
 while(blocks.length>n&&blocks.length>1){let bi=1,bl=1e9;for(let i=1;i<blocks.length;i++){const l=len(blocks[i])+len(blocks[i-1]);if(l<bl){bl=l;bi=i}}const a=blocks[bi-1],b=blocks[bi];if(b.title)a.body.push('- '+b.title);for(const l of b.body)a.body.push(/^\s*([-•*]|\d+[.)])\s/.test(l)||/^>/.test(l)||/[:：]\s*\d/.test(l)?l:'- '+l);blocks.splice(bi,1)}
 let guard=0;while(blocks.length<n&&guard++<60){let bi=-1,bl=0;blocks.forEach((b,i)=>{if(i===0&&blocks.length>1)return;const parts=b.body.length>=2?b.body.length:(b.body.length===1&&/[.!؟?،]\s*\S/.test(b.body[0])&&b.body[0].length>60?2:0);const sc=parts?len(b):0;if(sc>bl){bl=sc;bi=i}});
  if(bi<0){if(!blocks.some(b=>b.__end)){blocks.push({title:'شكراً لكم',body:[],i:0,__end:1});continue}break}
  const b=blocks[bi];let A,B;if(b.body.length>=2){const h=Math.ceil(b.body.length/2);A=b.body.slice(0,h);B=b.body.slice(h)}else{const t=b.body[0],m=t.length/2;let cut=-1,bd=1e9;const re=/[.!؟?،]\s+/g;let x;while((x=re.exec(t))){const p=x.index+x[0].length;if(Math.abs(p-m)<bd){bd=Math.abs(p-m);cut=p}}if(cut<=0||cut>=t.length){bl=0;b.body=[t];guard+=5;continue}A=[t.slice(0,cut).trim()];B=[t.slice(cut).trim()]}
  b.body=A;blocks.splice(bi+1,0,{title:(b.title?b.title+' (تابع)':null),body:B,i:0})}
 blocks.forEach((b,i)=>b.i=i);return blocks}
function generate(src,theme,style,fmt,seed,nt){const X=mkCtx(theme,style,fmt),blocks=fitCount(parse(src),nt!=null?nt:((typeof S!=='undefined'&&S.target))||0),pages=[],cnt={};seed=seed||0;
 let li=0;const useAuto=typeof S!=='undefined'&&S.imgMode&&S.localImgs&&S.localImgs.length&&!blocks.some(b=>b.img);
 blocks.forEach((blk,i)=>{if(useAuto&&i>0&&i%2===1&&li<S.localImgs.length&&blk.body.length&&blk.kind!=='divider')blk.img=S.localImgs[li++];blk.imk='';if(typeof S!=='undefined'&&S.imgMode&&i>0){const ik=imgKey(blk);if(IMGC[ik])blk.imk=ik}const kind=i===0?'cover':(forceKind(blk)||classify(blk));cnt[kind]=(cnt[kind]||0);const v=cnt[kind]+seed+(style%3);cnt[kind]++;
  const els=buildBlock(X,blk,kind,v,i);pages.push({bg:'#ffffff',els,trans:TRANS_BY[kind]||'fade',meta:{blk,kind,v,i}})});
 if(!pages.length)pages.push({bg:'#ffffff',els:[],trans:''});
 return{fmt,W:X.W,H:X.H,theme:{...theme},style,pn:true,src,pages,target:((typeof S!=='undefined'&&S.target))||0}}
function regenPage(doc,pi,dv){const pg=doc.pages[pi];if(!pg.meta)return false;const m=pg.meta,X=mkCtx(m.th||doc.theme,m.sty!=null?m.sty:doc.style,doc.fmt);m.v+=dv;pg.els=buildBlock(X,m.blk,m.kind,m.v,m.i);return true}

/* ---------- drawing (canvas) ---------- */
function paint(ctx,fill,x,y,w,h){if(fill&&fill.startsWith('g:')){const[a,c]=fill.slice(2).split(',');const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,c);return g}return fill}
async function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
async function drawPage(ctx,pg,doc,sc,idx){const{W,H}=doc;ctx.save();ctx.scale(sc,sc);
 ctx.fillStyle=paint(ctx,pg.bg||'#fff',0,0,W,H);ctx.fillRect(0,0,W,H);
 for(const e of pg.els){ctx.save();ctx.globalAlpha=e.op??1;
  if(e.t==='rect'||e.t==='ellipse'){ctx.beginPath();if(e.t==='ellipse')ctx.ellipse(e.x+e.w/2,e.y+e.h/2,Math.abs(e.w/2),Math.abs(e.h/2),0,0,7);else if(e.r)ctx.roundRect(e.x,e.y,e.w,e.h,Math.min(e.r,e.w/2,e.h/2));else ctx.rect(e.x,e.y,e.w,e.h);
   if(e.fill){ctx.fillStyle=paint(ctx,e.fill,e.x,e.y,e.w,e.h);ctx.fill()}if(e.stroke&&e.sw){ctx.strokeStyle=e.stroke;ctx.lineWidth=e.sw;ctx.stroke()}}
  else if(e.t==='image'){try{const im=await loadImg(e.src);if(e.cover){const ir=im.width/im.height,er=e.w/e.h;let sx=0,sy=0,sw=im.width,sh=im.height;if(ir>er){sw=im.height*er;sx=(im.width-sw)/2}else{sh=im.width/er;sy=(im.height-sh)/2}ctx.drawImage(im,sx,sy,sw,sh,e.x,e.y,e.w,e.h)}else ctx.drawImage(im,e.x,e.y,e.w,e.h)}catch(_){}}
  else if(e.t==='text'){const ls=lines(e,e.size),lh=e.size*1.35,th=ls.length*lh,top=e.y+(e.va==='middle'?(e.h-th)/2:e.va==='bottom'?e.h-th:0);
   ctx.font=fontStr(e,e.size);ctx.fillStyle=e.color;ctx.textBaseline='middle';ctx.direction=isRTL(e.text)?'rtl':'ltr';ctx.textAlign=e.align;
   const px=e.align==='center'?e.x+e.w/2:e.align==='right'?e.x+e.w:e.x;ls.forEach((l,i)=>ctx.fillText(l,px,top+(i+.5)*lh))}
  ctx.restore()}
 if(doc.pn&&idx>0&&doc.pn!==0){ctx.font=`600 ${W*.017}px Cairo`;ctx.fillStyle=doc.theme.c1;ctx.globalAlpha=.7;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='ltr';ctx.fillText(String(idx+1),W/2,H-H*(W>1000?.035:.022))}
 if(doc.wm){ctx.globalAlpha=.08;ctx.fillStyle=INK;ctx.font=`800 ${W*.12}px Cairo`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=isRTL(doc.wm)?'rtl':'ltr';ctx.translate(W/2,H/2);ctx.rotate(-.5);ctx.fillText(doc.wm,0,0)}
 ctx.restore()}
async function pageCanvas(doc,idx,sc){const c=document.createElement('canvas');c.width=Math.round(doc.W*sc);c.height=Math.round(doc.H*sc);await drawPage(c.getContext('2d'),doc.pages[idx],doc,sc,idx);return c}

/* ---------- DOM render ---------- */
const bgCss=f=>f&&f.startsWith('g:')?`linear-gradient(135deg,${f.slice(2).split(',')[0]},${f.slice(2).split(',')[1]})`:(f||'transparent');
function elNode(e,anim){const d=document.createElement('div');d.className='el'+(e.t==='text'?' txt':'');d.dataset.id=e.id;
 Object.assign(d.style,{left:e.x+'px',top:e.y+'px',width:e.w+'px',height:e.h+'px',opacity:e.op??1});
 if(e.t==='text'){Object.assign(d.style,{fontSize:e.size+'px',color:e.color,fontWeight:e.bold?700:400,textAlign:e.align,fontFamily:fam(e.font||'Cairo'),direction:isRTL(e.text)?'rtl':'ltr',justifyContent:e.va==='middle'?'center':e.va==='bottom'?'flex-end':'flex-start'});d.textContent=e.text}
 else if(e.t==='image'){d.style.background=e.cover?`url(${e.src}) center/cover no-repeat`:`url(${e.src}) center/100% 100% no-repeat`}
 else{d.style.background=bgCss(e.fill);if(e.t==='ellipse')d.style.borderRadius='50%';else if(e.r)d.style.borderRadius=Math.min(e.r,e.w/2,e.h/2)+'px';if(e.stroke&&e.sw)d.style.border=e.sw+'px solid '+e.stroke}
 return d}
function buildPage(host,doc,idx,opts={}){host.innerHTML='';host.style.width=doc.W+'px';host.style.height=doc.H+'px';host.style.background=bgCss(doc.pages[idx].bg);
 const pg=doc.pages[idx];let ai=0;
 for(const e of pg.els){const n=elNode(e);if(opts.anim&&e.anim){n.classList.add('a-'+e.anim);n.style.animationDelay=(0.25+Math.min(ai++*.2,2.4))+'s'}host.appendChild(n)}
 if(doc.pn&&idx>0){const n=document.createElement('div');Object.assign(n.style,{position:'absolute',left:0,width:doc.W+'px',textAlign:'center',top:(doc.H-doc.H*(doc.W>1000?.035:.022)-doc.W*.012)+'px',fontSize:doc.W*.017+'px',fontWeight:600,color:doc.theme.c1,opacity:.7,direction:'ltr',lineHeight:'1',pointerEvents:'none'});n.style.height=doc.W*.024+'px';n.textContent=idx+1;host.appendChild(n)}
 if(doc.wm){const n=document.createElement('div');Object.assign(n.style,{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:doc.W*.12+'px',fontWeight:800,color:INK,opacity:.08,transform:'rotate(-28.6deg)',pointerEvents:'none',whiteSpace:'nowrap'});n.textContent=doc.wm;host.appendChild(n)}}
let SC=1;
function fitStage(){const doc=S.doc;if(!doc)return;const st=$('#stage');const w=st.clientWidth-20,h=st.clientHeight-20;SC=Math.min(w/doc.W,h/doc.H);const wr=$('#pgwrap');wr.style.width=doc.W*SC+'px';wr.style.height=doc.H*SC+'px';const pg=$('#pg');pg.style.transform=`scale(${SC})`;pg.style.setProperty('--s',SC)}
const cur=()=>S.doc.pages[S.page];
const selEl=()=>cur().els.find(e=>e.id===S.sel);
function render(){const doc=S.doc;if(!doc)return;fitStage();buildPage($('#pg'),doc,S.page);
 $('#cnt').textContent=(S.page+1)+'/'+doc.pages.length;$('#undo').disabled=!S.hist.length;$('#redo').disabled=!S.fut.length;
 const e=selEl();if(!e)S.sel=null;drawSel();selBar();persist()}
function drawSel(){$$('#pg .sel').forEach(n=>n.remove());const e=selEl();if(!e)return;const s=document.createElement('div');s.className='sel';Object.assign(s.style,{left:e.x+'px',top:e.y+'px',width:e.w+'px',height:e.h+'px'});
 const hs=10/SC;[[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>{const h=document.createElement('div');h.className='hd';h.dataset.c=a+''+b;Object.assign(h.style,{left:`calc(${a*100}% - ${hs}px)`,top:`calc(${b*100}% - ${hs}px)`});s.appendChild(h)});$('#pg').appendChild(s)}
const SNAP=()=>JSON.stringify({p:S.doc.pages,t:S.doc.theme,pn:S.doc.pn,wm:S.doc.wm,W:S.doc.W,H:S.doc.H,fmt:S.doc.fmt,style:S.doc.style});
function snap(){S.hist.push(SNAP());if(S.hist.length>40)S.hist.shift();S.fut=[]}
function restore(j){const o=JSON.parse(j);S.doc.pages=o.p;S.doc.theme=o.t;S.doc.pn=o.pn;S.doc.wm=o.wm;Object.assign(S.doc,{W:o.W,H:o.H,fmt:o.fmt,style:o.style});S.page=Math.min(S.page,S.doc.pages.length-1)}
function undo(){if(!S.hist.length)return;S.fut.push(SNAP());restore(S.hist.pop());render()}
function redo(){if(!S.fut.length)return;S.hist.push(SNAP());restore(S.fut.pop());render()}

/* ---------- pointer editing ---------- */
let drag=null,lastTap={id:null,t:0};
$('#pg').addEventListener('pointerdown',ev=>{const hd=ev.target.closest('.hd'),n=ev.target.closest('.el');const e=cur().els;
 if(hd){const el=selEl();snap();drag={mode:'rs',c:hd.dataset.c,el,sx:ev.clientX,sy:ev.clientY,o:{...el}};ev.target.setPointerCapture(ev.pointerId);ev.preventDefault();return}
 if(n){const el=e.find(x=>x.id===n.dataset.id);const now=Date.now();if(lastTap.id===el.id&&now-lastTap.t<350&&el.t==='text'){S.sel=el.id;drawSel();selBar();editText();lastTap={id:null,t:0};return}lastTap={id:el.id,t:now};
  S.sel=el.id;drag={mode:'mv',el,sx:ev.clientX,sy:ev.clientY,o:{...el},moved:false,snapped:false};drawSel();selBar();$('#pg').setPointerCapture(ev.pointerId);ev.preventDefault()}
 else{S.sel=null;drawSel();selBar()}});
$('#pg').addEventListener('pointermove',ev=>{if(!drag)return;const dx=(ev.clientX-drag.sx)/SC,dy=(ev.clientY-drag.sy)/SC,el=drag.el,o=drag.o;
 if(drag.mode==='mv'){if(!drag.moved&&Math.hypot(dx,dy)<4/SC)return;if(!drag.snapped){snap();drag.snapped=true}drag.moved=true;el.x=o.x+dx;el.y=o.y+dy}
 else{const c=drag.c,L=c[0]==='0',T=c[1]==='0';let x=o.x,y=o.y,w=o.w,h=o.h;
  if(el.t==='text'){const nw=Math.max(30,o.w+(L?-dx:dx)*(1));const k=nw/o.w;w=nw;h=o.h*k;el.size=Math.max(6,o.size*k);if(L)x=o.x+o.w-w;if(T)y=o.y+o.h-h}
  else{w=Math.max(10,o.w+(L?-dx:dx));h=Math.max(10,o.h+(T?-dy:dy));if(L)x=o.x+o.w-w;if(T)y=o.y+o.h-h}
  Object.assign(el,{x,y,w,h})}
 const nd=$(`#pg .el[data-id="${el.id}"]`);if(nd){const f=elNode(el);nd.replaceWith(f)}drawSel()});
const endDrag=()=>{if(drag){drag=null;render()}};
$('#pg').addEventListener('pointerup',endDrag);$('#pg').addEventListener('pointercancel',endDrag);
$('#stage').addEventListener('pointerdown',ev=>{if(ev.target.id==='stage'){S.sel=null;drawSel();selBar()}});
addEventListener('keydown',ev=>{if($('#editor').hidden||!$('#sheet').hidden||$('#present').hidden===false||/INPUT|TEXTAREA/.test(ev.target.tagName))return;
 const e=selEl(),k=ev.key,ctrl=ev.ctrlKey||ev.metaKey;
 if(ctrl&&k==='z'){undo();ev.preventDefault()}else if(ctrl&&(k==='y'||(ev.shiftKey&&k==='Z'))){redo();ev.preventDefault()}
 else if(ctrl&&k==='d'&&e){dupEl();ev.preventDefault()}else if(ctrl&&k==='c'&&e){S.clip=JSON.parse(JSON.stringify(e))}
 else if(ctrl&&k==='v'&&S.clip){snap();const n={...JSON.parse(JSON.stringify(S.clip)),id:uid()};n.x+=20;n.y+=20;cur().els.push(n);S.sel=n.id;render()}
 else if(e&&(k==='Delete'||k==='Backspace')){delEl()}
 else if(e&&k.startsWith('Arrow')){snap();const d=ev.shiftKey?10:2;if(k==='ArrowLeft')e.x-=d;if(k==='ArrowRight')e.x+=d;if(k==='ArrowUp')e.y-=d;if(k==='ArrowDown')e.y+=d;render();ev.preventDefault()}
 else if(k==='Enter'&&e&&e.t==='text')editText()});

/* ---------- element actions ---------- */
function delEl(){const e=selEl();if(!e)return;snap();cur().els=cur().els.filter(x=>x!==e);S.sel=null;render()}
function dupEl(){const e=selEl();if(!e)return;snap();const n={...JSON.parse(JSON.stringify(e)),id:uid()};n.x+=24;n.y+=24;cur().els.push(n);S.sel=n.id;render()}
function layer(d){const e=selEl();if(!e)return;snap();const a=cur().els,i=a.indexOf(e);a.splice(i,1);a.splice(d>0?a.length:0,0,e);render()}
function addEl(e){snap();const{W,H}=S.doc;e.id=uid();e.x=e.x??(W-e.w)/2;e.y=e.y??(H-e.h)/2;cur().els.push(e);S.sel=e.id;render()}
function newText(text,size,bold,color){const{W,H}=S.doc,u=W/1280,e={t:'text',text,size:size*u,bold,color:color||INK,font:'Cairo',align:isRTL(text)?'right':'left',va:'top',w:W*.6,h:0,op:1,anim:''};e.h=textH({...e,w:e.w},e.size)+10;return e}
function editText(){const e=selEl();if(!e||e.t!=='text')return;snap();
 openSheet('تعديل النص',`<textarea id="tx" style="min-height:150px">${e.text.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</textarea><div class="row"><button class="act lt" id="fit">ملاءمة الخط للمربع</button><button class="act" id="ok">تمام</button></div>`,()=>{const t=$('#tx');t.focus();t.oninput=()=>{e.text=t.value;render()};$('#fit').onclick=()=>{autoFit(e,e.size*3,8);render()};$('#ok').onclick=closeSheet})}
function pickColor(key){return ev=>{const e=selEl();if(!e)return;if(!ev.target._s){snap();ev.target._s=1}e[key]=ev.target.value;if(key==='color'&&e.t==='text'){}buildPage($('#pg'),S.doc,S.page);drawSel();}}
function selBar(){const bar=$('#selbar'),e=selEl();if(!e){bar.hidden=true;bar.innerHTML='';fitStageSoon();return}bar.hidden=false;
 const B=(id,ic,lb,cls='')=>`<button class="sb ${cls}" id="${id}"><b>${ic}</b>${lb}</button>`;
 const C=(id,ic,lb,val)=>`<label class="sb"><b>${ic}</b>${lb}<input type="color" id="${id}" value="${/^#[0-9a-f]{6}$/i.test(val)?val:'#4f46e5'}"></label>`;
 let h='';
 if(e.t==='text')h+=B('bEdit','✎','تعديل')+B('bBig','A+','أكبر')+B('bSm','A−','أصغر')+B('bBold','B','عريض')+B('bAl','☰','محاذاة')+C('cCol','🎨','لون',e.color)+B('bFont','Aa','الخط')+B('bFit','⤢','ملاءمة');
 else if(e.t!=='image')h+=C('cFill','🎨','لون',e.fill&&!e.fill.startsWith('g:')?e.fill:S.doc.theme.c1)+C('cStr','▢','حدود',e.stroke||'#000000')+B('bRad','◜','استدارة');
 h+=B('bOp','◐','شفافية')+B('bDup','⧉','نسخ')+B('bUp','⬆','لقدام')+B('bDn','⬇','لورا')+B('bDel','🗑','حذف','red');
 bar.innerHTML=h;const g=id=>$('#'+id);
 const on=(id,f)=>{const n=g(id);if(n)n.onclick=()=>{snap();f();render()}};
 on('bBig',()=>{e.size*=1.1});on('bSm',()=>{e.size/=1.1});on('bBold',()=>{e.bold=!e.bold});
 on('bAl',()=>{e.align=e.align==='right'?'center':e.align==='center'?'left':'right'});
 on('bFont',()=>{e.font=FONTS[(FONTS.indexOf(e.font||'Cairo')+1)%FONTS.length]});
 on('bFit',()=>{autoFit(e,e.size*2.5,8)});on('bRad',()=>{const m=Math.min(e.w,e.h)/2;e.r=!e.r?m*.25:e.r<m*.9?m:0});
 on('bOp',()=>{const v=[1,.75,.5,.25];e.op=v[(v.indexOf(e.op??1)+1)%4]||1});
 if(g('bEdit'))g('bEdit').onclick=editText;if(g('bDup'))g('bDup').onclick=dupEl;g('bUp').onclick=()=>layer(1);g('bDn').onclick=()=>layer(-1);g('bDel').onclick=delEl;
 [['cCol','color'],['cFill','fill'],['cStr','stroke']].forEach(([id,k])=>{const n=g(id);if(n){n.oninput=pickColor(k);n.onchange=()=>{if(k==='stroke'&&!e.sw)e.sw=4;render()}}});
 fitStageSoon()}
let fsT;function fitStageSoon(){clearTimeout(fsT);fsT=setTimeout(()=>{fitStage();drawSel()},30)}
addEventListener('resize',fitStageSoon);

/* ---------- sheets ---------- */
function openSheet(t,html,mount){$('#shT').textContent=t;$('#shC').innerHTML=html;$('#sheet').hidden=false;mount&&mount()}
function closeSheet(){$('#sheet').hidden=true;$('#shC').innerHTML='';fitStageSoon()}
$('#shX').onclick=closeSheet;$('.sh-bg').onclick=closeSheet;
const EMO='⭐ ❤️ ✅ ❌ ⚡ 🔥 💡 🎯 🚀 📈 📊 🏆 💰 🔒 🌍 📌 ⏰ 📅 👍 🎓 💻 📱 🛒 🤝 ✨ 🌟 🧠 📝 ➡️ ⬅️ 🔔'.split(' ');
function sheetAdd(){openSheet('إضافة',`<div class="grid">
<button class="gi" data-a="title"><b>T</b>عنوان</button><button class="gi" data-a="body"><b>¶</b>نص</button><button class="gi" data-a="list"><b>•</b>قائمة</button>
<button class="gi" data-a="rect"><b>▭</b>مستطيل</button><button class="gi" data-a="round"><b>▢</b>زوايا مدورة</button><button class="gi" data-a="circle"><b>●</b>دائرة</button>
<button class="gi" data-a="line"><b>━</b>خط</button><button class="gi" data-a="grad"><b>🌈</b>شريط متدرج</button><button class="gi" data-a="img"><b>🖼️</b>صورة</button>
<button class="gi" data-a="chart"><b>📊</b>رسم بياني</button><button class="gi" data-a="pn"><b>🔢</b>ترقيم الصفحات</button><button class="gi" data-a="wm"><b>💧</b>علامة مائية</button></div>
<div class="lab">أيقونات</div><div class="grid">${EMO.map(x=>`<button class="gi emo" data-e="${x}">${x}</button>`).join('')}</div>`,()=>{
 const{W,H}=S.doc,th=S.doc.theme;
 $$('#shC [data-e]').forEach(b=>b.onclick=()=>{closeSheet();addEl({t:'text',text:b.dataset.e,size:100*W/1280,color:INK,font:'Cairo',align:'center',va:'middle',w:W*.18,h:W*.18,op:1,anim:''})});
 $$('#shC [data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
  if(a==='img'){closeSheet();$('#imgIn').click();return}
  if(a==='chart'){chartSheet();return}
  if(a==='pn'){snap();S.doc.pn=!S.doc.pn;closeSheet();render();return}
  if(a==='wm'){const t=prompt('اكتب كلمة العلامة المائية (فاضي = إلغاء)',S.doc.wm||'');if(t!==null){snap();S.doc.wm=t.trim();render()}closeSheet();return}
  closeSheet();
  if(a==='title')addEl(newText('عنوان جديد',60,true,th.c1));
  if(a==='body')addEl(newText('اكتب هنا',30,false));
  if(a==='list')addEl(newText('• النقطة الأولى\n• النقطة التانية\n• النقطة التالتة',30,false));
  if(a==='rect')addEl({t:'rect',w:W*.3,h:H*.18,fill:th.c1,r:0,op:1,stroke:'',sw:0});
  if(a==='round')addEl({t:'rect',w:W*.3,h:H*.18,fill:th.c2,r:30,op:1,stroke:'',sw:0});
  if(a==='circle')addEl({t:'ellipse',w:W*.2,h:W*.2,fill:th.c1,op:1,stroke:'',sw:0});
  if(a==='line')addEl({t:'rect',w:W*.5,h:5,fill:th.c1,r:0,op:1});
  if(a==='grad')addEl({t:'rect',w:W*.6,h:H*.15,fill:'g:'+th.c1+','+th.c2,r:24,op:1})})})}
$('#imgIn').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;const url=URL.createObjectURL(f);const im=await loadImg(url);const mx=1400,k=Math.min(1,mx/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 const src=c.toDataURL('image/jpeg',.85),{W,H}=S.doc,r=Math.min(W*.6/im.width,H*.5/im.height);addEl({t:'image',src,w:im.width*r,h:im.height*r,op:1,anim:''})};
function chartSheet(){openSheet('رسم بياني',`<div class="lab">كل سطر: الاسم: الرقم</div><textarea id="ch" style="min-height:130px">يناير: 40\nفبراير: 65\nمارس: 90</textarea><div class="row"><button class="act" id="ok">أضف</button></div>`,()=>{$('#ok').onclick=()=>{const rows=$('#ch').value.split('\n').map(l=>l.match(KV)).filter(Boolean).map(m=>[m[1].trim(),parseFloat(AR2(m[2]).replace(/[,%]/g,''))||0]);if(!rows.length)return;closeSheet();snap();
 const{W,H,theme:th}=S.doc,b=builders(th,W,H),{T,R}=b,mx=Math.max(...rows.map(r=>r[1]),1),x0=W*.1,x1=W*.9,ar=H*.5,y0=H*.25,n=rows.length,rh=Math.min(ar/n,H*.12);
 rows.forEach((r,i)=>{const y=y0+i*rh,bh=rh*.7,lw=W*.2,bw=(x1-x0-lw-W*.08)*(r[1]/mx);cur().els.push(T(r[0],x1-lw,y,lw,bh,{size:24*b.u,max:24*b.u,min:10,va:'middle',bold:1}),R(x1-lw-10-bw,y+bh*.1,Math.max(6,bw),bh*.8,i%2?th.c2:th.c1,{r:bh*.3,anim:'right'}),T(String(r[1]),x0,y,W*.08,bh,{size:22*b.u,max:22*b.u,min:10,va:'middle',bold:1,align:'left'}))});render()}})}
function sheetDesign(){const doc=S.doc,th=doc.theme,pg=cur();
 openSheet('تصميم',`<div class="lab">ألوان جاهزة</div><div class="pal" id="dp">${PALS.map((p,i)=>`<button class="sw" data-i="${i}">${p.map(c=>`<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div>
 <div class="cols"><label>أساسي<input type="color" id="d1" value="${th.c1}"></label><label>مكمّل<input type="color" id="d2" value="${th.c2}"></label><label>فاتح<input type="color" id="d3" value="${th.c3}"></label></div>
 <div class="lab">لون الصفحة (الافتراضي أبيض)</div><div class="cl"><input type="color" id="pbg" value="${/^#/.test(pg.bg)?pg.bg:'#ffffff'}" style="width:70px"><button class="act lt" id="pbgR">أبيض</button><button class="act lt" id="pbgG">متدرج</button></div>
 <div class="row"><button class="act" id="pbgA">طبّق على الصفحة دي</button><button class="act lt" id="pbgAll">على كل الصفحات</button></div>
 ${doc.src?`<div class="lab">ستايل التصميم</div><div class="chips">${STYLES.map((s,i)=>`<button class="chip ${doc.style===i?'on':''}" data-st="${i}">${s}</button>`).join('')}</div><div class="row"><button class="act lt" id="regen">🎲 ابني التصميم تاني (يمسح تعديلاتك)</button></div>`:''}`,()=>{
 const recolor=nt=>{snap();const map={};['c1','c2','c3'].forEach(k=>map[th[k].toLowerCase()]=nt[k]);const rp=s=>typeof s==='string'?s.replace(/#[0-9a-f]{6}/gi,m=>map[m.toLowerCase()]||m):s;
  doc.pages.forEach(p=>{p.bg=rp(p.bg);p.els.forEach(e=>{e.fill=rp(e.fill);e.color=rp(e.color);e.stroke=rp(e.stroke)})});doc.theme={...nt};closeSheet();render()};
 $$('#dp .sw').forEach(b=>b.onclick=()=>{const p=PALS[b.dataset.i];recolor({c1:p[0],c2:p[1],c3:p[2]})});
 ['d1','d2','d3'].forEach((id,i)=>$('#'+id).onchange=()=>{const nt={...th};nt['c'+(i+1)]=$('#'+id).value;recolor(nt)});
 const setBg=(v,all)=>{snap();(all?doc.pages:[pg]).forEach(p=>p.bg=v);closeSheet();render()};
 $('#pbgA').onclick=()=>setBg($('#pbg').value,false);$('#pbgAll').onclick=()=>setBg($('#pbg').value,true);$('#pbgR').onclick=()=>setBg('#ffffff',false);$('#pbgG').onclick=()=>setBg('g:'+th.c3+',#ffffff',false);
 $$('#shC [data-st]').forEach(b=>b.onclick=()=>regen(+b.dataset.st));if($('#regen'))$('#regen').onclick=()=>regen(Math.floor(Math.random()*STYLES.length))})}
function regen(st){if(!confirm('هيتبني التصميم من الأول وتعديلاتك هتتمسح. متأكد؟'))return;snap();const d=generate(S.doc.src,S.doc.theme,st,S.doc.fmt);d.wm=S.doc.wm;S.doc.pages=d.pages;S.doc.style=st;S.page=0;S.sel=null;closeSheet();render()}
function sheetPages(){const doc=S.doc;openSheet('الصفحات',`<div class="grid" id="th" style="grid-template-columns:repeat(auto-fill,minmax(${doc.W>doc.H?150:100}px,1fr))"></div>
 <div class="row"><button class="act" id="pAdd">➕ صفحة بيضا</button><button class="act lt" id="pDup">⧉ كرر</button><button class="act lt" id="pL">› قدّم</button><button class="act lt" id="pR">‹ أخّر</button><button class="act dg" id="pDel">🗑 احذف</button></div>`,()=>{
 const g=$('#th');doc.pages.forEach((p,i)=>{const b=document.createElement('button');b.className='th'+(i===S.page?' on':'');const w=doc.W>doc.H?150:100,k=w/doc.W;b.style.width=w+'px';b.style.height=doc.H*k+'px';const h=document.createElement('div');h.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;direction:rtl;transform:scale('+k+')';buildPage(h,doc,i);b.appendChild(h);const s=document.createElement('small');s.textContent=i+1;b.appendChild(s);b.onclick=()=>{S.page=i;S.sel=null;closeSheet();render()};g.appendChild(b)});
 const mv=d=>{const i=S.page,j=i+d;if(j<0||j>=doc.pages.length)return;snap();[doc.pages[i],doc.pages[j]]=[doc.pages[j],doc.pages[i]];S.page=j;closeSheet();render();sheetPages()};
 $('#pAdd').onclick=()=>{snap();doc.pages.splice(S.page+1,0,{bg:'#ffffff',els:[],trans:''});S.page++;S.sel=null;closeSheet();render()};
 $('#pDup').onclick=()=>{snap();const c=JSON.parse(JSON.stringify(cur()));c.els.forEach(e=>e.id=uid());doc.pages.splice(S.page+1,0,c);S.page++;closeSheet();render()};
 $('#pL').onclick=()=>mv(-1);$('#pR').onclick=()=>mv(1);
 $('#pDel').onclick=()=>{if(doc.pages.length<2){alert('لازم تفضل صفحة واحدة على الأقل');return}if(!confirm('تحذف الصفحة دي؟'))return;snap();doc.pages.splice(S.page,1);S.page=Math.min(S.page,doc.pages.length-1);S.sel=null;closeSheet();render()}})}
function sheetAnim(){const e=selEl(),pg=cur();openSheet('الحركة',`<div class="lab">${e?'حركة العنصر المحدد':'اختار عنصر في الصفحة الأول عشان تحط له حركة'}</div>
 ${e?`<div class="chips">${ANIMS.map(a=>`<button class="chip ${((e.anim||'')===a[0])?'on':''}" data-an="${a[0]}">${a[1]}</button>`).join('')}</div><div class="row"><button class="act lt" id="anAll">طبّق النوع ده على كل عناصر الصفحة</button></div>`:''}
 <div class="lab">حركة الانتقال للصفحة دي</div><div class="chips">${TRANS.map(a=>`<button class="chip ${((pg.trans||'')===a[0])?'on':''}" data-tr="${a[0]}">${a[1]}</button>`).join('')}</div>
 <div class="row"><button class="act lt" id="trAll">الانتقال ده على كل الصفحات</button><button class="act" id="try">▶ جرّب العرض</button></div>`,()=>{
 let curA=e?e.anim||'':'';$$('#shC [data-an]').forEach(b=>b.onclick=()=>{snap();e.anim=curA=b.dataset.an;closeSheet();render();sheetAnim()});
 if($('#anAll'))$('#anAll').onclick=()=>{snap();pg.els.forEach(x=>{if(x.t!=='image'||1)x.anim=curA});closeSheet();render()};
 $$('#shC [data-tr]').forEach(b=>b.onclick=()=>{snap();pg.trans=b.dataset.tr;closeSheet();render();sheetAnim()});
 $('#trAll').onclick=()=>{snap();S.doc.pages.forEach(p=>p.trans=pg.trans||'');closeSheet();render()};$('#try').onclick=()=>{closeSheet();present(S.page)}})}
$$('#bottom button').forEach(b=>b.onclick=()=>({add:sheetAdd,design:sheetDesign,pages:sheetPages,anim:sheetAnim,cmd:sheetCmd})[b.dataset.s]());
$('#undo').onclick=undo;$('#redo').onclick=redo;
$('#pPrev').onclick=()=>{if(S.page>0){S.page--;S.sel=null;render()}};$('#pNext').onclick=()=>{if(S.page<S.doc.pages.length-1){S.page++;S.sel=null;render()}};

/* ---------- present ---------- */
let pv=0;
function present(i){pv=i;$('#present').hidden=false;pvShow(false);const f=document.documentElement.requestFullscreen;try{f&&document.documentElement.requestFullscreen().catch(()=>{})}catch(_){}}
function pvShow(tr){const doc=S.doc;const h=$('#pgp');buildPage(h,doc,pv,{anim:true});const k=Math.min(innerWidth/doc.W,innerHeight/doc.H);h.style.transform=`scale(${k})`;const w=$('#pw');w.style.width=doc.W*k+'px';w.style.height=doc.H*k+'px';
 const t=doc.pages[pv].trans;h.classList.remove('t-fade','t-slide','t-zoom');void h.offsetWidth;if(t)h.classList.add('t-'+t);$('#present').classList.add('show');clearTimeout(pvShow._t);pvShow._t=setTimeout(()=>$('#present').classList.remove('show'),1800)}
const pvGo=d=>{const n=pv+d;if(n<0)return;if(n>=S.doc.pages.length){pvClose();return}pv=n;pvShow(true)};
function pvClose(){$('#present').hidden=true;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});S.page=Math.min(pv,S.doc.pages.length-1);render()}
$('#pvNext').onclick=ev=>{ev.stopPropagation();pvGo(1)};$('#pvPrev').onclick=ev=>{ev.stopPropagation();pvGo(-1)};$('#pvX').onclick=ev=>{ev.stopPropagation();pvClose()};
$('#present').addEventListener('click',ev=>{if(ev.target.closest('.pctl'))return;pvGo(1)});
addEventListener('keydown',ev=>{if($('#present').hidden)return;if(['ArrowLeft','PageDown',' ','Enter'].includes(ev.key))pvGo(1);else if(['ArrowRight','PageUp'].includes(ev.key))pvGo(-1);else if(ev.key==='Escape')pvClose()});
$('#play').onclick=()=>present(S.page);
addEventListener('resize',()=>{if(!$('#present').hidden)pvShow(false)});

/* ---------- export ---------- */
const busy=(on,t)=>{$('#busy').hidden=!on;if(t)$('#busyT').textContent=t};
const pname=()=>{const d=S.doc;const t=d.pages[0].els.find(e=>e.t==='text'&&e.text.length>1);return(t?t.text.split('\n')[0].slice(0,30):'تصميم').replace(/[\\/:*?"<>|]/g,'')||'تصميم'};
async function deliver(blob,name,share){const file=new File([blob],name,{type:blob.type});
 if(share&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
async function expPDF(share){busy(true,'بجهّز الـ PDF...');try{const doc=S.doc,pdf=await PDFLib.PDFDocument.create(),sc=doc.fmt==='pdf'?2.2:2,pw=doc.fmt==='pdf'?595.28:960,ph=doc.fmt==='pdf'?841.89:540;
 for(let i=0;i<doc.pages.length;i++){$('#busyT').textContent=`صفحة ${i+1} من ${doc.pages.length}...`;const c=await pageCanvas(doc,i,sc);const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));const img=await pdf.embedJpg(await jb.arrayBuffer());const p=pdf.addPage([pw,ph]);p.drawImage(img,{x:0,y:0,width:pw,height:ph})}
 pdf.setTitle(pname());const bytes=await pdf.save();await deliver(new Blob([bytes],{type:'application/pdf'}),pname()+'.pdf',share)}catch(e){alert('حصلت مشكلة: '+e.message)}busy(false)}
async function expPNG(share){busy(true,'بجهّز الصورة...');try{const c=await pageCanvas(S.doc,S.page,2);const b=await new Promise(r=>c.toBlob(r,'image/png'));await deliver(b,pname()+'-'+(S.page+1)+'.png',share)}catch(e){alert(e.message)}busy(false)}
const hx=c=>(c||'#000000').replace('#','').toUpperCase().slice(0,6);
async function expPPTX(share){busy(true,'بجهّز البوربوينت...');try{const doc=S.doc,P=new PptxGenJS(),W=doc.W/96,H=doc.H/96;P.defineLayout({name:'CUSTOM',width:W,height:H});P.layout='CUSTOM';P.title=pname();
 const ff=f=>f==='Georgia'?'Georgia':'Arial',inch=v=>v/96;
 for(let i=0;i<doc.pages.length;i++){const pg=doc.pages[i],s=P.addSlide();const bg=pg.bg||'#ffffff';s.background={color:hx(bg.startsWith('g:')?bg.slice(2).split(',')[0]:bg)};
  for(const e of pg.els){const fillOf=f=>f?{color:hx(f.startsWith('g:')?f.slice(2).split(',')[0]:f),transparency:Math.round((1-(e.op??1))*100)}:{type:'none'};
   if(e.t==='text'){s.addText(e.text,{x:inch(e.x),y:inch(e.y),w:inch(e.w),h:inch(e.h),fontSize:Math.round(e.size*.75*10)/10,fontFace:ff(e.font),color:hx(e.color),bold:!!e.bold,align:e.align,valign:e.va==='middle'?'middle':e.va==='bottom'?'bottom':'top',rtlMode:isRTL(e.text),margin:0,lineSpacingMultiple:1.12,fit:'none',wrap:true,transparency:Math.round((1-(e.op??1))*100)})}
   else if(e.t==='image'){s.addImage(e.cover?{data:e.src,x:inch(e.x),y:inch(e.y),w:inch(e.w),h:inch(e.h),sizing:{type:'cover',w:inch(e.w),h:inch(e.h)}}:{data:e.src,x:inch(e.x),y:inch(e.y),w:inch(e.w),h:inch(e.h)})}
   else{const type=e.t==='ellipse'?P.ShapeType.ellipse:(e.r?P.ShapeType.roundRect:P.ShapeType.rect);const o={x:inch(e.x),y:inch(e.y),w:inch(e.w),h:inch(e.h),fill:fillOf(e.fill)};if(e.r&&e.t!=='ellipse')o.rectRadius=Math.min(1,e.r/Math.min(e.w,e.h));o.line=e.stroke&&e.sw?{color:hx(e.stroke),width:e.sw*.75}:{type:'none'};s.addShape(type,o)}}
  if(doc.pn&&i>0)s.addText(String(i+1),{x:0,y:H-(doc.W>1000?.035:.022)*H-.15,w:W,h:.3,align:'center',fontSize:Math.round(doc.W*.017*.75),color:hx(doc.theme.c1),fontFace:'Arial',margin:0});
  if(doc.wm)s.addText(doc.wm,{x:0,y:H*.35,w:W,h:H*.3,align:'center',valign:'middle',fontSize:Math.round(doc.W*.12*.75),bold:true,color:'1F2937',transparency:92,rotate:-28,rtlMode:isRTL(doc.wm),fontFace:'Arial'})}
 let buf=await P.write({outputType:'arraybuffer'});
 try{const z=await JSZip.loadAsync(buf);const tx={fade:'<p:transition spd="med"><p:fade/></p:transition>',slide:'<p:transition spd="med"><p:push dir="r"/></p:transition>',zoom:'<p:transition spd="med"><p:zoom dir="in"/></p:transition>'};
  for(let i=0;i<doc.pages.length;i++){const t=tx[doc.pages[i].trans];if(!t)continue;const fn=`ppt/slides/slide${i+1}.xml`,f=z.file(fn);if(!f)continue;let x=await f.async('string');if(x.includes('</p:clrMapOvr>')&&!x.includes('<p:transition')){x=x.replace('</p:clrMapOvr>','</p:clrMapOvr>'+t);z.file(fn,x)}}
  buf=await z.generateAsync({type:'arraybuffer',compression:'DEFLATE'})}catch(_){}
 await deliver(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}),pname()+'.pptx',share)}catch(e){alert('حصلت مشكلة: '+e.message)}busy(false)}
$('#exp').onclick=()=>openSheet('تصدير',`<div class="grid"><button class="gi" id="xp"><b>📄</b>PDF</button><button class="gi" id="xs"><b>🖥️</b>PowerPoint</button><button class="gi" id="xi"><b>🖼️</b>صورة الصفحة</button></div>
 <label class="lab" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="shr"> مشاركة (واتساب وغيره) بدل التحميل</label>`,()=>{const sh=()=>$('#shr').checked;$('#xp').onclick=()=>{closeSheet();expPDF(sh())};$('#xs').onclick=()=>{closeSheet();expPPTX(sh())};$('#xi').onclick=()=>{closeSheet();expPNG(sh())}});

/* ---------- storage ---------- */
const LS='ds_projects_v1';
const loadAll=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]')}catch(_){return[]}};
let pT;function persist(){clearTimeout(pT);pT=setTimeout(()=>{if(!S.doc)return;const all=loadAll(),i=all.findIndex(p=>p.id===S.pid);const rec={id:S.pid,name:pname(),ts:Date.now(),doc:S.doc};if(i>=0)all[i]=rec;else all.unshift(rec);try{localStorage.setItem(LS,JSON.stringify(all.slice(0,12)))}catch(_){try{localStorage.setItem(LS,JSON.stringify(all.slice(0,3)))}catch(__){}}},700)}

/* ---------- screens ---------- */
const show=id=>['home','setup','editor'].forEach(v=>$('#'+v).hidden=v!==id);
function home(){show('home');const all=loadAll();$('#pjH').hidden=!all.length;$('#pj').innerHTML=all.map(p=>`<div class="proj" data-id="${p.id}"><span>${p.doc.fmt==='pdf'?'📄':'🖥️'}</span><b>${p.name}</b><button data-d="${p.id}">🗑</button></div>`).join('');
 $$('#pj .proj').forEach(n=>n.onclick=ev=>{const id=n.dataset.id;if(ev.target.dataset.d){if(confirm('تمسح المشروع؟')){localStorage.setItem(LS,JSON.stringify(loadAll().filter(p=>p.id!==id)));home()}return}const p=loadAll().find(x=>x.id===id);openDoc(p.doc,id)})}
function openDoc(doc,id){S.doc=doc;S.pid=id||uid();S.page=0;S.sel=null;S.hist=[];S.fut=[];show('editor');render();setTimeout(()=>{fitStage();drawSel()},60)}
function setup(mode){S.mode=mode;syncImg();show('setup');$('#sTitle').textContent=mode==='text'?'ابعت كلامك':'صفحة بيضا';$('#txtBox').hidden=mode!=='text';$('#goAI').hidden=mode!=='text';$('#goBuild').textContent=mode==='text'?'صمّم 🚀':'ابدأ 🎨';
 $('#pal').innerHTML=PALS.map((p,i)=>`<button class="sw" data-i="${i}">${p.map(c=>`<i style="background:${c}"></i>`).join('')}</button>`).join('');
 $$('#pal .sw').forEach(b=>b.onclick=()=>{const p=PALS[b.dataset.i];S.theme={c1:p[0],c2:p[1],c3:p[2]};syncTheme()});syncTheme();
 $('#styles').innerHTML=STYLES.map((s,i)=>`<button class="chip ${S.style===i?'on':''}" data-i="${i}">${s}</button>`).join('');$$('#styles .chip').forEach(b=>b.onclick=()=>{S.style=+b.dataset.i;$$('#styles .chip').forEach(x=>x.classList.toggle('on',x===b))})}
function syncTheme(){['c1','c2','c3'].forEach(k=>$('#'+k).value=S.theme[k]);$$('#pal .sw').forEach(b=>{const p=PALS[b.dataset.i];b.classList.toggle('on',p[0]===S.theme.c1&&p[1]===S.theme.c2&&p[2]===S.theme.c3)})}
['c1','c2','c3'].forEach(k=>$('#'+k).oninput=ev=>{S.theme[k]=ev.target.value;$$('#pal .sw').forEach(b=>b.classList.remove('on'))});
$$('#fmtSeg button').forEach(b=>b.onclick=()=>{S.fmt=b.dataset.f;$$('#fmtSeg button').forEach(x=>x.classList.toggle('on',x===b))});
const SAMPLE=`# رحلة التسويق الرقمي
دليل سريع للمبتدئين

# ليه التسويق الرقمي؟
- وصول أسرع للعملاء: إعلانات توصل لناس مهتمة فعلاً
- تكلفة أقل: ميزانية صغيرة تبدأ بيها
- قياس النتايج: كل جنيه تعرف راح فين

# خطواتنا
1. حدد الهدف
2. اعرف جمهورك
3. اختار القناة
4. قيس وطوّر

# الأرقام
نمو المبيعات: 85%
رضا العملاء: 92%
عملاء جدد: 1200

# أفضل القنوات
فيسبوك: 70
انستجرام: 55
تيك توك: 45
يوتيوب: 30

> النجاح مش صدفة، ده نتيجة خطة وتكرار
- أحمد

شكراً ليكم`;
$('#sample').onclick=()=>{$('#src').value=SAMPLE};
function ideaApply(){S.userStyle=S.userStyle&&false;S.userTheme=S.userTheme&&false;const nv=parseInt(($('#nP')||{}).value);S.target=nv>0?Math.min(40,nv):0;const idea=($('#idea')||{value:''}).value.trim();if(!idea)return;if(/(مع|ب|فيها|فيه|عايز|عاوز|ضيف|حط)\s*صور/.test(idea)){S.imgMode='wiki';syncImg()}{const m=idea.match(/(\d+)\s*(?:صفحه|صفحة|صفحات|سلايد|سلايدات|شريحه|شريحة|شرايح|slides?|pages?)/i);if(m&&!(nv>0)){S.target=Math.min(40,+m[1]);$('#nP').value=S.target}}for(const a of parseLocal(idea)){if(a.do==='style'){S.style=a.idx;S.userStyle=true}else if(a.do==='colors'){S.theme={c1:a.c1,c2:a.c2,c3:a.c3};S.userTheme=true}else if(a.do==='format')S.fmt=a.fmt}
 $$('#fmtSeg button').forEach(x=>x.classList.toggle('on',x.dataset.f===S.fmt));syncTheme();$$('#styles .chip').forEach((x,i)=>x.classList.toggle('on',i===S.style))}
const FONTS_READY=()=>Promise.all(['400 20px Cairo','700 20px Cairo','400 20px Tajawal','700 20px Tajawal'].map(f=>document.fonts.load(f,'ابج')));
$('#goAI').onclick=async()=>{const idea=$('#idea').value.trim(),src=$('#src').value.trim();if(!idea&&!src){alert('اكتب فكرتك أو كلامك الأول');return}ideaApply();
 try{await FONTS_READY();let doc,say='';
  if(src){busy(true,'📖 بقرأ الكلام كله وبفهم الموضوع... (ثواني)');const t0=Date.now();
   let j;try{j=parseAI(await aiCall(aiAnalyzeSystem(S.target,!!S.imgMode),(idea?'Extra instructions from the user: '+idea+'\n':'')+'User text:\n'+src))}catch(e){throw e}
   if(!Array.isArray(j.sections)||j.sections.length<2)throw new Error('التحليل رجع ناقص');
   busy(true,'🧠 فهمت الموضوع: '+(j.topic||'')+'\nبوزّع الكلام على '+j.sections.length+' أقسام...');await wait(Math.max(900,1600-(Date.now()-t0)));
   const mk=sectionsToMarkup(j);
   if(S.imgMode){busy(true,'🖼️ بدوّر على صور ليها علاقة بالموضوع...');await prefetchImages(mk,(i,n)=>busy(true,`🖼️ صورة ${i} من ${n}...`))}
   busy(true,'🎨 بختار التصميم المناسب وبرتّب كل جزء في مكانه...');await wait(900);
   const st=j.style!=null&&!S.userStyle?Math.max(0,Math.min(STYLES.length-1,+j.style)):S.style,th=(!S.userTheme&&themeFromAI(j))||S.theme;
   doc=generate(mk,th,st,S.fmt);doc.analysis=j.summary||j.topic||'';say=(j.summary||'')+' — '+doc.pages.length+' صفحات'}
  else{busy(true,'✨ الذكاء الاصطناعي بيكتب ويصمم...');
   const j=parseAI(await aiCall(aiSystem(),'User request: '+idea+'\nThe app will read the user\'s colors and style from the setup screen unless you choose better ones.'));
   if(!j.build||!j.build.trim())throw new Error('الذكاء الاصطناعي ما رجّعش محتوى');
   const st=j.style!=null&&!S.userStyle?Math.max(0,Math.min(STYLES.length-1,+j.style)):S.style,fm=(j.fmt==='pdf'||j.fmt==='slides')?j.fmt:S.fmt,th=(!S.userTheme&&themeFromAI(j))||S.theme;
   if(S.imgMode){busy(true,'🖼️ بدوّر على صور...');await prefetchImages(j.build,(i,n)=>busy(true,`🖼️ صورة ${i} من ${n}...`))}
   doc=generate(j.build,th,st,fm);say=j.say||'تم'}
  busy(false);openDoc(doc);toast('✨ '+say)}
 catch(e){busy(false);if(src&&confirm('الذكاء الاصطناعي مش متاح دلوقتي ('+(e.name==='AbortError'?'اتأخر':e.message)+').\nأصمم بالتحليل المحلي (بدون ذكاء اصطناعي)؟')){$('#goBuild').onclick()}}};
$('#goBuild').onclick=async()=>{ideaApply();const{W,H}=FMT[S.fmt];let doc;busy(true,'بقرأ الكلام وبحلله...');
 try{await FONTS_READY();
 if(S.mode==='text'){const t=$('#src').value.trim();if(!t){busy(false);alert('اكتب كلامك الأول');return}
  await wait(700);busy(true,'🧠 بحدد أجزاء الموضوع وبوزّع الكلام عليها...');await wait(700);
  if(S.imgMode){busy(true,'🖼️ بدوّر على صور ليها علاقة...');await prefetchImages(t,(i,n)=>busy(true,`🖼️ صورة ${i} من ${n}...`))}
  busy(true,'🎨 بختار التصميم وبرتّب...');await wait(400);doc=generate(t,S.theme,S.style,S.fmt)}
 else doc={fmt:S.fmt,W,H,theme:{...S.theme},style:S.style,pn:true,pages:[{bg:'#ffffff',els:[],trans:''}]}}catch(e){busy(false);alert(e.message);return}
 busy(false);openDoc(doc)};
$('#goText').onclick=()=>setup('text');$('#goBlank').onclick=()=>setup('blank');$('#sBack').onclick=home;
$('#eBack').onclick=()=>{persist();setTimeout(home,50)};
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#inst').hidden=false});$('#inst').onclick=async()=>{if(dp){dp.prompt();dp=null;$('#inst').hidden=true}};
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&$('#editor').hidden)location.reload()})}

/* ---------- commands + AI ---------- */
const NORM=s=>String(s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const COLORW={ازرق:'#1e4fd8',احمر:'#d62828',اخضر:'#0b7a57',برتقالي:'#e8590c',بنفسجي:'#6d28d9',موف:'#6d28d9',وردي:'#db2777',اسود:'#111827',سودا:'#111827',دهبي:'#c9a227',ذهبي:'#c9a227',تركواز:'#0d9488',فيروزي:'#0d9488',رمادي:'#475569',اصفر:'#eab308',بني:'#7c2d12',كحلي:'#1e3a8a',سماوي:'#0ea5e9',ابيض:'#ffffff',بيضا:'#ffffff',بيضه:'#ffffff',blue:'#1e4fd8',red:'#d62828',green:'#0b7a57',orange:'#e8590c',purple:'#6d28d9',pink:'#db2777',black:'#111827',gold:'#c9a227',teal:'#0d9488',gray:'#475569',yellow:'#eab308'};
const PALN={بحر:0,غروب:1,زمرد:2,ملكي:3,ليل:3,كلاسيك:4,'وردي فاتح':5,خريف:7,سما:9,بنفسجي:10};
const STYW=[['نظيف','كلاسيك','clean'],['مجله','editorial','magazine'],['جريء','جريئه','بلوكات','بولد','bold'],['دوائر','دايري','دايره'],['جانبي','سايد','sidebar'],['مينيمال','بسيط','خفيف','minimal'],['كرتون','كرتوني','بروتال','شبابي','brutal'],['متدرج','جرادينت','عصري','حديث','gradient'],['رسمي','شركات','رسميه','كوربوريت','corporate']];
const ANW=[['fade','ظهور','تلاشي','fade'],['up','تحت','up'],['down','فوق','down'],['left','شمال','left'],['right','يمين','right'],['zoom','تكبير','زوم','zoom'],['bounce','نط','بونس','bounce'],['spin','لف','دوران','spin']];
function hsl2hex(h,s,l){h/=360;const f=(n)=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
function hex2h(hex){const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return[0,0,(mx+mn)/2];let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,d/(1-Math.abs(mx+mn-1)),(mx+mn)/2]}
function palFrom(hex){const[h,s]=hex2h(hex);const dark=hex2h(hex)[2]<.12;return{c1:hex,c2:hsl2hex((h+(dark?40:170))%360,.75,.52),c3:hsl2hex(h,.65,.95)}}
const toast=(m)=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=m;t.className='on';clearTimeout(toast._t);toast._t=setTimeout(()=>t.className='',4200)};
function applyTheme(nt){const doc=S.doc,th=doc.theme,map={};['c1','c2','c3'].forEach(k=>map[th[k].toLowerCase()]=nt[k]);const rp=s=>typeof s==='string'?s.replace(/#[0-9a-f]{6}/gi,m=>map[m.toLowerCase()]||m):s;
 doc.pages.forEach(p=>{p.bg=rp(p.bg);p.els.forEach(e=>{e.fill=rp(e.fill);e.color=rp(e.color);e.stroke=rp(e.stroke)});if(p.meta)p.meta.blk=p.meta.blk});doc.theme={...nt}}
function rebuildAll(st,fmt,seed){const d=generate(S.doc.src,S.doc.theme,st,fmt||S.doc.fmt,seed||0);const keep=S.doc.pages.map(p=>({bg:p.bg,trans:p.trans}));S.doc.pages=d.pages;Object.assign(S.doc,{style:st,fmt:d.fmt,W:d.W,H:d.H});S.page=Math.min(S.page,d.pages.length-1);S.sel=null}
function scopeEls(sc){const doc=S.doc;if(sc==='sel'){const e=selEl();return e?[e]:[]}if(sc==='page')return cur().els;return doc.pages.flatMap(p=>p.els)}
function runAction(a){const doc=S.doc,msg=[];if(!a||!a.do)return msg;
 switch(a.do){
 case'style':{const i=Math.max(0,Math.min(STYLES.length-1,+a.idx));if(doc.src){rebuildAll(i)}else doc.style=i;msg.push('الستايل: '+STYLES[i]);break}
 case'colors':{const nt={c1:a.c1,c2:a.c2||palFrom(a.c1).c2,c3:a.c3||palFrom(a.c1).c3};applyTheme(nt);msg.push('غيرت الألوان');break}
 case'pagebg':{const v=a.color==='grad'?'g:'+doc.theme.c3+',#ffffff':a.color;(a.all?doc.pages:[cur()]).forEach(p=>p.bg=v);msg.push('لون الصفحة اتغير');break}
 case'font':{const els=scopeEls(a.scope||'page').filter(e=>e.t==='text');els.forEach(e=>{let ns=Math.max(6,e.size*a.factor);if(a.factor>1&&!fits(e,ns)){if(a.scope==='sel'){e.size=ns;e.h=Math.min(doc.H*.97-e.y,textH(e,ns)+4);autoFit(e,ns,6);return}let t=ns;while(t>e.size&&!fits(e,t))t-=.5;ns=Math.max(e.size,t)}e.size=ns});msg.push(a.factor>1?'كبرت الخط':'صغرت الخط');break}
 case'pages':{S.target=Math.max(1,Math.min(40,a.n));const d=generate(doc.src,doc.theme,doc.style,doc.fmt,0,S.target);doc.pages=d.pages;doc.target=S.target;S.page=0;S.sel=null;msg.push('بقت '+d.pages.length+' صفحة');break}
 case'addpage':{doc.pages.splice(S.page+1,0,{bg:'#ffffff',els:[],trans:''});S.page++;S.sel=null;if(a.title){const X=mkCtx(doc.theme,doc.style,doc.fmt);cur().els=buildBlock(X,{title:a.title,body:a.body||[],i:S.page},(a.body&&a.body.length)?'cards':'divider',0,S.page)}msg.push('ضفت صفحة');break}
 case'delpage':if(doc.pages.length<2){msg.push('لازم صفحة واحدة تفضل');break}doc.pages.splice(S.page,1);S.page=Math.min(S.page,doc.pages.length-1);S.sel=null;msg.push('مسحت الصفحة');break;
 case'duppage':{const c=JSON.parse(JSON.stringify(cur()));c.els.forEach(e=>e.id=uid());doc.pages.splice(S.page+1,0,c);S.page++;msg.push('كررت الصفحة');break}
 case'anim':{scopeEls(a.scope||'page').forEach(e=>e.anim=a.name||'');msg.push(a.name?'ضفت حركة':'شيلت الحركات');break}
 case'trans':{(a.all?doc.pages:[cur()]).forEach(p=>p.trans=a.name||'');msg.push('الانتقال اتغير');break}
 case'pn':doc.pn=!!a.on;msg.push(a.on?'الترقيم شغال':'شيلت الترقيم');break;
 case'wm':doc.wm=a.text||'';msg.push(a.text?'ضفت علامة مائية':'شيلت العلامة المائية');break;
 case'relayout':{if(a.all){let n=0;doc.pages.forEach((p,i)=>{if(regenPage(doc,i,1))n++});msg.push(n?'نوّعت الترتيب في الصفحات':'التنويع بيشتغل على التصميمات اللي اتعملت من نص')}else{msg.push(regenPage(doc,S.page,1)?'غيرت ترتيب الصفحة':'الصفحة دي مش من تصميم تلقائي')}S.sel=null;break}
 case'format':{if(!doc.src){msg.push('التحويل بيشتغل بس للتصميمات اللي اتعملت من نص');break}rebuildAll(doc.style,a.fmt);msg.push('حولته لـ '+(a.fmt==='pdf'?'PDF':'بوربوينت'));break}
 case'addtext':{const e=newText(a.text||'نص',a.kind==='title'?60:30,a.kind==='title',a.kind==='title'?doc.theme.c1:undefined);e.id=uid();e.x=(doc.W-e.w)/2;e.y=(doc.H-e.h)/2;cur().els.push(e);S.sel=e.id;msg.push('ضفت '+(a.kind==='title'?'عنوان':'نص'));break}
 case'addlist':{const e=newText((a.items||[]).map(x=>'• '+x).join('\n'),30,false);e.id=uid();e.x=(doc.W-e.w)/2;e.y=doc.H*.3;cur().els.push(e);S.sel=e.id;msg.push('ضفت قائمة');break}
 case'addchart':{const rows=(a.rows||[]).map(r=>[String(r[0]),+r[1]||0]);if(rows.length){const{T,R}=builders(doc.theme,doc.W,doc.H),mx=Math.max(...rows.map(r=>r[1]),1),W=doc.W,H=doc.H,u=W/1280,th=doc.theme,x0=W*.1,x1=W*.9,y0=H*.25,n=rows.length,rh=Math.min(H*.5/n,H*.12);rows.forEach((r,i)=>{const y=y0+i*rh,bh=rh*.7,lw=W*.2,bw=(x1-x0-lw-W*.08)*(r[1]/mx);cur().els.push(T(r[0],x1-lw,y,lw,bh,{size:24*u,max:24*u,min:10,va:'middle',bold:1}),R(x1-lw-10-bw,y+bh*.1,Math.max(6,bw),bh*.8,i%2?th.c2:th.c1,{r:bh*.3,anim:'right'}),T(String(r[1]),x0,y,W*.08,bh,{size:22*u,max:22*u,min:10,va:'middle',bold:1,align:'left'}))});msg.push('ضفت رسم بياني')}break}
 case'delsel':{const e=selEl();if(e){cur().els=cur().els.filter(x=>x!==e);S.sel=null;msg.push('مسحت العنصر')}else msg.push('اختار عنصر الأول');break}
 case'align':{const e=selEl();if(e&&e.t==='text'){e.align=a.v;msg.push('المحاذاة اتغيرت')}else msg.push('اختار نص الأول');break}
 case'bold':{const e=selEl();if(e&&e.t==='text'){e.bold=!e.bold;msg.push('عريض')}else msg.push('اختار نص الأول');break}
 case'goto':S.page=Math.max(0,Math.min(doc.pages.length-1,(+a.n||1)-1));S.sel=null;msg.push('روحت للصفحة '+(S.page+1));break;
 case'build':{if(a.text){const st=a.style!=null?a.style:doc.style,th=a.colors||doc.theme;const d=generate(a.text,th,st,a.fmt||doc.fmt);doc.pages=d.pages;Object.assign(doc,{src:a.text,theme:{...th},style:st,fmt:d.fmt,W:d.W,H:d.H});S.page=0;S.sel=null;msg.push('بنيت التصميم من الكلام')}break}
 }
 return msg}
function parseLocal(text){const raw=text.trim(),acts=[];const single=/^\s*(ضيف|اضف|ضيفلي)\s+(رسم بياني|قايمة|قائمة|نقاط|قايمه)/.test(raw);const segs=(single?[raw]:raw.split(/\n|،|؛|;|\sثم\s|\sوبعدين\s|\sوكمان\s|\s\+\s|\sو(?=(?:ال)?(?:ستايل|[اأ]لوان|لون|خلف|كب|صغ|حرك|ضيف|اضف|انتقال|علام|ترقيم|حول|كرر|امسح|شيل|نوّ?ع))/)).map(s=>s.trim()).filter(Boolean);
 for(const seg of segs){const n=NORM(seg),w=n.split(/\s+/);const has=re=>re.test(n);const all=has(/(كل|الكل|جميع)/);let got=false;const push=a=>{acts.push(a);got=true};
  if(has(/(رجوع|تراجع|undo)/)){push({do:'undo'});continue}
  if(has(/(روح|افتح|اذهب).*صفحه\s*(\d+)/)){push({do:'goto',n:AR2(n.match(/صفحه\s*([\d٠-٩]+)/)[1])});continue}
  if(has(/(غير|بدل|نوع).*(ترتيب|لايوت|شكل|تصميم).*(الصفحه|صفحه)|(نوع|غير|بدل|اعمل|خلي).*(تصميم|شكل|ترتيب|ستايل|لايوت).*(تاني|اخر|مختلف|جديد)|(تصميم|شكل|ترتيب|لايوت)\s*(تاني|اخر|مختلف)|^نوع/)&&has(/(صفحه|صفحات|كل|الكل|نوع)/)){push({do:'relayout',all:all||/^نوع/.test(n)&&!has(/صفحه\s+دي/)});continue}
  if(has(/(بوربوينت|باوربوينت|powerpoint|slides|سلايدز|عرض تقديمي)/)&&has(/(حول|خلي|اعمل|بدل|غير)/)&&!has(/(ضيف|اضف)/)){push({do:'format',fmt:'slides'});continue}
  if(has(/(pdf|ورق|a4)/)&&has(/(حول|خلي|بدل|غير)/)){push({do:'format',fmt:'pdf'});continue}
  if(has(/علامه مائيه/)){if(has(/(شيل|الغ|امسح|بدون)/))push({do:'wm',text:''});else{const m=seg.match(/علام[ةه]\s*مائي[ةه]\s*(.*)/);push({do:'wm',text:(m&&m[1]||'').replace(/^["“]|["”]$/g,'').trim()||'سري'})}continue}
  if(has(/(ترقيم|رقم الصفحات|ارقام الصفحات|ارقام الصفحه)/)){push({do:'pn',on:!has(/(شيل|الغ|امسح|بدون|اقفل)/)});continue}
  if(has(/(انتقال)/)){const nm=has(/(بدون|شيل|الغ)/)?'':has(/تلاشي/)?'fade':has(/سحب/)?'slide':has(/تكبير|زوم/)?'zoom':'fade';push({do:'trans',name:nm,all:all});continue}
  if(has(/(حرك|حركه|حركات|انيميشن|animation)/)){let nm='up';if(has(/(بدون|شيل|الغ|وقف)/))nm='';else for(const g of ANW){if(g.slice(1).some(k=>n.includes(k))){nm=g[0];break}}push({do:'anim',name:nm,scope:all?'all':(selEl()&&!has(/صفحه/)?'sel':'page')});continue}
  {const m=seg.match(/(\d+)\s*(?:صفحه|صفحات|سلايد|سلايدات|شريحه|شرايح)/);if(m&&has(/(خلي|خليها|خليه|عدد|يكون|تبقي|تبقى|اجعل|خلى|لتصبح|هتبقي|بقت|بقي)/)&&!has(/(ضيف|اضف|زود)/)){push({do:'pages',n:+m[1]});continue}}
  if(has(/(ضيف|اضف|زود|اعمل|ضيفلي).*(صفحه|سلايد|شريحه)/)&&!has(/(ستايل|تصميم تاني)/)){const m=seg.match(/(?:بعنوان|عنوانها|اسمها)\s+(.+)/);push({do:'addpage',title:m?m[1].trim():''});continue}
  if(has(/(كرر|انسخ|نسخ|ضاعف).*(صفحه|سلايد)/)){push({do:'duppage'});continue}
  if(has(/(امسح|احذف|شيل|الغ).*(الصفحه|السلايد|الشريحه)/)){push({do:'delpage'});continue}
  if(has(/(امسح|احذف|شيل).*(العنصر|ده|دي|المحدد)/)){push({do:'delsel'});continue}
  let m=seg.match(/^\s*(?:ضيف|اضف|ضيفلي)\s+(عنوان|نص|كلام|قايمه|قائمه|نقاط|رسم بياني)\s*[:：]?\s*(.*)$/);if(m){const k=NORM(m[1]),body=m[2].trim();if(k==='عنوان')push({do:'addtext',kind:'title',text:body||'عنوان جديد'});else if(/(قايمه|نقاط)/.test(k))push({do:'addlist',items:(body||'نقطة 1،نقطة 2').split(/[,،-]/).map(x=>x.trim()).filter(Boolean)});else if(k==='رسم بياني')push({do:'addchart',rows:body.split(/[,،]/).map(p=>p.split(/[:=]/).map(x=>x.trim())).filter(r=>r.length===2)});else push({do:'addtext',kind:'body',text:body||'نص جديد'});continue}
  if(has(/(كبر|اكبر|تكبير|زود|زيد)/)&&has(/(خط|كتابه|نص|الكلام|الحجم|الكتابه|حجم)/)){push({do:'font',factor:1.15,scope:all?'all':(selEl()?'sel':'page')});continue}
  if(has(/(صغر|اصغر|تصغير|قلل|نقص)/)&&has(/(خط|كتابه|نص|الكلام|الحجم|الكتابه|حجم)/)){push({do:'font',factor:.87,scope:all?'all':(selEl()?'sel':'page')});continue}
  if(has(/(محاذاه|وسط|يمين|شمال)/)&&has(/(نص|محاذاه|خلي|اجعل)/)&&selEl()){push({do:'align',v:has(/وسط/)?'center':has(/يمين/)?'right':'left'});continue}
  if(has(/(عريض|bold)/)){push({do:'bold'});continue}
  const hx=seg.match(/#[0-9a-fA-F]{6}/);let col=hx?hx[0]:null;if(!col)for(const k in COLORW)if(w.includes(NORM(k))||n.includes(' '+NORM(k)+' ')||n.endsWith(' '+NORM(k))||n.startsWith(NORM(k)+' ')){col=COLORW[k];break}
  if(has(/(الصفحه|الخلفيه|خلفيه|لون الصفحه|الورقه)/)&&(col||has(/متدرج/))){push({do:'pagebg',color:has(/متدرج/)?'grad':col,all:all});continue}
  for(const k in PALN)if(n.includes('الوان '+NORM(k))||n.includes('لون '+NORM(k))||n.includes('ألوان '+NORM(k))){const p=PALS[PALN[k]];push({do:'colors',c1:p[0],c2:p[1],c3:p[2]});break}
  if(got)continue;
  if(col&&has(/(لون|الوان|خلي|اجعل|غير|بدل|اعمل|عايز)/)){const p=palFrom(col);push({do:'colors',...p});continue}
  if(has(/(عشوائي|فاجئني|مفاجاه|سيبها عليك)/)){push({do:'style',idx:Math.floor(Math.random()*STYLES.length)});continue}
  for(let i=0;i<STYW.length;i++){if(STYW[i].some(k=>n.includes(NORM(k)))&&(has(/(ستايل|تصميم|شكل|نمط|style|خلي|غير|بدل|اجعل|اعمل)/)||w.length<=2)){push({do:'style',idx:i});break}}
  if(!got)acts.push({do:'unknown',text:seg})}
 return acts}
/* AI */
const aiCfg=()=>{try{return JSON.parse(localStorage.getItem('ds_ai')||'{}')}catch(_){return{}}};
async function aiCall(system,user){const cfg=aiCfg(),ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),75000);
 try{let url,headers={'Content-Type':'application/json'},body;const msgs=[{role:'system',content:system},{role:'user',content:user}];
  if(cfg.key){url=(cfg.base||'https://api.openai.com/v1').replace(/\/$/,'')+'/chat/completions';headers.Authorization='Bearer '+cfg.key;body={model:cfg.model||'gpt-4o-mini',messages:msgs,temperature:.5}}
  else{url='https://text.pollinations.ai/openai';body={model:'openai',messages:msgs,temperature:.5}}
  let r;for(let at=0;at<3;at++){r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:ctl.signal});if(r.ok||![402,429,502,503].includes(r.status)||at===2)break;await wait(7000)}if(!r.ok)throw new Error(r.status===402||r.status===429||r.status===503?'الخدمة المجانية مشغولة دلوقتي (HTTP '+r.status+')':'HTTP '+r.status);const j=await r.json();return j.choices[0].message.content||''}finally{clearTimeout(to)}}
const MARKUP=`Markup for "build" (plain text): each page starts with a line "# Title". First page is the cover: "# Title" then one subtitle line. Page content lines: bullet points "- Point title: short description" (3-6 points), or numbered steps "1. step" (3-6), or statistics "label: 85%" (2-4 lines, numbers), or chart "label: 70" (3-6 lines, values 0-100), or a quote ">quote text" then "- author". A closing page is a single short line like a thanks message. Keep each line short (under 90 chars). When images are wanted, add under a page's content one line '@img <English Wikipedia article title of a concrete thing, e.g. Sleep>' on pages where a photo helps (not on the cover). Mix page types for variety. 6-10 pages unless told otherwise.`;

/* ---------- AI content analysis ---------- */
function aiAnalyzeSystem(n,img){return `You are the content analyst and layout planner of an Arabic-friendly PDF/PowerPoint design app. FIRST read the user's whole text and understand it: topic, audience, tone, and what each part is (definition, problem, sequence of steps, numbers, benefits, comparison, advice, quote, conclusion). THEN plan the sections. Reply with ONLY one JSON object:
{"topic":"","summary":"one short sentence in the user's language about what you understood","style":0,"colors":["#hex","#hex","#hex"],"sections":[{"role":"cover|intro|points|steps|stats|chart|quote|summary|divider|closing","title":"","subtitle":"(cover only)","items":["..."],"stats":[["label","value"]],"author":"(quote only)","img":""}]}
Rules:
- Keep the user's language and dialect (Egyptian Arabic stays Egyptian).
- Use ONLY the user's content. Every important statement appears exactly once, in the section where it belongs. Never invent facts or numbers. You may shorten wording.
- Section titles describe that section's content (never "Page 2").
- Choose the role by the nature of the content: a sequence of actions -> steps (3-6 items, one short sentence each); numeric facts -> stats (2-4 [label,value] pairs) or chart (3-6 [label, number 0-100]); parallel items, benefits or harms -> points (3-6 items, each "Short head: short explanation", under 90 chars); explanation or definition -> intro (1-3 short sentences as items); conclusion or advice -> summary (1-3 short sentences as items).
- The first section has role cover: title = the topic, subtitle = one short line. Add a closing section only if the text has a natural ending.
- "style": pick an index by tone: ${STYLES.map((x,i)=>i+'='+x).join(', ')}. "colors": 3 hex colors that suit the topic (primary dark, accent, very light tint).
- ${img?'"img" is REQUIRED for every intro, points, steps and summary section (never for cover, stats, chart, quote, closing): an English Wikipedia article title of a concrete, photographable thing that matches that section, such as "Sleep", "Bedroom", "Smartphone", "Coffee", "Headache", "Student", "Exercise". Use single common nouns that surely have a Wikipedia article.':'"img": always "".'}
- ${n?'Use exactly '+n+' sections including the cover.':'Use 5-9 sections.'}`}
function sectionsToMarkup(j,noCover){const out=[];(Array.isArray(j.sections)?j.sections:[]).forEach((sc,i)=>{const L=[];const title=String(sc.title||'').trim(),items=(sc.items||[]).map(x=>String(x).replace(/\s+/g,' ').trim()).filter(Boolean),stats=(sc.stats||[]).filter(r=>Array.isArray(r)&&r.length>=2);
  const role=(i===0&&!noCover)?'cover':String(sc.role||'points').toLowerCase();L.push('# '+(title||j.topic||''));
  if(role==='cover'){const sub=sc.subtitle||items[0];if(sub)L.push(String(sub).trim())}
  else if(role==='closing'||role==='divider')L.push('@kind divider');
  else if(role==='steps'&&items.length>=2){items.slice(0,6).forEach((x,k)=>L.push((k+1)+'. '+x.replace(NUM,'')));L.push('@kind steps')}
  else if(role==='stats'&&stats.length>=2){stats.slice(0,4).forEach(r=>L.push(r[0]+': '+r[1]));L.push('@kind stats')}
  else if(role==='chart'&&stats.length>=3){stats.slice(0,6).forEach(r=>L.push(r[0]+': '+String(r[1]).replace(/[^\d.]/g,'')));L.push('@kind chart')}
  else if(role==='quote'&&items[0]){L.push('> '+items[0]);if(sc.author)L.push('- '+sc.author);L.push('@kind quote')}
  else if(role==='points'&&items.length>=2){items.slice(0,7).forEach(x=>L.push('- '+x));L.push(items.length<=6?'@kind cards':'@kind bullets')}
  else{if(items.length>=2&&role==='summary'&&items.every(x=>x.length<=70)){items.forEach(x=>L.push('- '+x));L.push('@kind cards')}else{L.push(items.join(' '));L.push('@kind text')}}
  if(sc.img&&role!=='cover'&&role!=='closing')L.push('@img '+String(sc.img).trim());out.push(L.join('\n'))});return out.join('\n\n')}
function themeFromAI(j){return(Array.isArray(j.colors)&&j.colors.length>=3&&j.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)))?{c1:j.colors[0],c2:j.colors[1],c3:j.colors[2]}:null}
function aiSystem(){const d=S.doc||{fmt:S.fmt,style:S.style,pages:[]};return `You are the design engine of an Arabic PDF/PowerPoint design app. Reply with ONLY one JSON object, no markdown, shape: {"say":"one short Arabic sentence","build":"","actions":[]}.
"build": full document content in the markup below (leave "" if the user only wants editing). ${MARKUP}
Optional in build object: "style": index 0-${STYLES.length-1} (${STYLES.map((s,i)=>i+'='+s).join(', ')}), "colors":["#c1","#c2","#c3"] (primary dark, accent, very light tint), "fmt":"pdf"|"slides".
"actions" is a list of edit commands, each {"do":...}: style{idx}, colors{c1,c2,c3}, pagebg{color,all}, font{factor,scope:"sel"|"page"|"all"}, addpage{title}, delpage, duppage, anim{name:""|fade|up|down|left|right|zoom|bounce|spin,scope}, trans{name:""|fade|slide|zoom,all}, pn{on}, wm{text}, relayout{all}, format{fmt}, addtext{kind:"title"|"body",text}, addlist{items:[]}, addchart{rows:[[label,number]]}, align{v:"right"|"center"|"left"}, bold, goto{n}.
Write all document text in the same language and dialect as the user (Egyptian Arabic if they write it). ${S.target?'The user wants exactly '+S.target+' pages: write the build markup with exactly '+S.target+' pages (blocks). ':''}Current document: format=${d.fmt}, style=${d.style}, pages=${d.pages.length}, current page=${S.page+1}.`}
function parseAI(txt){const a=txt.indexOf('{'),b=txt.lastIndexOf('}');if(a<0||b<0)throw new Error('رد غير مفهوم');return JSON.parse(txt.slice(a,b+1))}
async function aiRun(prompt){const j=parseAI(await aiCall(aiSystem(),prompt));const out=[];snap();
 if(j.build&&j.build.trim()){const a={do:'build',text:j.build};if(j.style!=null)a.style=Math.max(0,Math.min(STYLES.length-1,+j.style));if(Array.isArray(j.colors)&&j.colors.length>=3&&j.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)))a.colors={c1:j.colors[0],c2:j.colors[1],c3:j.colors[2]};if(j.fmt==='pdf'||j.fmt==='slides')a.fmt=j.fmt;out.push(...runAction(a))}
 for(const a of (j.actions||[]))out.push(...runAction(a));render();return(j.say||out.join('، ')||'تمام')}
async function execCmd(text,useAI){text=text.trim();if(!text)return;busy(true,useAI?'الذكاء الاصطناعي بيشتغل...':'بنفذ...');
 try{if(!useAI&&text.length<80&&/صور/.test(text)){const addI=/(ضيف|اضف|حط|زود|ركب|ضف|عايز|عاوز|مع)/.test(text)&&!/(شيل|امسح|احذف|بدون)/.test(text),delI=/(شيل|امسح|احذف|بدون)/.test(text);if(addI||delI){if(S.hist.length&&!confirm('ده هيعيد بناء الصفحات وتعديلاتك اليدوية هتتمسح. متأكد؟')){busy(false);return}snap();if(addI){S.imgMode='wiki';busy(true,'🖼️ بدوّر على صور ليها علاقة...');const n=await prefetchImages(S.doc.src,(i,t)=>busy(true,`🖼️ صورة ${i} من ${t}...`));rebuildAll(S.doc.style);render();toast(n?'ضفت '+n+' صورة':'ملقيتش صور مناسبة للموضوع')}else{S.imgMode='';rebuildAll(S.doc.style);render();toast('شيلت الصور')}busy(false);return}}
if(useAI){const m=await aiRun(text);toast('✨ '+m)}else{const lines=text.split('\n').filter(l=>l.trim());let acts=lines.length>=4||text.length>220?[]:parseLocal(text);
   if(!acts.length||(acts.every(a=>a.do==='unknown'))){if(lines.length>=3||text.length>120){snap();const th=S.doc.theme;runAction({do:'build',text});render();toast('بنيت التصميم من الكلام');busy(false);return}
     if(aiCfg().auto){const m=await aiRun(text);toast('✨ '+m);busy(false);return}
     toast('ما فهمتش الأمر. جرّب مثال من تحت أو دوس ✨ بالذكاء الاصطناعي');busy(false);return}
   snap();const msgs=[];for(const a of acts){if(a.do==='undo'){S.hist.pop();undo();msgs.push('رجعت');continue}if(a.do==='unknown'){msgs.push('ما فهمتش: '+a.text);continue}msgs.push(...runAction(a))}
   render();toast('✅ '+msgs.join('، '))}}
 catch(e){toast('حصلت مشكلة: '+(e.name==='AbortError'?'الذكاء الاصطناعي اتأخر':e.message))}busy(false)}
const EXAMPLES=['غيّر الستايل لمجلة','ستايل كرتوني','ستايل جانبي','خلي الألوان غروب','اللون أحمر','لون الصفحة أصفر فاتح','كبّر الخط','صغّر الخط في كل الصفحات','ضيف صفحة','كرر الصفحة','غيّر ترتيب الصفحة','نوّع كل الصفحات','حرّك الكل نط','انتقال تلاشي لكل الصفحات','علامة مائية سري','شيل الترقيم','حوله بوربوينت','حوله PDF','ضيف عنوان أهلاً بيكم','ضيف رسم بياني: يناير:40، فبراير:70'];
function sheetCmd(){const c=aiCfg();openSheet('اكتب أوامرك',`<textarea id="cmdT" style="min-height:96px" placeholder="مثال: خلي الستايل جريء والألوان غروب وكبّر الخط">${(sheetCmd.last||'').replace(/</g,'&lt;')}</textarea>
 <div class="row"><button class="act" id="cmdGo">تنفيذ ▶</button><button class="act ai" id="cmdAI">✨ بالذكاء الاصطناعي</button></div>
 <div class="lab">جرّب:</div><div class="chips" id="cmdEx">${EXAMPLES.map(x=>`<button class="chip">${x}</button>`).join('')}</div>
 <details class="aiset"><summary>⚙️ إعدادات الذكاء الاصطناعي</summary>
 <p class="note">الزر ✨ بيبعت كلامك لخدمة ذكاء اصطناعي خارجية (مجانية، من غير مفتاح) عشان تكتب المحتوى وتفهم أي أمر. لو عايز خدمتك الخاصة اكتب المفتاح هنا، وبيتحفظ على جهازك بس.</p>
 <label class="lab">رابط الخدمة (متوافق مع OpenAI)</label><input id="aiBase" class="inp" dir="ltr" placeholder="https://api.openai.com/v1" value="${(c.base||'').replace(/"/g,'')}">
 <label class="lab">المفتاح</label><input id="aiKey" class="inp" dir="ltr" type="password" placeholder="اتركه فاضي للمجاني" value="${(c.key||'').replace(/"/g,'')}">
 <label class="lab">اسم الموديل</label><input id="aiModel" class="inp" dir="ltr" placeholder="gpt-4o-mini" value="${(c.model||'').replace(/"/g,'')}">
 <label class="lab" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="aiAuto" ${c.auto?'checked':''}> لو الأمر مش مفهوم محلياً، اسأل الذكاء الاصطناعي تلقائياً</label>
 <div class="row"><button class="act lt" id="aiSave">حفظ الإعدادات</button><button class="act dg" id="aiClr">مسح المفتاح</button></div></details>`,()=>{
 const t=$('#cmdT');$$('#cmdEx .chip').forEach(b=>b.onclick=()=>{t.value=t.value?t.value+'\n'+b.textContent:b.textContent});
 $('#cmdGo').onclick=()=>{sheetCmd.last=t.value;closeSheet();execCmd(t.value,false)};$('#cmdAI').onclick=()=>{sheetCmd.last=t.value;closeSheet();execCmd(t.value,true)};
 const sv=()=>localStorage.setItem('ds_ai',JSON.stringify({base:$('#aiBase').value.trim(),key:$('#aiKey').value.trim(),model:$('#aiModel').value.trim(),auto:$('#aiAuto').checked}));
 $('#aiSave').onclick=()=>{sv();toast('اتحفظ على جهازك')};$('#aiClr').onclick=()=>{localStorage.removeItem('ds_ai');$('#aiKey').value='';toast('اتمسح')}})}

document.fonts.load('400 20px Cairo','ا');home();
window.__S=S;window.__gen=generate;

$('#npM').onclick=()=>{const e=$('#nP');e.value=Math.max(0,(parseInt(e.value)||0)-1)||''};$('#npP').onclick=()=>{const e=$('#nP');e.value=Math.min(40,(parseInt(e.value)||0)+1)};

function syncImg(){$$('#imgSeg button').forEach(x=>x.classList.toggle('on',(x.dataset.i||'')===(S.imgMode||'')))}
$$('#imgSeg button').forEach(b=>b.onclick=()=>{S.imgMode=b.dataset.i||'';syncImg()});

/* ---------- per-page command box ---------- */
const KIND_AR=[[/خطوات/,'steps'],[/(كروت|بطاقات|كارت)/,'cards'],[/نقاط/,'bullets'],[/(نص|فقره|فقرة)/,'text'],[/(ارقام|أرقام|احصائيات|إحصائيات)/,'stats'],[/رسم/,'chart'],[/اقتباس/,'quote']];
function convBody(lines,kind){const L=lines.map(l=>clean(l.replace(/^>\s*/,'')));if(kind==='steps')return L.map((l,i)=>(i+1)+'. '+l);if(kind==='cards'||kind==='bullets')return L.map(l=>'- '+l);if(kind==='text')return[L.join(' ')];if(kind==='quote')return['> '+L[0],...L.slice(1).map(l=>'- '+l)];return lines}
function pageApply(a){const doc=S.doc,pg=cur(),m=pg.meta,msg=[];
 if(['format','pages','pn','wm','build','delpage','duppage','addpage'].includes(a.do)&&!['delpage','duppage','addpage'].includes(a.do)){return['ده أمر للملف كله، استخدم زرار "أوامر" اللي تحت']}
 if(a.do==='style'||a.do==='colors'||a.do==='relayout'){if(!m){return['الصفحة دي مش من تصميم تلقائي']}
  if(a.do==='style'){m.sty=Math.max(0,Math.min(STYLES.length-1,+a.idx));regenPage(doc,S.page,0);return['ستايل الصفحة: '+STYLES[m.sty]]}
  if(a.do==='colors'){const p=palFrom(a.c1);m.th={c1:a.c1,c2:a.c2||p.c2,c3:a.c3||p.c3};regenPage(doc,S.page,0);return['غيرت ألوان الصفحة']}
  regenPage(doc,S.page,1);S.sel=null;return['غيرت ترتيب الصفحة']}
 if(a.do==='font'||a.do==='anim')a={...a,scope:a.scope==='sel'?'sel':'page'};if(a.do==='pagebg'||a.do==='trans')a={...a,all:false};
 return runAction(a)}
async function pageCmdLocal(text){const doc=S.doc,pg=cur(),m=pg.meta,msgs=[];
 let r;
 if((r=text.match(/حول(?:ها|ه|ي)?\s*(?:ل|إلى|الى)?\s*(.+)/))){const hit=KIND_AR.find(([re])=>re.test(r[1]));if(hit){if(!m||m.kind==='cover'||m.kind==='divider')return['الصفحة دي ما ينفعش تتحول'];const k=hit[1];const b=m.blk;let body=b.body.slice();if(k==='stats'||k==='chart'){if(!(body.length>=2&&body.every(l=>KV.test(l))))return['المحتوى مش أرقام (اسم: رقم) عشان يتحول '+(k==='chart'?'لرسم':'لأرقام')]}else body=convBody(body,k);
   const tmp={...b,body,kind:k};if(!forceKind(tmp))return['المحتوى مش مناسب للشكل ده (عدد النقاط)'];b.body=body;b.kind=k;m.kind=k;regenPage(doc,S.page,0);return['حوّلت الصفحة']}}
 if(/(ضيف|اضف|حط|زود)\w*\s*صور/.test(text)){if(!m||m.kind==='cover'||m.kind==='divider'||m.kind==='quote')return['الصفحة دي ما ينفعش فيها صورة'];const q=(text.match(/(?:عن|ل|لـ)\s+(.+)$/)||[])[1]||m.blk.img||m.blk.title||'';busy(true,'🖼️ بدوّر على صورة...');const f=await findImage(q.trim());if(!f)return['ملقيتش صورة مناسبة. جرّب تكتب: ضيف صورة عن كلمة أوضح'];IMGC[q.trim()]=f;m.blk.img=q.trim();m.blk.imk=q.trim();regenPage(doc,S.page,0);return['ضفت صورة']}
 if(/(شيل|امسح|احذف)\w*\s*(ال)?صور|بدون صور/.test(text)){if(m){m.blk.imk='';m.blk.img='';regenPage(doc,S.page,0)}return['شيلت الصورة']}
 if((r=text.match(/^(?:غير|خلي|عدل|بدل)\w*\s*(?:ال)?عنوان\s*(?:ل|الى|إلى|ب)?\s*(.+)$/))){if(!m)return['الصفحة دي مش من تصميم تلقائي'];m.blk.title=r[1].trim();regenPage(doc,S.page,0);return['غيرت العنوان']}
 const acts=parseLocal(text);if(!acts.length||acts.every(a=>a.do==='unknown'))return null;
 for(const a of acts){if(a.do==='unknown'){msgs.push('ما فهمتش: '+a.text);continue}msgs.push(...pageApply(a))}return msgs}
function aiPageSystem(){const pg=cur(),m=pg.meta,b=(m&&m.blk)||{title:'',body:[]};return `You edit ONE page of an Arabic-friendly document. Reply with ONLY one JSON object: {"say":"short Arabic sentence","page":null,"actions":[]}.
"page" (optional, only if the user wants the content or structure of this page changed): {"role":"intro|points|steps|stats|chart|quote|summary","title":"","items":[],"stats":[["label","value"]],"author":"","img":"English Wikipedia article title or empty"}. Keep the page's own content unless asked to change or add; keep the user's language.
"actions": edits of THIS page only: font{factor:1.2 or 0.85}, pagebg{color:"#hex"}, anim{name:""|fade|up|down|left|right|zoom|bounce|spin}, trans{name:""|fade|slide|zoom}, relayout{}, style{idx: ${STYLES.map((x,i)=>i+'='+x).join(', ')}}, colors{c1,c2,c3}, addtext{kind:"title"|"body",text}, addlist{items:[]}, addchart{rows:[[label,number]]}, align{v:"right"|"center"|"left"}, bold{}.
Current page ${S.page+1} of ${S.doc.pages.length}: kind=${m?m.kind:'custom'}; title="${b.title||''}"; lines: ${(b.body||[]).join(' | ')}`}
async function pageCmd(text,useAI){text=(text||'').trim();if(!text||!S.doc)return;const doc=S.doc;snap();busy(true,useAI?'✨ الذكاء الاصطناعي بيعدّل الصفحة دي...':'بنفذ على الصفحة...');
 try{let msgs=null;
  if(useAI){try{const j=parseAI(await aiCall(aiPageSystem(),text));msgs=[];const pg=cur(),m=pg.meta;
    if(j.page&&m){const cover=m.kind==='cover',old=m.blk;let nb;
     if(cover){nb={title:j.page.title||old.title,body:(j.page.items&&j.page.items.length)?[String(j.page.items[0])]:old.body,i:m.i,img:'',kind:''}}
     else{const mk=sectionsToMarkup({sections:[j.page]},true);nb=parse(mk)[0];nb.i=m.i;if(nb.img){busy(true,'🖼️ بدوّر على صورة...');const f=await findImage(nb.img);if(f){IMGC[nb.img]=f;nb.imk=imgKey(nb)}}else if(old.imk){nb.imk=old.imk}}
     m.blk=nb;m.kind=cover?'cover':(forceKind(nb)||classify(nb));regenPage(doc,S.page,0);msgs.push(j.say||'عدّلت الصفحة')}
    for(const a of (j.actions||[]))msgs.push(...pageApply(a));if(!msgs.length)msgs.push(j.say||'تمام')}
   catch(e){const lm=await pageCmdLocal(text);if(lm){msgs=['(الذكاء الاصطناعي مش متاح، نفذت محلي)',...lm]}else throw e}}
  else{msgs=await pageCmdLocal(text);if(!msgs){busy(false);toast('ما فهمتش الأمر. جرّب ✨ للذكاء الاصطناعي');S.hist.pop();return}}
  S.sel=null;render();toast('✅ '+msgs.join('، '));$('#pcIn').value=''}
 catch(e){S.hist.pop();toast('حصلت مشكلة: '+(e.name==='AbortError'?'الذكاء الاصطناعي اتأخر':e.message))}busy(false)}
$('#pcRun').onclick=()=>pageCmd($('#pcIn').value,false);$('#pcAI').onclick=()=>pageCmd($('#pcIn').value,true);
$('#pcIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pageCmd($('#pcIn').value,false)}});

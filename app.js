'use strict';
/* کلینیکێن مالتایێ — Dr. Mahdi. Kodda anahtar ve gerçek veri YOK. Sunucu adresi API; boşsa veri yalnız bu cihazda durur. */
const API='https://script.google.com/macros/s/AKfycby8xH0AQWXKBOuRop4PjufVMuAGIk5DlfPf18i7bdCg4nfjJP3x864E86KrgfBqPFM_NQ/exec';
const LS='mahdi_db_v1',KLS='mahdi_key',DLS='mahdi_draft',DOCLS='mahdi_docs';
const $=s=>document.querySelector(s);
/* RO: Dr. Mahdi'nin sayfası içinde açılan, yalnız bakılan program (index.html?gor=no) */
const RO=(()=>{try{const m=/[?&]gor=(\w+)/.exec(location.search);return m&&parent!==window&&parent.unitData(m[1])?m[1]:'';}catch(e){return'';}})();
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const wr=(k,v)=>{if(!RO)try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let KEY='';try{KEY=localStorage.getItem(KLS)||'';}catch(e){}
let DB=rd(LS,null),DOCS=rd(DOCLS,{}),ME=rd('mahdi_me',null),UNITS=rd('mahdi_units',{});
const roLoad=()=>{const u=parent.unitData(RO);DB={tx:u.tx.slice(),set:{lang:'ku',name:'',places:u.places,su:0}};ME={id:RO,role:u.role,name:u.name};DOCS={};UNITS={};};if(RO)roLoad();
window.unitData=i=>{const u=UNITS[i],d=DOCS[i]||{};return u?{tx:d.tx||[],places:d.places||DEFSET.places,role:u.role,name:u.name}:null;};
const who=()=>ME?ME.name:'Dr. Mahdi',whoR=()=>t(ME?ME.role:'ent');
const DEFSET={lang:'ku',name:'',places:[{i:'kasa',n:''},{i:'fib',n:'FIB'},{i:'qi',n:'Qi Card'}],su:0};
const S={v:'home',per:'today',from:'',to:'',m:'',q:'',tab:'all',acc:null,doc:null,dtab:'ops'};
/* dil cihaza ait (LG); ku(): dışarı giden makbuz/PDF/mesaj Türkçe ekranda da Behdînî çıkar */
let LG=rd('mahdi_dil','')||(DB&&DB.set&&DB.set.lang)||'ku',OUT=0;
const HT=typeof TR!=='undefined',L=()=>LG==='ar'?1:LG==='tr'&&HT&&!OUT?2:0;
const ku=f=>{const k=OUT;OUT=1;try{return f();}finally{OUT=k;}};
/* eczane: aynı program, satış / alış sözleriyle (rx_...). VU: Mahdi'nin baktığı kişinin türü */
let VU='';const RL=()=>VU||(ME?ME.role:''),isPh=()=>RL()==='pharm';
/* isSup: alış yerleri olanlar; isSvc: fiyat listesinden iş seçenler; isQ: ad yazmadan hızlı kayıt; isCs: işin bir kısmı klinikte kalır */
const isSup=()=>['pharm','nurse','lab'].includes(RL()),isSvc=()=>['women','nurse','lab'].includes(RL()),isQ=isSup,isCs=()=>RL()==='women';
const t=k=>{if(W['rx_'+k]&&(isPh()||isSup()&&(k==='buy'||k==='give')))k='rx_'+k;else if(k==='job'&&isSvc())k='jobS';return L()===2?TR[k]||k:(W[k]||[k,k])[L()];};
const arw=()=>L()===2?'← ':'→ ';
const langs=()=>'<div class="seg">'+[['ku','کوردی'],['ar','العربية']].concat(HT?[['tr','Türkçe']]:[]).map((x,i)=>'<button type="button" data-a="lang" data-v="'+x[0]+'" class="'+(L()===i?'on':'')+'">'+x[1]+'</button>').join('')+'</div>';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const today=()=>iso(new Date());
const shift=(d,n)=>{const a=d.split('-');return iso(new Date(+a[0],+a[1]-1,+a[2]+n));};
const dsh=d=>d?d.split('-').reverse().join('.'):'';
const dayN=d=>{const a=d.split('-');const g=new Date(+a[0],+a[1]-1,+a[2]).getDay();return L()===2?TRG[g]:DAYS[g][L()];};
const dayT=d=>(d===today()?t('today')+' · ':d===shift(today(),-1)?t('yest')+' · ':'')+dayN(d)+' '+N(dsh(d));
const lat=s=>String(s==null?'':s).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const nOf=v=>{const n=parseFloat(lat(v).replace(/[,٬،\s]/g,'').replace('٫','.'));return isNaN(n)?0:n;};
const R=(v,c)=>c==='IQD'?Math.round(v):Math.round(v*100)/100;
const CS=['USD','IQD'],Z=()=>({USD:0,IQD:0});
const plain=(v,c)=>{v=R(+v||0,c);const s=Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:c==='IQD'?0:2});return (v<0?'-':'')+(c==='IQD'?s+' IQD':'$'+s);};
const N=s=>'<span class="n">'+esc(s)+'</span>';
const M=(v,c,k)=>'<span class="n '+(k||'')+'">'+plain(v,c)+'</span>';
const M2=(o,k)=>{const a=CS.filter(c=>R(o[c],c));return (a.length?a:['USD']).map(c=>M(o[c],c,typeof k==='function'?k(o[c]):k)).join(' ');};
const has=o=>CS.some(c=>R(o[c],c));
/* özetlerde dolar ve dinar her zaman ikisi de görünür (MB); satırlarda yalnız olan para (M2) */
const MB=(o,k)=>CS.map(c=>M(o[c],c,typeof k==='function'?k(o[c]):k)).join(' ');
const oth=c=>c==='USD'?'IQD':'USD',pl2=o=>CS.filter(c=>R(o[c],c)).map(c=>plain(o[c],c)).join(' + ')||'$0';
/* fiyat / alış iki paralı: pr={USD,IQD}; eski kayıtta tek para (cur + total/amt) */
const pv=x=>x.pr||Object.assign(Z(),{[x.cur]:x.t==='buy'?x.amt:x.total});
const mvv=x=>x.ou?[x.ou,x.nn]:[Object.assign(Z(),{[x.c1]:x.a1}),Object.assign(Z(),{[x.c2]:x.a2})];
const IC={home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',ops:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',docs:'<path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',acc:'<path d="M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1zM4 7l11-4v4M16 13h4"/>',log:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',rep:'<path d="M5 20V10M12 20V4M19 20v-7"/>',cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',note:'<path d="M12 4a5 5 0 0 0-5 5v4l-2 3h14l-2-3V9a5 5 0 0 0-5-5M10 19a2 2 0 0 0 4 0"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',plus:'<path d="M12 5v14M5 12h14"/>',inn:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',out:'<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',stk:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',pill:'<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="5"/>'};
const I=k=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';

/* ---------- hesap: tek yerden ---------- */
const live=(tx,ty)=>tx.filter(x=>!x.del&&(!ty||x.t===ty));
const PL=()=>DB.set.places.map(p=>({i:p.i,n:p.i==='kasa'?t('kasa'):p.n}));
const plN=i=>(PL().find(p=>p.i===i)||{n:i}).n;
/* ödeme kendi parasındaki borçtan düşer; karşılık (q) yazılmışsa öteki paradaki borçtan */
const cr=(op,p)=>+p.q>0&&pv(op)[oth(p.c)]>0?[oth(p.c),+p.q]:[p.c,p.a];
/* iade: hem alınan paradan hem işin fiyatından düşer, kalan borç değişmez */
let IXa=null,IXm,IXk,IXn=0;/* kayıt dizini: binlerce kayıtta da hızlı bulunur */
function ix(){const a=DB.tx;if(IXa!==a||IXn>a.length){IXa=a;IXm=new Map();IXk=new Map();IXn=0;}for(;IXn<a.length;IXn++){const x=a[IXn];IXm.set(x.i,IXn);if(x.ref){const k=IXk.get(x.ref);k?k.push(IXn):IXk.set(x.ref,[IXn]);}}}
const ixN=i=>{ix();const k=IXm.get(i);return k===undefined?-1:k;},kids=i=>{ix();return(IXk.get(i)||[]).map(k=>DB.tx[k]);};
function opInfo(op,tx){if(tx===DB.tx)tx=kids(op.i);const pr=pv(op),got=Z(),ret=Z(),ad=(o,p)=>{const[c,a]=cr(op,p);o[c]+=a;},f=g=>{const o=Z();CS.forEach(c=>o[c]=R(g(c),c));return o;};(op.pays||[]).forEach(p=>ad(got,p));tx.forEach(x=>{if(x.del||x.ref!==op.i)return;if(x.t==='pay')x.pays.forEach(p=>ad(got,p));if(x.t==='ret')x.pays.forEach(p=>ad(ret,p));});
 return{paid:f(c=>got[c]-ret[c]),ret:f(c=>ret[c]),tot:f(c=>pr[c]-ret[c]),left:f(c=>pr[c]-got[c])};}
const pDate=(x,op)=>x.t==='op'?(x.dd||x.d):(op&&(op.dd||op.d)>x.d?(op.dd||op.d):x.d);
/* kâr = biten işlerin değeri − masraf − borçla alınan mal. Bekleyen işe bağlı masraf da bekler. */
function calc(tx,f,to){const o={pl:{},cash:Z(),prof:Z(),pend:Z(),pcash:Z(),work:Z(),coll:Z(),exp:Z(),buy:Z(),bk:{med:Z(),sup:Z(),oth:Z()},owe:Z(),cost:Z(),waste:Z(),bret:Z(),cs:Z(),acc:{},cnt:0,debt:{}},by={};
 const L0=live(tx),rf={},K=stk(tx);o.stk=K;L0.forEach(x=>{if(x.t==='op')by[x.i]=x;else if(x.ref)(rf[x.ref]=rf[x.ref]||[]).push(x);});
 const inR=d=>(!f||d>=f)&&(!to||d<=to);
 const mv=(p,c,a)=>{(o.pl[p]=o.pl[p]||Z())[c]+=a;o.cash[c]+=a;};
 L0.forEach(x=>{const sg={op:1,pay:1,take:1,exp:-1,give:-1,ret:-1,buy:-1}[x.t];
  if(sg&&!((x.t==='pay'||x.t==='ret')&&!by[x.ref]))(x.pays||[]).forEach(p=>{mv(p.p,p.c,sg*p.a);
   const op=x.t==='op'?x:x.ref?by[x.ref]:null;if(op&&!op.st)o.pcash[p.c]+=sg*p.a;
   if((x.t==='op'||x.t==='pay'||x.t==='ret')&&inR(x.d))o.coll[p.c]+=sg*p.a;
   if(x.t==='ret'){const[c,q]=cr(op,p);if(!op.st)o.pend[c]-=q;else if(inR(pDate(x,op))){o.work[c]-=q;o.prof[c]-=q;}}
   if(x.t==='exp'){if(op&&!op.st)o.pend[p.c]-=p.a;else if(inR(pDate(x,op))){o.exp[p.c]+=p.a;o.prof[p.c]-=p.a;}}});
  if(x.t==='op'){const v=pv(x);/* klinikte kalan pay: kârdan düşer, kliniğe borç olur */if(x.cs)CS.forEach(c=>{const k=+x.cs[c]||0;if(!k)return;if(!x.st)o.pend[c]-=k;else{(o.acc.klinik=o.acc.klinik||Z())[c]-=k;if(inR(pDate(x))){o.cs[c]+=k;o.prof[c]-=k;}}});if(!x.st)CS.forEach(c=>o.pend[c]+=v[c]);else if(inR(pDate(x))){CS.forEach(c=>{o.work[c]+=v[c];o.prof[c]+=v[c];});o.cnt++;}
   const l=opInfo(x,rf[x.i]||[]).left;if(has(l)){o.debt[x.i]=l;CS.forEach(c=>o.owe[c]+=l[c]);}}
  if(x.t==='move'){const[u,n]=mvv(x);CS.forEach(c=>{mv(x.p1,c,-u[c]);mv(x.p2,c,n[c]);});}
  if(x.t==='adj')mv(x.p,x.c,x.a);
  if(x.t==='buy'||x.t==='give'||x.t==='take'){const a=x.acc?o.acc[x.acc]=o.acc[x.acc]||Z():Z();
   /* alışta hemen verilen para borçtan düşer; kayıtlı olmayan yerde (acc boş) borç yoktur */
   if(x.t==='buy'){const v=pv(x);CS.forEach(c=>{a[c]-=v[c];if(inR(x.d)){o.buy[c]+=v[c];if(!x.ln)o.prof[c]-=v[c];if(o.bk[x.kd])o.bk[x.kd][c]+=v[c];}});(x.pays||[]).forEach(p=>{const[c,q]=cr(x,p);a[c]+=q;});}
   else x.pays.forEach(p=>{const[c,q]=+p.q>0?[oth(p.c),+p.q]:[p.c,p.a];a[c]+=(x.t==='give'?1:-1)*q;});}
  /* ilaçlı alış stoktur, kârdan düşmez; satılınca maliyeti düşer */
  if(x.ln||x.t==='stok'||x.t==='bret')phCalc(o,K,x,inR,x.acc?o.acc[x.acc]=o.acc[x.acc]||Z():Z());
 });return o;}
const myDebt=c=>{const m=Z(),y=Z();Object.values(c.acc).forEach(a=>CS.forEach(k=>{if(a[k]<0)m[k]-=a[k];else y[k]+=a[k];}));return{m,y};};
const accs=()=>live(DB.tx,'acct');
/* alış yapılan yerler (eczane): hid=listeden silinmiş, kayıtları ve borcu durur */
const KD=['med','sup','oth'],KS=()=>isPh()?KD:['sup','oth'],opN=x=>x.pat||!isPh()&&x.job||t('sale'),nrm=n=>lat(n).trim().toLowerCase().replace(/\s+/g,' '),byN=(n,no)=>accs().filter(a=>nrm(a.name)===nrm(n)&&a.i!==no).sort((a,b)=>(a.hid||0)-(b.hid||0))[0];
const buyN=x=>accN(x.acc)||x.to||t('unreg');
const sups=()=>{const u={};live(DB.tx).forEach(x=>{if(x.acc)u[x.acc]=(u[x.acc]||0)+1;});return accs().filter(a=>!a.hid).sort((a,b)=>(u[b.i]||0)-(u[a.i]||0)||(a.cr||0)-(b.cr||0));};
/* kişiye olan borç (bu kayıt sayılmadan) */
const accOwe=(i,no)=>{const a=calc(DB.tx.filter(x=>x.i!==no)).acc[i]||Z(),o=Z();CS.forEach(c=>o[c]=R(Math.max(0,-a[c]),c));return o;};
const accN=i=>i==='klinik'?t('clin'):(rec(i)||{}).name||'';
function snap(tx){const c=calc(tx),r={};const add=(k,l,v,cu,ty)=>r[k]={l,v:R(v,cu),c:cu,ty};
 CS.forEach(k=>{PL().forEach(p=>add('p'+p.i+k,p.n,(c.pl[p.i]||Z())[k],k,'m'));add('pr'+k,t('profit'),c.prof[k],k,'m');add('pe'+k,'⏳ '+t('profit'),c.pend[k],k,'w');Object.keys(c.acc).forEach(a=>add('a'+a+k,(tx.find(x=>x.i===a)||{}).name||accN(a),c.acc[a][k],k,'m'));});
 live(tx,'op').forEach(x=>{const z=c.debt[x.i];if(z)CS.forEach(k=>add('o'+x.i+k,t('patDebt')+(x.pat?' · '+x.pat:''),z[k],k,'d'));});Object.defineProperty(r,'_k',{value:c.stk});return r;}
/* Şimdi → Sonra: düzeltmede "önce", kaydın hiç olmadığı hâldir; yani işin kendi etkisi görünür */
function ioTable(recs){const ids=recs.map(r=>r.i),rel=x=>(x.t==='pay'||x.t==='ret')&&ids.includes(x.ref)&&!ids.includes(x.i);
 const base=DB.tx.filter(x=>!ids.includes(x.i)&&!rel(x));const A=snap(base),B=snap(base.concat(recs,DB.tx.filter(rel)));return ioT(A,B,stIo(A._k,B._k,recs));}
/* stok da Şimdi → Sonra görünür */
const stIo=(a,b,recs)=>{const s=new Set();recs.forEach(x=>{if(x.it)s.add(x.it);(x.ln||[]).forEach(l=>l.i&&s.add(l.i));});const q=(k,i)=>k&&k.S[i]?k.S[i].q:0;return [...s].filter(i=>q(a,i)!==q(b,i)).slice(0,12).map(i=>{const un=itUn(i);return '<tr><td>'+esc(itN(i))+'</td><td class="mut">'+qTx(q(a,i),un)+'</td><td class="'+(q(b,i)<0?'neg':'')+'">'+qTx(q(b,i),un)+'</td></tr>';}).join('');};
function ioT(A,B,ex){ex=ex||'';Object.keys(A).forEach(k=>{if(!B[k])B[k]=Object.assign({},A[k],{v:0});});
 const ks=Object.keys(B).filter(k=>(A[k]?A[k].v:0)!==B[k].v||(!A[k]&&B[k].v));
 if(!ks.length&&!ex)return'';const cl=(v,ty)=>ty==='w'?'wait':ty==='d'?(v>0?'neg':''):v<0?'neg':v>0?'pos':'';
 return '<div class="io"><div class="lb">'+t('effect')+'</div><table><tr><th></th><th>'+t('before')+'</th><th>'+t('after')+'</th></tr>'+ks.map(k=>{const a=A[k]?A[k].v:0,b=B[k];return '<tr><td>'+esc(b.l)+'</td><td>'+M(a,b.c,'mut')+'</td><td>'+M(b.v,b.c,cl(b.v,b.ty))+'</td></tr>';}).join('')+ex+'</table></div>';}

/* ---------- kayıt, geri al ---------- */
let busy=0;
const top0=()=>{$('#view').scrollTop=0;},cl=o=>JSON.parse(JSON.stringify(o)),rec=i=>DB.tx[ixN(i)];
function persist(){if(RO)return;store();queue();}
/* Çok kayıtta tarayıcının küçük deposu yetmez: tamamı IndexedDB'de, küçük depoda yalnız henüz gönderilmemiş olanlar durur */
const idb=(m,k,v)=>new Promise(o=>{try{const q=indexedDB.open('malta',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=()=>o(null);q.onsuccess=()=>{const d=q.result,T=d.transaction('k',m?'readwrite':'readonly'),s=T.objectStore('k');if(m){s.put(v,k);T.oncomplete=()=>{d.close();o(1);};T.onerror=T.onabort=()=>{d.close();o(null);};}else{const g=s.get(k);g.onsuccess=()=>{d.close();o(g.result||null);};g.onerror=()=>{d.close();o(null);};}};}catch(e){o(null);}});
const BIG=2500;let BOOT=0,idT;
function store(){if(RO||BOOT)return;if(DB.tx.length<BIG){let ok=0;try{localStorage.setItem(LS,JSON.stringify(DB));ok=1;}catch(e){}if(ok)return;}
 wr(LS,{part:1,set:DB.set,ok:DB.ok||0,tx:DB.tx.filter(x=>(x.u||0)>=(DB.ok||0))});clearTimeout(idT);idT=setTimeout(()=>idb(1,'db',{id:rd('mahdi_id',''),db:DB}),400);}
function docStore(){if(RO)return;let n=0;Object.values(DOCS).forEach(d=>n+=(d.tx||[]).length);if(n<BIG){try{localStorage.setItem(DOCLS,JSON.stringify(DOCS));return;}catch(e){}}wr(DOCLS,{big:1});idb(1,'docs',DOCS);}
/* Her kayıt Günlük'e de düşer (lg:1). Türü 'note' olduğu için sunucu bunları başkasına göstermez. ch=[no, eski, yeni] */
function put(recs,msg,un,rb){if(RO)return;const now=Date.now(),ch=recs.map(x=>{const o=rec(x.i);return[x.i,o?cl(o):null];});
 recs.forEach((x,k)=>{x.u=now;if(!x.cr)x.cr=now;const j=ixN(x.i);if(j<0)DB.tx.push(x);else DB.tx[j]=x;ch[k].push(cl(x));});
 const rg=ch.length>15?'r'+uid():0;for(let k=0;k<ch.length;k+=15){const e={i:'g'+uid()+k,t:'note',lg:1,d:today(),u:now,cr:now,un:un?1:0,ch:ch.slice(k,k+15)};if(rb)e.rb=rb;if(rg){e.rg=rg;e.rn=k;}DB.tx.push(e);}
 /* son 8 günün kaydı hep durur: saate geri dönüş buradan yapılır */
 const g=DB.tx.filter(x=>x.lg&&!x.del&&x.cr<now-8*864e5);if(g.length>400)g.sort((a,b)=>a.cr-b.cr).slice(0,g.length-400).forEach(x=>{x.del=1;x.ch=[];x.u=now;});
 persist();render();if(CUR&&!F)CUR();toast(msg||t('saved'));}
let TT;function toast(m,ms){$('#toast').innerHTML='<div class="in"><span>'+esc(m)+'</span></div>';clearTimeout(TT);TT=setTimeout(()=>$('#toast').innerHTML='',ms||2600);}
/* silmede tarayıcı kutusu yok: aynı düğmeye ikinci dokunuş onaydır */
function ask(b){if(b.dataset.ok)return true;const o=b.innerHTML;b.dataset.ok=1;b.classList.add('ask');b.textContent=t('again');setTimeout(()=>{if(!b.isConnected)return;b.innerHTML=o;delete b.dataset.ok;b.classList.remove('ask');},3500);return false;}
function delRec(i){const x=rec(i);if(!x)return;const hs=x.t==='acct'&&live(DB.tx).some(y=>y.acc===i);if(i==='klinik'||hs&&!isSup())return toast(t('hasTx'),4000);const us=x.t==='item'&&live(DB.tx).some(y=>y.it===i||(y.ln||[]).some(l=>l.i===i));
 const l=[Object.assign({},x,hs||us?{hid:1}:{del:1})];if(x.t==='op')live(DB.tx).filter(y=>y.ref===i).forEach(y=>l.push(Object.assign({},y,{del:1})));
 F=null;if(x.t==='op'||x.t==='item')shut();else pop1();if(x.t==='acct'&&S.acc===i)pop1();put(l,t('deleted'));}

/* ---------- geri: telefonun geri hareketi, üstteki Geri düğmesi ve Esc aynı yoldan ---------- */
let NAV=[],CUR=null;
const push=f=>{NAV.push(f);history.pushState({n:NAV.length},'');};
const pop1=()=>{if(!NAV.length)return false;const f=NAV.pop();history.back();f();return true;};
const popTo=n=>{const k=NAV.length-n;if(k>0){NAV.length=n;history.go(-k);}};
history.replaceState({n:0},'');
addEventListener('popstate',e=>{const n=(e.state&&e.state.n)||0;let f=null;while(NAV.length>n)f=NAV.pop();if(f)f();});
const closeM=()=>{F=null;FK=null;CUR=null;$('#modal').innerHTML='';};
const show=fn=>{const p=CUR,f=()=>{F=null;CUR=p;if(p)p();else{closeM();render();}};f.m=1;push(f);CUR=fn;F=null;fn();};
const swap=fn=>{if(!CUR)return show(fn);CUR=fn;F=null;fn();};
const shut=()=>{let n=NAV.length;while(n&&NAV[n-1].m)n--;closeM();popTo(n);};
const snapP=()=>{const s=Object.assign({acc:null,doc:null},S),y=$('#view').scrollTop;return()=>{Object.assign(S,s);render();$('#view').scrollTop=y;};};

/* ---------- formlar ---------- */
let F=null,ioW=0;
function sheet(title,html){const na=$('.sheet')?' na':'';$('#modal').innerHTML='<div class="sheet'+na+'"><div role="dialog" aria-label="'+esc(title)+'"><div class="sh"><button class="btn s" data-a="back" aria-label="'+t('back')+'">'+(NAV.length>1&&NAV[NAV.length-1].m&&NAV[NAV.length-2].m?arw()+t('back'):I('x'))+'</button><h1>'+esc(title)+'</h1></div>'+html+'</div></div>';}
let NCB=null;function nameSheet(title,v,cb){show(()=>{NCB=cb;sheet(title,'<form id="nF"><div class="f"><label for="nn">'+t('name')+'</label><input id="nn" autocomplete="off" value="'+esc(v||'')+'"></div><button class="btn p w">'+t('save')+'</button></form>');});}
const inp=(k,l,o)=>{o=o||{};return '<div class="f"><label for="f_'+k+'">'+t(l)+'</label><input id="f_'+k+'" data-f="'+k+'" type="'+(o.ty||'text')+'" '+(o.num?'class="num" inputmode="decimal" data-num="1" ':'')+(o.tel?'inputmode="tel" dir="ltr" ':'')+(o.list?'list="dl_'+k+'" ':'')+'autocomplete="off" value="'+esc(F[k]==null?'':F[k])+'">'+(o.list?'<datalist id="dl_'+k+'">'+[...new Set(o.list)].filter(Boolean).slice(0,200).map(v=>'<option value="'+esc(v)+'">').join('')+'</datalist>':'')+'</div>';};
const seg=(k,o,l)=>'<div class="f">'+(l?'<span class="lb">'+t(l)+'</span>':'')+'<div class="seg">'+o.map(([v,n])=>'<button type="button" data-seg="'+k+'" data-v="'+v+'" class="'+(String(F[k])===String(v)?'on':'')+'">'+esc(n)+'</button>').join('')+'</div></div>';
const curO=()=>[['USD','$ '+t('usd')],['IQD',t('iqd')]];
const plSel=(k)=>'<select data-f="'+k+'" aria-label="'+t('place')+'">'+PL().map(p=>'<option value="'+p.i+'"'+(F[k]===p.i?' selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select>';
/* iki para birlikte; işin parasından farklı olana elle karşılık yazılır, kendiliğinden çeviri yok */
const mix=(l,eq)=>'<div class="f"><span class="lb">'+t(l)+'</span>'+CS.map(c=>'<div class="mr"><b>'+t(c==='USD'?'usd':'iqd')+'</b><input class="num" inputmode="decimal" data-num="1" data-f="a'+c+'" aria-label="'+t(c==='USD'?'usd':'iqd')+'" value="'+esc(F['a'+c]||'')+'">'+plSel('p'+c)+'</div>'+(eq?'<div class="mr q" data-eq="'+c+'"><span>'+t(c==='USD'?'eqI':'eqU')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="q'+c+'" aria-label="'+t(c==='USD'?'eqI':'eqU')+'" value="'+esc(F['q'+c]||'')+'"></div>':'')).join('')+'</div>';
const mixOut=v=>CS.filter(c=>nOf(F['a'+c])>0).map(c=>{const o={p:F['p'+c],c,a:R(nOf(F['a'+c]),c)},q=nOf(F['q'+c]);if(v&&v[oth(c)]>0&&q>0)o.q=R(q,oth(c));return o;});
/* dolar ve dinar yan yana iki kutu */
const two=l=>'<div class="f"><span class="lb">'+t(l)+'</span><div class="tw">'+CS.map(c=>'<label><span>'+t(c==='USD'?'usd':'iqd')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="t'+c+'" value="'+esc(F['t'+c]||'')+'"></label>').join('')+'</div></div>';
const twoOut=()=>{const o=Z();CS.forEach(c=>o[c]=R(nOf(F['t'+c]),c));return o;},twoIn=o=>({tUSD:gN(o.USD||''),tIQD:gN(o.IQD||'')});
const main=v=>v.USD>0?'USD':'IQD',noQ=(v,ps)=>ps.some(p=>!(v[p.c]>0)&&!(p.q>0));
const g3=v=>v?String(v).replace(/\B(?=(\d{3})+(?!\d))/g,','):'';const gN=v=>{const a=String(v||'').split('.');return a[0]?g3(a[0])+(a[1]?'.'+a[1]:''):'';};
const mixIn=ps=>{const o={pUSD:'kasa',pIQD:'kasa',aUSD:'',aIQD:'',qUSD:'',qIQD:''};(ps||[]).forEach(p=>{o['a'+p.c]=gN(p.a);o['p'+p.c]=p.p;if(p.q)o['q'+p.c]=gN(p.q);});return o;};
/* düzenlemede işin bütün para satırları: k = pay (alınan), ret (iade), exp (masraf); o:1 = işle birlikte alınan */
const opRows=x=>{const l=x.pays.map(p=>({k:'pay',o:1,d:'',c:p.c,a:gN(p.a),p:p.p,q:p.q?gN(p.q):''}));live(DB.tx).filter(y=>y.ref===x.i&&['pay','ret','exp'].includes(y.t)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.cr||0)-(b.cr||0)).forEach(y=>y.pays.forEach(p=>l.push({k:y.t,id:y.i,d:y.d,c:p.c,a:gN(p.a),p:p.p,q:p.q?gN(p.q):'',desc:y.desc||''})));return l;};
const rowUi=(w,i)=>{const n=k=>' data-r="'+i+':'+k+'"',opt=(v,o)=>o.map(([a,b])=>'<option value="'+a+'"'+(a===v?' selected':'')+'>'+esc(b)+'</option>').join('');
 return '<div class="pr '+w.k+'"><div class="ph"><b>'+t({pay:'payIn',ret:'ret',exp:'exp'}[w.k])+'</b><input type="date"'+n('d')+' aria-label="'+t('date')+'" value="'+(w.d||F.d)+'"><button type="button" class="btn s r" data-a="rDel" data-i="'+i+'" aria-label="'+t('del')+'">'+I('x')+'</button></div><div class="pg"><input class="num" inputmode="decimal" data-num="1"'+n('a')+' aria-label="'+t('amt')+'" value="'+esc(w.a)+'"><select'+n('c')+' aria-label="'+t('usd')+' / '+t('iqd')+'">'+opt(w.c,[['USD',t('usd')],['IQD',t('iqd')]])+'</select><select'+n('p')+' aria-label="'+t('place')+'">'+opt(w.p,PL().map(p=>[p.i,p.n]))+'</select></div>'+
  (w.k==='exp'?'<input'+n('desc')+' aria-label="'+t('what')+'" placeholder="'+t('what')+'" value="'+esc(w.desc||'')+'">':'<div class="mr q" data-rq="'+i+'"><span></span><input class="num" inputmode="decimal" data-num="1"'+n('q')+' value="'+esc(w.q||'')+'"></div>')+'</div>';};
const rowsUi=()=>'<div class="f"><span class="lb">'+t('hist')+' · '+t('exps')+'</span>'+F.rows.map(rowUi).join('')+'<div class="bar">'+[['pay','payIn'],['exp','exp'],['ret','ret']].map(([k,n])=>'<button type="button" class="btn s" data-a="rAdd" data-v="'+k+'">+ '+t(n)+'</button>').join('')+'</div></div>';
function rowsOut(o){o.pays=[];const g={},old=live(DB.tx).filter(y=>y.ref===o.i&&['pay','ret','exp'].includes(y.t));
 F.rows.forEach(w=>{const a=R(nOf(w.a),w.c);if(!(a>0))return;const p={p:w.p,c:w.c,a};if(w.k!=='exp'&&pv(o)[oth(w.c)]>0&&nOf(w.q)>0)p.q=R(nOf(w.q),oth(w.c));const d=w.d||o.d;if(w.o&&d===o.d){o.pays.push(p);return;}
  let id=w.id||(w.nid=w.nid||uid());if(g[id]&&(g[id].d!==d||g[id].t!==w.k||(g[id].desc||'')!==(w.desc||'')))id=w.nid=w.nid||uid();
  if(!g[id]){const b=old.find(y=>y.i===id&&y.t===w.k);g[id]=Object.assign({},b||{i:id,t:w.k,note:''},{ref:o.i,d,pays:[]});if(w.k==='exp')g[id].desc=w.desc||'';}g[id].pays.push(p);});
 return[o].concat(Object.values(g),old.filter(y=>!g[y.i]).map(y=>Object.assign({},y,{del:1})));}
const FORMS={
op:{ti:x=>x?'edit':'newOp',init:x=>x?{pat:x.pat,ph:x.ph,job:x.job,...twoIn(pv(x)),st:x.st?1:0,d:x.d,dd:x.dd||'',note:x.note,rows:opRows(x),...(isPh()?PHF.op.init(x):{}),...(isSvc()?{sv:x.sv||[],kUSD:gN((x.cs||{}).USD||''),kIQD:gN((x.cs||{}).IQD||'')}:{})}:Object.assign({st:1,d:today()},mixIn(),isSvc()?{sv:[]}:{},isPh()?PHF.op.init():{}),
 body:()=>isPh()?PHF.op.body()+(F.rows?'':mix('got',1)+'<div id="chg"></div>')+inp('d','date',{ty:'date'})+inp('pat','pat',{list:pats()})+inp('ph','ph',{tel:1})+inp('job','note')+(F.rows?rowsUi():''):(isSvc()?svPick():'')+inp('pat','pat',{list:pats()})+inp('ph','ph',{tel:1})+inp('job','job',{list:live(DB.tx,'op').map(x=>x.job)})+two('price')+(isCs()?twoK():'')+(F.rows?'':mix('got',1))+(isQ()?'':seg('st',[[1,'✓ '+t('done')],[0,'⏳ '+t('pend')]],'status'))+inp('d','date',{ty:'date'})+(F.rows?'<div id="ddb">'+inp('dd','ddone',{ty:'date'})+'</div>'+rowsUi():'')+inp('note','note'),
 out:x=>{const v=twoOut(),o=Object.assign({},x||{i:uid(),t:'op'},{pat:F.pat||'',ph:F.ph||'',job:F.job||'',pr:v,cur:main(v),total:v[main(v)],st:+F.st,d:F.d||today(),note:F.note||''});o.dd=o.st?(F.dd||(x&&!x.st?today():o.d)):'';if(o.st&&(o.dd<o.d||isQ()))o.dd=o.d;if(isSvc()){o.sv=F.sv||[];if(isCs()){const k={USD:R(nOf(F.kUSD),'USD'),IQD:R(nOf(F.kIQD),'IQD')};if(has(k))o.cs=k;else delete o.cs;}}if(isPh())PHF.op.out(o);if(!F.rows){o.pays=mixOut(v);if(isPh())phChg(v,o.pays);return[o];}return rowsOut(o);},
 err:l=>{const pe=isPh()&&PHF.err(l);if(pe)return pe;const o=l[0],ids=l.map(x=>x.i),f=opInfo(o,DB.tx.filter(x=>!ids.includes(x.i)).concat(l)),v=pv(o),q=l.some(x=>!x.del&&['op','pay','ret'].includes(x.t)&&noQ(v,x.pays)),bad=k=>CS.find(c=>f[k][c]<0);return !o.pat.trim()&&(!isQ()||has(f.left)||!has(v))?t(isQ()&&has(v)?'eCust':isQ()?'eAmt':'eName'):o.cs&&CS.some(c=>o.cs[c]>v[c])?t('eShare'):!has(v)?t('eAmt'):q?t('eEq'):bad('paid')?t('eRet')+pl2(f.paid):bad('left')?t('eOver')+pl2(v):'';}},
pay:{ti:x=>x?'edit':'payIn',init:(x,a)=>{const f=Object.assign({ref:x?x.ref:a,d:x?x.d:today(),note:x?x.note:''},mixIn(x&&x.pays));if(!x){const l=opInfo(rec(a),DB.tx).left;CS.forEach(c=>f['a'+c]=gN(l[c]||''));f.pf=1;}return f;},
 body:()=>{const o=rec(F.ref);return '<div class="io"><b>'+esc(o.pat)+'</b><div class="sm mut">'+esc(o.job)+'</div>'+t('left')+': '+M2(opInfo(o,DB.tx.filter(y=>y.i!==F.id)).left,'neg')+'</div>'+mix('got',1)+inp('d','date',{ty:'date'})+inp('note','note');},
 out:x=>[Object.assign({},x||{i:uid(),t:'pay'},{ref:F.ref,d:F.d||today(),note:F.note||'',pays:mixOut(pv(rec(F.ref)))})],
 err:([z])=>{const o=rec(z.ref),T=DB.tx.filter(y=>y.i!==z.i),f=opInfo(o,T.concat([z]));return !z.pays.length?t('eAmt'):noQ(pv(o),z.pays)?t('eEq'):CS.some(c=>f.left[c]<0)?t('eOver')+pl2(opInfo(o,T).left):'';}},
ret:{ti:x=>x?'edit':'ret',init:(x,a)=>Object.assign({rl:x?Object.fromEntries((x.ln||[]).map(z=>[z.k,{b:'',s:gN(z.q)}])):{},gt:x?1:0,ref:x?x.ref:a,d:x?x.d:today(),note:x?x.note:''},mixIn(x&&x.pays)),
 body:()=>{const o=rec(F.ref);return '<div class="io"><b>'+esc(o.pat)+'</b><div class="sm mut">'+esc(o.job)+'</div>'+t('paid')+': '+M2(opInfo(o,DB.tx.filter(y=>y.i!==F.id)).paid,'pos')+'</div>'+retBody(o)+mix('paidP',1)+inp('d','date',{ty:'date'})+inp('note','note');},
 out:x=>{const o=rec(F.ref),z=Object.assign({},x||{i:uid(),t:'ret'},{ref:F.ref,d:F.d||today(),note:F.note||'',pays:mixOut(pv(o))});if(o.ln){z.ln=o.ln.map((l,k)=>({k,i:l.i,q:retQ(o,k)})).filter(w=>w.q>0);if(!z.ln.length)delete z.ln;}return[z];},
 err:([z])=>{const o=rec(z.ref),T=DB.tx.filter(y=>y.i!==z.i),f=opInfo(o,T.concat([z]));return retErr(o,z)||(!z.pays.length)&&t('eAmt')||(noQ(pv(o),z.pays)?t('eEq'):CS.some(c=>f.paid[c]<0)?t('eRet')+pl2(opInfo(o,T).paid):'');}},
exp:{ti:x=>x?'edit':'newExp',init:(x,a)=>Object.assign({desc:x?x.desc:'',ref:x?x.ref:(a||''),d:x?x.d:today()},mixIn(x&&x.pays)),
 body:()=>{const o=F.ref&&rec(F.ref);return (o?'<div class="io"><b>'+esc(o.pat)+'</b> <span class="sm mut">'+esc(o.job)+'</span></div>':'')+inp('desc','what',{list:live(DB.tx,'exp').map(x=>x.desc)})+mix('paidP')+inp('d','date',{ty:'date'});},
 out:x=>[Object.assign({},x||{i:uid(),t:'exp'},{desc:F.desc||'',ref:F.ref||'',d:F.d||today(),pays:mixOut()})],err:([r])=>!r.pays.length?t('eAmt'):''},
acct:{ti:x=>x?'edit':'newAcc',init:x=>({name:x?x.name:'',kind:x?x.kind:isSup()?KS()[0]:'comp',ph:x?x.ph:''}),body:()=>seg('kind',(isSup()?KS():['comp','person']).map(k=>[k,t(k)]),'kind')+inp('name','name')+inp('ph','ph',{tel:1}),
 out:x=>{const h=!x&&isSup()&&F.name&&byN(F.name);return[Object.assign({},x||(h&&h.hid?Object.assign({},h,{hid:0}):{i:uid(),t:'acct',d:today()}),{name:(F.name||'').trim(),kind:F.kind,ph:F.ph||''})];},err:([r])=>!r.name?t('eName'):isSup()&&(z=>z&&!z.hid)(byN(r.name,r.i))?t('eDup'):''},
buy:{ti:x=>x?'edit':isSup()?'buyT':'buy',init:(x,a)=>isSup()?FORMS.buyP.init(x,a):({acc:x?x.acc:a,...(x?twoIn(pv(x)):{}),desc:x?x.desc:'',d:x?x.d:today()}),body:()=>isSup()?FORMS.buyP.body():'<div class="io"><b>'+esc(accN(F.acc))+'</b></div>'+inp('desc','what')+two('amt')+inp('d','date',{ty:'date'}),
 out:x=>{if(isSup())return FORMS.buyP.out(x);const v=twoOut();return[Object.assign({},x||{i:uid(),t:'buy'},{acc:F.acc,pr:v,cur:main(v),amt:v[main(v)],desc:F.desc||'',d:F.d||today()})];},err:l=>isSup()?FORMS.buyP.err(l):!has(pv(l[0]))?t('eAmt'):''},
/* eczane alışı: depo / malzemeci / kayıtlı olmayan yer. Verilmeyen kısım o yerin borcu olur */
buyP:{init:(x,a)=>Object.assign({acc:x?x.acc||'?':a||'',to:x?x.to||'':'',lst:'',kd:x?x.kd||KS()[0]:(z=>z&&KD.includes(z.kind)?z.kind:KS()[0])(a&&rec(a)),...(x?twoIn(pv(x)):{}),desc:x?x.desc:'',d:x?x.d:today(),nid:uid(),aid:uid()},mixIn(x&&x.pays),PHF.buy.init(x)),
 body:()=>{const l=sups(),c=F.acc&&F.acc!=='?'&&!l.some(a=>a.i===F.acc)&&rec(F.acc);if(c)l.unshift(c);const ch=(v,n)=>'<button type="button" data-seg="acc" data-v="'+v+'" class="'+(F.acc===v?'on':'')+'">'+n+'</button>';
  return '<div class="f"><span class="lb">'+t('frm')+'</span><div class="chips">'+l.map(a=>ch(a.i,'<b>'+esc(a.name)+'</b><small>'+t(a.kind)+'</small>')).join('')+ch('?','<b>'+t('unreg')+'</b><small>'+t('oth')+'</small>')+'</div></div>'+
   (F.acc==='?'?inp('to','name')+seg('lst',[['',t('once')],['1',t('keep')]]):'')+seg('kd',KS().map(k=>[k,t('kd_'+k)]),'what')+PHF.buy.body()+(F.md==='l'?'':two('amt'))+inp('no','k_inv')+mix('paidN',1)+'<button type="button" class="btn s w" data-a="allP" style="margin-bottom:12px">✓ '+t('allP')+'</button>'+inp('desc','note')+inp('d','date',{ty:'date'});},
 out:x=>{const v=twoOut(),fr=F.acc==='?',n=(F.to||'').trim(),o=Object.assign({},x||{i:F.nid,t:'buy'},{acc:fr?'':F.acc||'',to:fr?n:'',kd:F.kd,pr:v,cur:main(v),amt:v[main(v)],pays:mixOut(v),desc:F.desc||'',d:F.d||today()}),l=[o];
  /* kayıtlı olmayan yer: listede aynı ad varsa ona yazılır; borç kaldıysa ya da "listeye ekle" ise yer açılır */
  if(fr&&n){const b=byN(n);if(b||F.lst==='1'||has(opInfo(o,[]).left)){o.to='';o.acc=b?b.i:F.aid;if(!b)l.push({i:F.aid,t:'acct',d:o.d,name:n,kind:F.kd,ph:''});else if(b.hid)l.push(Object.assign({},b,{hid:0}));}}PHF.buy.out(o,l);return l;},
 err:l=>{const z=l[0],v=pv(z),f=opInfo(z,[]),pe=PHF.err(l);return !F.acc?t('ePick'):pe?pe:!has(v)?t('eAmt'):noQ(v,z.pays)?t('eEq'):CS.some(c=>f.left[c]<0)?t('eOver')+pl2(v):!z.acc&&has(f.left)?t('eWho'):'';}},
move:{ti:x=>x?'edit':'move',init:x=>{const[u,n]=x?mvv(x):[Z(),Z()],same=CS.every(c=>u[c]===n[c]);return{p1:x?x.p1:'kasa',p2:x?x.p2:'fib',uUSD:gN(u.USD||''),uIQD:gN(u.IQD||''),nUSD:same?'':gN(n.USD||''),nIQD:same?'':gN(n.IQD||''),d:x?x.d:today()};},
 body:()=>[['1','from','u','outA'],['2','to','n','inA']].map(([k,l,z,a])=>'<div class="f"><span class="lb">'+t(l)+'</span>'+plSel('p'+k)+'</div><div class="f"><span class="lb">'+t(a)+'</span><div class="tw">'+CS.map(c=>'<label><span>'+t(c==='USD'?'usd':'iqd')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="'+z+c+'" value="'+esc(F[z+c]||'')+'"></label>').join('')+'</div></div>').join('')+inp('d','date',{ty:'date'}),
 /* giren boşsa çıkanın aynısı girer (yalnız yer değişir) */
 out:x=>{const u=Z(),n=Z();CS.forEach(c=>{u[c]=R(nOf(F['u'+c]),c);n[c]=R(nOf(F['n'+c]),c);});return[Object.assign({},x||{i:uid(),t:'move'},{p1:F.p1,p2:F.p2,ou:u,nn:has(n)?n:Object.assign({},u),d:F.d||today()})];},
 err:([z])=>!has(z.ou)?t('eAmt'):z.p1===z.p2&&CS.every(c=>z.ou[c]===z.nn[c])?t('eSame'):''},
adj:{ti:()=>'setCash',init:()=>({p:'kasa',d:today()}),body:()=>'<div class="f"><span class="lb">'+t('place')+'</span>'+plSel('p')+'</div>'+two('real'),
 out:()=>{const pl=calc(DB.tx).pl[F.p]||Z();return CS.filter(c=>String(F['t'+c]||'')!=='').map(c=>({i:uid(),t:'adj',p:F.p,c,a:R(nOf(F['t'+c])-pl[c],c),d:today()}));},err:l=>l.length?'':t('eAmt')},
appt:{ti:x=>x?'edit':'newAppt',init:x=>x?{pat:x.pat,ph:x.ph,job:x.job,d:x.d,time:x.time}:{d:today(),time:'17:00'},body:()=>inp('pat','pat',{list:pats()})+inp('ph','ph',{tel:1})+inp('job','job')+inp('d','date',{ty:'date'})+inp('time','time',{ty:'time'}),
 out:x=>[Object.assign({},x||{i:uid(),t:'appt'},{pat:F.pat||'',ph:F.ph||'',job:F.job||'',d:F.d||today(),time:F.time||''})],err:([r])=>!r.pat.trim()?t('eName'):''},
note:{ti:x=>x?'edit':'newNote',init:x=>({text:x?x.text:''}),body:()=>'<div class="f"><textarea data-f="text" rows="5" aria-label="'+t('text')+'">'+esc(F.text)+'</textarea></div>',out:x=>[Object.assign({},x||{i:uid(),t:'note',d:today()},{text:F.text||''})],err:([r])=>!r.text.trim()?t('text'):''},
rem:{ti:x=>x?'edit':'newRem',init:x=>({text:x?x.text:'',d:x?x.d:today()}),body:()=>inp('text','text')+inp('d','date',{ty:'date'}),out:x=>[Object.assign({},x||{i:uid(),t:'rem'},{text:F.text||'',d:F.d||today()})],err:([r])=>!r.text.trim()?t('text'):''}
};
Object.assign(FORMS,PHFORMS);
/* fiyat listesi: tahlil, hemşire işi, film. pr = fiyat, cs = klinikte kalan */
FORMS.svc={ti:x=>x?'edit':'svcN',init:x=>x?{name:x.name,...twoIn(pv(x)),kUSD:gN((x.cs||{}).USD||''),kIQD:gN((x.cs||{}).IQD||'')}:{name:''},body:()=>inp('name','name')+two('price')+(isCs()?twoK():''),
 out:x=>{const v=twoOut(),k={USD:nOf(F.kUSD),IQD:nOf(F.kIQD)},o=Object.assign({},x||{i:uid(),t:'svc',d:today()},{name:(F.name||'').trim(),pr:v});if(has(k))o.cs=k;else delete o.cs;return[o];},err:([o])=>!o.name?t('eName'):!has(pv(o))?t('eAmt'):o.cs&&CS.some(c=>o.cs[c]>o.pr[c])?t('eShare'):svcs().some(y=>y.i!==o.i&&nrm(y.name)===nrm(o.name))?t('eDup'):''};
const svcs=()=>live(DB.tx,'svc').sort((a,b)=>(a.cr||0)-(b.cr||0)),twoK=()=>'<div class="f"><span class="lb">'+t('k_share')+'</span><div class="tw">'+CS.map(c=>'<label><span>'+t(c==='USD'?'usd':'iqd')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="k'+c+'" value="'+esc(F['k'+c]||'')+'"></label>').join('')+'</div></div>';
const svPick=()=>{const l=svcs();return l.length?'<div class="f"><span class="lb">'+t('svc')+'</span><div class="chips">'+l.map(x=>'<button type="button" data-a="svT" data-i="'+x.i+'" class="'+((F.sv||[]).includes(x.i)?'on':'')+'"><b>'+esc(x.name)+'</b><small>'+pl2(pv(x))+'</small></button>').join('')+'</div></div>':'';};
/* müşteri fazla verdiyse: kasaya tutar girer, para üstü ekranda yazar */
function phChg(v,ps){F.ch='';if(ps.length!==1)return;const p=ps[0];if(v[p.c]>0&&!(v[oth(p.c)]>0)&&p.a>v[p.c]){F.ch=plain(p.a-v[p.c],p.c);p.a=v[p.c];}}
['give','take'].forEach(k=>FORMS[k]={ti:x=>x?'edit':k,init:(x,a)=>Object.assign({acc:x?x.acc:a,desc:x?x.desc:'',d:x?x.d:today()},mixIn(x&&x.pays)),body:()=>{const w=accOwe(F.acc,F.id);return '<div class="io"><b>'+esc(accN(F.acc))+'</b>'+(k==='give'&&has(w)?'<div>'+t('me')+': '+M2(w,'neg')+'</div>':'')+'</div>'+mix(k==='give'?'paidP':'got',k==='give')+inp('desc','what')+inp('d','date',{ty:'date'});},out:x=>[Object.assign({},x||{i:uid(),t:k},{acc:F.acc,desc:F.desc||'',d:F.d||today(),pays:mixOut(k==='give'?{USD:1,IQD:1}:0)})],err:([r])=>!r.pays.length?t('eAmt'):''});
const pats=()=>[...new Set(live(DB.tx).filter(x=>x.pat).map(x=>x.pat))];
const dk=()=>F.ty+'|'+(F.arg||'');
function openF(ty,id,arg,pre){const kf=phKeep(ty,id);if(kf){F=kf;drawF();return;}const x=id?rec(id):null,f=FORMS[ty];F=Object.assign(f.init(x,arg),{ty,id,arg:arg||''});const dr=rd(DLS,{});if(!x&&!pre&&dr[dk()]){const z=dr[dk()],od=z.on&&z.on!==today();Object.assign(F,z);if(od&&F.d===z.on)F.d=today();}if(pre)Object.assign(F,pre);drawF();}
function drawF(){const sc=$('.sheet>div'),sy=F.rd&&sc?sc.scrollTop:0;const x=F.id?rec(F.id):null,f=FORMS[F.ty];sheet(t(f.ti(x)),'<form autocomplete="off">'+f.body()+'<div id="io"></div><div class="err" role="alert"></div><div class="bar"><button type="submit" class="btn p">'+t('save')+'</button>'+(x?'<button type="button" class="btn r" data-a="del" data-i="'+x.i+'">'+t('del')+'</button>':'<button type="button" class="btn" data-a="drop">'+t('cancel')+'</button>')+'</div></form>');liveF();if(F.rd){$('.sheet>div').scrollTop=sy;F.rd=0;}}
function liveF(){cartLive();const x=F.id?rec(F.id):null;
 /* karşılık kutusu: işte o parada fiyat yoksa ya da o parada borçtan fazla yazılmışsa çıkar */
 if(['op','pay','ret'].includes(F.ty)){const l=FORMS[F.ty].out(x),o=F.ty==='op'?l[0]:rec(F.ref),v=pv(o),ids=l.map(y=>y.i),f=opInfo(o,DB.tx.filter(y=>!ids.includes(y.i)).concat(l)),on=(c,a,q,k)=>nOf(a)>0&&v[oth(c)]>0&&(!(v[c]>0)||nOf(q)>0||(k==='ret'?f.paid:f.left)[c]<0);
  document.querySelectorAll('[data-eq]').forEach(e=>{const c=e.dataset.eq;e.style.display=on(c,F['a'+c],F['q'+c],F.ty)?'':'none';});
  document.querySelectorAll('[data-rq]').forEach(e=>{const w=F.rows[e.dataset.rq];e.style.display=on(w.c,w.a,w.q,w.k)?'':'none';e.firstChild.textContent=t(w.c==='USD'?'eqI':'eqU');});}
 if(F.ty==='give'||F.ty==='buy'&&isSup()){const v=F.ty==='give'?accOwe(F.acc,F.id):twoOut();document.querySelectorAll('[data-eq]').forEach(e=>{const c=e.dataset.eq;e.style.display=nOf(F['a'+c])>0&&(nOf(F['q'+c])>0&&(F.ty==='give'||v[oth(c)]>0)||v[oth(c)]>0&&!(v[c]>0))?'':'none';});}
 if($('#ddb'))$('#ddb').style.display=+F.st?'':'none';
 const er=$('.sheet .err');if(er)er.textContent='';
 let h='';if(!['acct','appt','note','rem','item','svc'].includes(F.ty)){const g=()=>{try{h=ioTable(FORMS[F.ty].out(x));}catch(e){}$('#io').innerHTML=h;if($('#chg'))$('#chg').innerHTML=F.ch?'<div class="io tot"><div class="kv"><b>'+t('k_chng')+'</b><b>'+N(F.ch)+'</b></div></div>':'';};/* çok kayıtta yazarken takılmasın */clearTimeout(ioW);if(DB.tx.length>4000&&$('#io').innerHTML)ioW=setTimeout(()=>{if(F&&$('#io'))g();},350);else g();}
 if(!F.id){const d=rd(DLS,{});d[dk()]=Object.assign({},F,{on:today()});wr(DLS,d);}}
const dropD=()=>{const d=rd(DLS,{});delete d[dk()];wr(DLS,d);};
const mup=e=>{const el=e.target;if(el.dataset.rg&&e.type==='change'){S[el.dataset.rg]=el.value;S.per='pick';render();}};
document.addEventListener('change',mup);
document.addEventListener('input',e=>{const el=e.target;if(el.id==='q'){S.q=el.value;$('#ol').innerHTML=opsL();return;}
 if(el.id==='pq'){const q=lat(el.value).toLowerCase();document.querySelectorAll('#pl .op').forEach(o=>o.style.display=lat(o.textContent).toLowerCase().includes(q)?'':'none');return;}
 const ds=el.dataset;if(!F||!(ds.f||ds.r))return;if(ds.num&&el.selectionStart===el.value.length){const s=lat(el.value).replace(/[^\d.]/g,''),a=s.split('.');el.value=g3(a[0])+(a.length>1?'.'+a[1].slice(0,2):'');}
 if(ds.r){const[i,k]=ds.r.split(':');F.rows[i][k]=el.value;liveF();return;}
 F[ds.f]=el.value;
 if(F.ty==='ret'&&/^a(USD|IQD)$/.test(ds.f))F.gt=1;
 if(F.ty==='op'&&!F.rows&&(isPh()||isSvc())){if(/^a(USD|IQD)$/.test(ds.f))F.gt=1;else if(/^t(USD|IQD)$/.test(ds.f)&&!F.gt){const k='a'+ds.f.slice(1),e=$('.sheet [data-f="'+k+'"]');F[k]=el.value;if(e)e.value=el.value;}}
 /* ödeme: kalan hazır yazılı; öteki parayla yazılınca kalan karşılık kutusuna geçer (kur yok, elle değişir) */
 if(F.pf&&/^a(USD|IQD)$/.test(ds.f)){const k=ds.f.slice(1),c=oth(k),l=opInfo(rec(F.ref),DB.tx).left;if(!(l[k]>0)&&l[c]>0){F['q'+k]=F['a'+c];F['a'+c]='';const g=(n,v)=>{const e=$('.sheet [data-f="'+n+'"]');if(e)e.value=v;};g('a'+c,'');g('q'+k,F['q'+k]);}F.pf=0;}
 if(F.ty==='op'&&ds.f==='pat'&&!F.ph){const o=live(DB.tx).find(y=>y.pat===el.value&&y.ph);if(o){F.ph=o.ph;const p=$('#f_ph');if(p)p.value=o.ph;}}
 liveF();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&CUR)pop1();});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='gateF')return gateTry();if(e.target.id==='uF'){const n=$('#un').value.trim();if(n&&Date.now()-busy>1500){busy=Date.now();unitCall({name:n,role:$('#ur').value});}return;}if(e.target.id==='nF'){const n=$('#nn').value.trim(),f=NCB;if(!n)return;NCB=null;pop1();f(n);return;}if(!F||Date.now()-busy<1500)return;const x=F.id?rec(F.id):null,f=FORMS[F.ty],r=f.out(x),er=f.err(r);if(er){$('.err').textContent=er;return;}busy=Date.now();dropD();const ni=F.ty==='item'&&!F.id?[r[0].i,eIn(F.e||'')||'']:0;F=null;pop1();if(CUR&&CUR.sw)pop1();put(r);if(ni&&F&&F.ln&&F.md==='l'){busy=0;addI(ni[0],ni[1]);}});

/* ---------- görünümler ---------- */
function range(){const d=today();if(S.per==='today')return[d,d];if(S.per==='yest')return[shift(d,-1),shift(d,-1)];if(S.per==='all')return['',''];if(S.per==='pick'){const a=S.from||d,b=S.to||d;return a<=b?[a,b]:[b,a];}const m=S.m||d.slice(0,7);return[m+'-01',m+'-31'];}
const rTxt=()=>{const r=range();return S.per==='month'?r[0].slice(5,7)+'/'+r[0].slice(0,4):S.per==='all'?t('all'):r[0]===r[1]?dsh(r[0]):dsh(r[0])+' – '+dsh(r[1]);};
function perBar(all){const o=['today','yest','month','pick'].concat(all?['all']:[]);let h='<div class="seg" style="margin-bottom:10px;overflow:auto">'+o.map(k=>'<button data-a="per" data-v="'+k+'" class="'+(S.per===k?'on':'')+'">'+t(k)+'</button>').join('')+'</div>';
 if(S.per==='month')h+='<div class="bar" style="margin-bottom:10px;align-items:center"><button class="btn s" data-a="mm" data-v="-1" aria-label="-">'+(L()===2?'‹':'›')+'</button><b style="flex:1;text-align:center">'+N(rTxt())+'</b><button class="btn s" data-a="mm" data-v="1" aria-label="+">'+(L()===2?'›':'‹')+'</button></div>';
 if(S.per==='pick'){const r=range();h+='<div class="two"><input type="date" data-rg="from" aria-label="'+t('from')+'" value="'+r[0]+'"><input type="date" data-rg="to" aria-label="'+t('to')+'" value="'+r[1]+'"></div>';}return h;}
const kpi=(l,o,go,b,sm)=>{const x=CS;return '<button class="kpi '+(b?'b':'')+'" data-a="'+go+'"><span class="l">'+t(l)+'</span>'+x.map((c,k)=>'<span class="'+(k?'v2':'v')+(b==='n'&&o[c]>0?' neg':b&&o[c]<0?' neg':'')+'">'+M(o[c],c)+'</span>').join('')+(sm||'')+'</button>';};
const sgn={op:1,pay:1,take:1,exp:-1,give:-1,ret:-1};
const money=x=>x.t==='stok'?qTx(x.q,itUn(x.it)):x.t==='bret'?M2(pv(x)):x.t==='move'?(([u,n])=>M2(u)+(CS.every(c=>u[c]===n[c])?'':'<span class="sm mut">→</span>'+M2(n)))(mvv(x)):x.t==='adj'?M(x.a,x.c):x.t==='buy'?M2(pv(x)):x.pays.map(p=>M(p.a,p.c,sgn[x.t]>0?'pos':'neg')).join('');
function rowOp(x){const f=opInfo(x,DB.tx),nm=opN(x);return '<div class="op '+(!x.st?'p':has(f.left)?'d':'')+'"><button class="row" data-a="op" data-i="'+x.i+'"><div class="m"><b>'+esc(nm)+'</b><span class="sm mut">'+esc([lnT(x),nm===x.job?'':x.job].filter(Boolean).join(' · '))+'</span><div>'+(!x.st?'<span class="tag p">⏳ '+t('pend')+'</span> ':'')+(has(f.left)?'<span class="tag d">'+t('left')+' '+M2(f.left)+'</span>':'<span class="tag">'+t('full')+'</span>')+'</div></div><div class="e">'+M2(f.tot)+'</div></button></div>';}
const WH={cnt:'k_cnt',exp:'k_expd',dmg:'k_dmg',open:'k_opst'};
function rowTx(x){if(x.t==='op')return rowOp(x);const o=x.ref&&rec(x.ref);
 const ti=x.t==='pay'||x.t==='ret'?(o?o.pat:''):x.t==='exp'?(x.desc||t('exp')):x.t==='move'?plN(x.p1)+' ← '+plN(x.p2):x.t==='adj'?t('setCash')+' · '+plN(x.p):x.t==='buy'?buyN(x):x.t==='stok'?itN(x.it):accN(x.acc);
 const su={pay:'payIn',ret:'ret',exp:'exp',move:'move',adj:'setCash',buy:'buy',give:'give',take:'take',bret:'k_bret',stok:WH[x.why]}[x.t];
 return '<div class="op" style="border-inline-start-color:'+(sgn[x.t]===1?'var(--pos)':sgn[x.t]?'var(--neg)':'#9DB4B0')+'"><button class="row" data-a="'+(x.t==='adj'?'adj':'ed')+'" data-i="'+x.i+'"><div class="m"><b>'+esc(ti)+'</b><span class="sm mut">'+t(su)+(x.t==='buy'&&x.kd?' · '+t('kd_'+x.kd):'')+(x.ln&&x.t!=='ret'?' · '+esc(lnT(x)):'')+(x.desc&&x.t!=='exp'?' · '+esc(x.desc):'')+(o&&x.t==='exp'?' · '+esc(o.pat):'')+(x.pays&&x.pays.length?' · '+[...new Set(x.pays.map(p=>plN(p.p)))].map(esc).join('، '):'')+'</span>'+(x.t==='buy'&&x.pays?(l=>has(l)?'<div>'+(x.pays.length?'<span class="tag">'+t('paid')+' '+x.pays.map(p=>M(p.a,p.c)).join(' ')+'</span> ':'')+'<span class="tag d">'+t('debt')+' '+M2(l)+'</span></div>':'<div><span class="tag">'+t('full')+'</span></div>')(opInfo(x,[]).left):'')+'</div><div class="e">'+money(x)+'</div></button></div>';}
const MT=['op','pay','ret','exp','buy','give','take','move','adj','bret','stok'];
const srt=(a,b)=>a.d<b.d?1:a.d>b.d?-1:(b.cr||0)-(a.cr||0);
function dayList(l,row){if(!l.length)return '<div class="empty">'+t('none')+'</div>';let d='',h='';l.sort(srt).slice(0,400).forEach(x=>{if(x.d!==d){d=x.d;h+='<div class="day"><span>'+dayT(d)+'</span></div>';}h+=row(x);});return h;}
function opsL(){const q=lat(S.q).toLowerCase(),r=range();let l=live(DB.tx).filter(x=>MT.includes(x.t)&&(S.per==='all'||q||S.tab==='owe'||S.tab==='pend'||(x.d>=r[0]&&x.d<=r[1])));
 if(S.tab==='owe')l=l.filter(x=>x.t==='op'&&has(opInfo(x,DB.tx).left));if(S.tab==='pend')l=l.filter(x=>x.t==='op'&&!x.st);if(S.tab==='buy'||S.tab==='sale')l=l.filter(x=>S.tab==='buy'?x.t==='buy':x.t==='op');
 if(q)l=l.filter(x=>{const o=x.ref&&rec(x.ref);return [x.pat,x.ph,x.job,x.no,lnT(x),x.desc,x.note,accN(x.acc),x.to,o&&o.pat].join(' ').toLowerCase().includes(q);});
 return (['all','buy','sale'].includes(S.tab)&&!q?perBar(1):'')+dayList(l,rowTx);}
/* Günlük: ne zaman ne yazıldı, ne değişti; oradan geri alınır */
const tm=n=>{const d=new Date(n);return p2(d.getHours())+':'+p2(d.getMinutes());};
const evN=x=>({op:isPh()?'sale':'job',pay:'payIn',ret:'ret',exp:'exp',buy:'buy',give:'give',take:'take',move:'move',adj:'setCash',item:'k_item',stok:'k_stk',bret:'k_bret',svc:'svc',acct:'acc',appt:'appt',rem:'rems',note:'notes'}[x.t]||'job');
const evK=e=>e.un?'undone':e.ch[0][2].del||e.ch[0][2].hid&&e.ch[0][1]&&!e.ch[0][1].hid?'deleted':e.ch[0][1]&&!e.ch[0][1].del?'chg':'nw';
const recT=x=>x.t==='stok'?itN(x.it):x.t==='op'&&x.ln&&!x.pat?lnT(x):x.t==='buy'&&'kd'in x?buyN(x):x.pat||x.name||(x.ref&&(rec(x.ref)||{}).pat)||x.desc||x.text||(x.acc?accN(x.acc):x.p1?plN(x.p1)+' ← '+plN(x.p2):x.p?plN(x.p):'')||'';
const evT=e=>e.rb?t('rb')+' · '+rbL(e.rb):recT(e.ch[0][2]);
const evA=e=>e.rg?DB.tx.filter(x=>x.lg&&!x.del&&x.rg===e.rg).sort((a,b)=>a.rn-b.rn):[e],evC=e=>[].concat(...evA(e).map(x=>x.ch));
const rbL=n=>dsh(iso(new Date(n)))+' '+tm(n);
const payT=x=>(x.pays||[]).map(p=>plain(p.a,p.c)+' · '+plN(p.p)+(p.q?' = '+p.q.toLocaleString('en-US'):'')).join(' + ');
const FLD=[['pat','pat'],['name','name'],['acc','frm',x=>x.acc?accN(x.acc):''],['to','frm'],['kd','what',x=>x.kd?t('kd_'+x.kd):''],['text','text'],['job','job'],['desc','what'],['ph','ph'],['d','date',x=>dsh(x.d)],['time','time'],['total','price',x=>pl2(pv(x))],['amt','amt',x=>pl2(pv(x))],['pays','paid',payT],['st','status',x=>t(x.st?'done':'pend')],['dd','ddone',x=>dsh(x.dd)],['p1','outA',x=>pl2(mvv(x)[0])+' · '+plN(x.p1)],['p2','inA',x=>pl2(mvv(x)[1])+' · '+plN(x.p2)],['a','amt',x=>plain(x.a,x.c)+' · '+plN(x.p)],['ln','k_items',x=>(x.ln||[]).map(l=>itN(l.i||((rec(x.ref)||{}).ln||[])[l.k]?.i)+' ×'+l.q+(l.u==='s'?' '+t('k_strip'):'')+(l.b?' +'+l.b:'')+(l.p||l.c?' · '+plain(l.p||l.c,l.cu||x.cu||'IQD'):'')).join('، ')],['no','k_inv'],['it','k_item',x=>itN(x.it)],['why','kind',x=>t(WH[x.why])],['q','k_qty',x=>x.t==='stok'?qPl(x.q,itUn(x.it)):''],['e','k_skt',x=>eTx(x.e)],['sci','k_sci'],['bc','k_bc'],['un','k_un',x=>x.un>1?x.un:''],['sp','k_sp',x=>x.sp?plain(x.sp,x.cu||'IQD'):''],['ss','k_ss',x=>x.ss?plain(x.ss,x.cu||'IQD'):''],['mn','k_mn'],['raf','k_raf'],['pr','price',x=>x.t==='svc'?pl2(x.pr):''],['cs','k_share',x=>x.cs&&has(x.cs)?pl2(x.cs):''],['note','note']];
/* Saate geri dön: seçilen andan sonraki her hesap kaydı o andaki hâline döner (en çok 7 gün). Randevu, not ve hatırlatma silinmez. */
const RBD=7,RBT=['item','svc','stok','bret','op','pay','ret','exp','buy','give','take','move','adj','acct'];
const rbCut=()=>{const d=$('#rbD'),h=$('#rbT');return d&&h&&d.value&&h.value?new Date(d.value+'T'+h.value.slice(0,5)+':59.999').getTime():0;};
const rbEq=x=>{const o=Object.assign({},x,{del:x.del?1:0});delete o.u;delete o.cr;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};
function rbPlan(cut){const first={},out=[];if(!cut)return out;DB.tx.filter(x=>x.lg&&!x.del&&x.cr>cut).sort((a,b)=>a.cr-b.cr||(a.rn||0)-(b.rn||0)).forEach(e=>e.ch.forEach(([i,o])=>{if(!(i in first))first[i]=o;}));
 DB.tx.forEach(x=>{if(!(x.i in first))return;const o=first[x.i];
  if(x.t==='appt'){if(o&&!x.del&&(o.done||0)!==(x.done||0))out.push({k:'ed',c:x,n:Object.assign(cl(x),{done:o.done||0})});return;}
  if(!RBT.includes(x.t))return;const n=o?cl(o):Object.assign(cl(x),{del:1});if((x.del&&n.del)||rbEq(x)===rbEq(n))return;out.push({k:n.del?'del':x.del?'back':'ed',c:x,n});});return out;}
const rbSn=tx=>{const r=snap(tx),c=calc(tx);Object.keys(r).forEach(k=>{if(k[0]==='o')delete r[k];});CS.forEach(k=>r['o'+k]={l:t('owe'),v:c.owe[k],c:k,ty:'d'});return r;};
const rbSig=l=>l.map(x=>x.c.i+x.k+(x.c.u||0)).join('|');
function rbSheet(){const n=new Date(),v=$('#rbD')?[$('#rbD').value,$('#rbT').value]:[iso(new Date(n-36e5)),tm(n-36e5)];
 sheet(t('rb'),'<div class="two2"><div class="f"><label for="rbD">'+t('date')+'</label><input id="rbD" type="date" min="'+iso(new Date(n-RBD*864e5))+'" max="'+iso(n)+'" value="'+v[0]+'"></div><div class="f"><label for="rbT">'+t('time')+'</label><input id="rbT" type="time" value="'+v[1]+'"></div></div><div id="rbO"></div>');rbShow();}
function rbShow(){const b=$('#rbO');if(!b)return;const c=rbCut(),now=Date.now(),er=!c?'':c>now+6e4?'rbF':c<now-RBD*864e5?'rbM':'';if(!c||er){b.innerHTML=er?'<div class="err">'+t(er)+'</div>':'';return;}
 const l=rbPlan(c);if(!l.length){b.innerHTML='<div class="empty">'+t('rbN')+'</div>';return;}
 const mp={};l.forEach(x=>mp[x.n.i]=x.n);const amt=z=>z.t==='op'?M2(pv(z)):MT.includes(z.t)?money(z):'';
 b.innerHTML=ioT(rbSn(DB.tx),rbSn(DB.tx.map(x=>mp[x.i]||x)))+'<div class="card">'+l.map(x=>{const z=x.k==='del'?x.c:x.n,a=amt(x.c),q=amt(x.n);return '<div class="row"><div class="m"><b class="'+(x.k==='del'?'neg':x.k==='back'?'pos':'')+'">'+t({del:'rbD',back:'rbB',ed:'rbE'}[x.k])+'</b><span class="sm mut">'+t(evN(z))+(recT(z)?' · '+esc(recT(z)):'')+' · '+N(dsh(z.d||iso(new Date(z.cr||now))))+'</span></div><div class="e">'+(x.k==='ed'&&a!==q?'<s class="mut">'+a+'</s>'+q:amt(z))+'</div></div>';}).join('')+'</div><button class="btn r w" data-a="rbGo" data-g="'+esc(rbSig(l))+'">⏪ '+t('rbG')+' · '+N(rbL(c))+'</button>';}
document.addEventListener('input',e=>{if(e.target.id==='rbD'||e.target.id==='rbT')rbShow();});
function evSheet(i){const e=rec(i),can=!e.ux&&evC(e).every(([k,,n])=>{const c=rec(k),q=x=>JSON.stringify(Object.assign({},x,{u:0,del:x.del?1:0}));return c&&q(c)===q(n);});
 sheet(evT(e)||t('log'),'<div class="mut sm" style="margin-bottom:8px">'+t(evK(e))+' · '+N(dsh(iso(new Date(e.cr)))+' '+tm(e.cr))+'</div>'+evC(e).map(([,o,n])=>{const ed=o&&!o.del&&!n.del;const l=FLD.filter(([k])=>k in n).map(([k,w,f])=>{const g=x=>x?(f?f(x):x[k])||'':'',a=g(o),b=g(n);if(ed?a===b:!b)return'';return '<div class="kv"><span>'+t(w)+'</span><b style="text-align:end;overflow-wrap:anywhere">'+(ed?'<s class="mut">'+esc(a||'—')+'</s><br>':'')+esc(b||'—')+'</b></div>';}).join('');return l||!ed?'<div class="card"><h2>'+t(evN(n))+(n.del?' · '+t('deleted'):'')+'</h2>'+l+'</div>':'';}).join('')+(can?'<button class="btn r w" data-a="undo" data-i="'+i+'">↩ '+t('undo')+'</button>':'<div class="empty">'+t(e.ux?'undone':'later')+'</div>'));}
const actB=()=>{const b=(a,v,ic,l,p)=>'<button class="btn'+(p?' p':'')+'" data-a="'+a+'" data-v="'+v+'">'+I(ic)+t(l)+'</button>';return '<div class="act">'+b('new','op','plus','newOp',1)+(isPh()?b('new','buy','pill','buyT',1)+b('new','exp','out','newExp')+b('pickGive','','out','give')+b('pickPay','','inn','payIn')+b('go','acc','acc','supL'):isSup()?b('new','buy','pill','buyT',1)+b('pickPay','','inn','payIn')+b('new','exp','out','newExp')+b('pickGive','','out','give')+b('go','svc','ops','svc'):b('pickPay','','inn','payIn')+b('new','exp','out','newExp')+(isCs()?b('pickGive','','out','clinP')+b('go','svc','ops','svc')+b('go','cal','cal','appt'):''))+'</div>';};
const phKv=(c,kv)=>(has(c.cs)?kv('k_share',c.cs,'neg'):'')+(isPh()?(has(c.bret)?kv('k_bret',c.bret,'pos'):'')+(has(c.cost)?kv('k_cogs',c.cost,'neg'):'')+(has(c.waste)?kv('k_waste',c.waste,'neg'):''):'');
const bkKv=(c,kv)=>isSup()?KD.filter(k=>has(c.bk[k])).map(k=>kv(' · '+t('kd_'+k),c.bk[k],'neg')).join(''):'';
const supRow=(a,b,ro)=>'<div class="row"><button class="m" style="border:0;background:none;text-align:start;padding:0" data-a="acc" data-i="'+a.i+'"><b>'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span>'+(has(b)?CS.filter(k=>R(b[k],k)).map(k=>'<div class="sm">'+t(b[k]<0?'me':'they')+' '+M(Math.abs(b[k]),k,b[k]<0?'neg':'pos')+'</div>').join(''):'')+'</button>'+(ro?'':'<button class="btn s" data-a="ed" data-i="'+a.i+'">'+t('edit')+'</button><button class="btn s r" data-a="supDel" data-i="'+a.i+'">'+t('del')+'</button>')+'</div>';
const supList=(c,ro)=>sups().concat(accs().filter(a=>a.hid&&has(c.acc[a.i]||Z()))).map(a=>supRow(a,c.acc[a.i]||Z(),ro)).join('')||'<div class="empty">'+t('none')+'</div>';
const V={
svc(){return '<div class="card"><h2>'+t('svc')+'</h2>'+(svcs().map(x=>'<div class="row"><div class="m"><b>'+esc(x.name)+'</b><span class="sm mut">'+(x.cs&&has(x.cs)?t('k_share')+': '+pl2(x.cs):'')+'</span></div><div class="e">'+M2(pv(x))+'</div><button class="btn s" data-a="ed" data-i="'+x.i+'">'+t('edit')+'</button><button class="btn s r" data-a="svD" data-i="'+x.i+'">'+t('del')+'</button></div>').join('')||'<div class="empty">'+t('none')+'</div>')+'<button class="btn p w" style="margin-top:10px" data-a="new" data-v="svc">'+I('plus')+t('svcN')+'</button></div>';},
stk(){return stkV();},
home(){const c=calc(DB.tx),m=today().slice(0,7),pm=calc(DB.tx,m+'-01',m+'-31'),d=myDebt(c),td=today();const due=live(DB.tx,'rem').filter(x=>!x.done&&x.d<=td),ap=live(DB.tx,'appt').filter(x=>!x.done&&x.d===td).sort((a,b)=>a.time<b.time?-1:1),pe=live(DB.tx,'op').filter(x=>!x.st);
 return bubs()+'<div class="two kpis">'+kpi('profit',pm.prof,'goRep','','<span class="sm" style="opacity:.8">'+t('month')+'</span>'+(has(c.pend)?'<small>⏳ '+M2(c.pend)+'</small>':''))+kpi('cash',c.cash,'goAcc','',has(c.pcash)?'<small>⏳ '+M2(c.pcash)+'</small>':'')+kpi('owe',c.owe,'goOwe','n')+kpi('mine',d.m,'goAcc','n')+'</div>'+
 actB()+(isPh()?phAl():'')+
 (due.length?'<div class="card" style="border-color:#EBC9C5"><h2 class="neg">'+t('rems')+'</h2>'+due.map(rowRem).join('')+'</div>':'')+
 '<div class="cols"><div>'+(ap.length?'<div class="card"><h2>'+t('appt')+' · '+t('today')+'</h2>'+ap.map(rowAp).join('')+'</div>':'')+(pe.length?'<div class="day"><span>⏳ '+t('pend')+'</span></div>'+pe.sort(srt).map(rowOp).join(''):'')+'</div><div>'+dayList(live(DB.tx).filter(x=>MT.includes(x.t)&&x.d===td),rowTx)+'</div></div>';},
ops(){return actB()+'<div class="f"><input id="q" type="search" placeholder="'+t('search')+'" aria-label="'+t('search')+'" value="'+esc(S.q)+'"></div><div class="seg" style="margin-bottom:10px">'+(isSup()?[['all','all'],['sale',isPh()?'sale':'ops'],['buy','buys'],['owe','debtL']]:[['all','all'],['owe','debtL'],['pend','pend']]).map(([k,n])=>'<button data-a="tab" data-v="'+k+'" class="'+(S.tab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div><div id="ol">'+opsL()+'</div>';},
log(){const l=DB.tx.filter(x=>x.lg&&!x.del&&!x.rn).sort((a,b)=>b.cr-a.cr).slice(0,200);let d='',h='<button class="btn p w" data-a="rb" style="margin-bottom:10px">⏪ '+t('rb')+'</button>';l.forEach(e=>{const k=iso(new Date(e.cr));if(k!==d){d=k;h+='<div class="day"><span>'+dayT(d)+'</span></div>';}const z=evK(e);h+='<div class="op" style="border-inline-start-color:'+({nw:'var(--pos)',deleted:'var(--neg)',chg:'#E08A00'}[z]||'#9DB4B0')+(e.ux?';opacity:.55':'')+'"><button class="row" data-a="ev" data-i="'+e.i+'"><span class="n sm mut">'+tm(e.cr)+'</span><div class="m"><b>'+esc(evT(e))+'</b><span class="sm mut">'+(e.rb?N(evC(e).length)+' · ':'')+t(z)+(e.rb?'':' · '+t(evN(e.ch[0][2])))+(e.ux?' · ↩ '+t('undone'):'')+'</span></div><div class="e">'+(z=>e.rb?'':z.t==='op'?M2(pv(z)):MT.includes(z.t)?money(z):'')(e.ch[0][2])+'</div></button></div>';});return l.length?h:h+'<div class="empty">'+t('none')+'</div>';},
acc(){const c=calc(DB.tx);if(S.acc)return accV(c);const use={};live(DB.tx).forEach(x=>{if(x.acc)use[x.acc]=(use[x.acc]||0)+1;});const d=myDebt(c),al=accs().map(a=>[a,c.acc[a.i]||Z()]).sort((a,b)=>(use[b[0].i]||0)-(use[a[0].i]||0)||(b[0].cr||0)-(a[0].cr||0)),on=al.filter(([a,b])=>has(b)),z=al.filter(([a,b])=>!has(b));
 const rw=([a,b])=>'<button class="row" data-a="acc" data-i="'+a.i+'"><div class="m"><b>'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span></div><div class="e">'+CS.filter(k=>R(b[k],k)).map(k=>M(Math.abs(b[k]),k,b[k]<0?'neg':'pos')+'<span class="sm mut">'+t(b[k]<0?'me':'they')+'</span>').join('')+'</div></button>';
 return '<div class="card"><h2>'+t('places')+'</h2>'+PL().map(p=>'<div class="row"><div class="m"><b>'+esc(p.n)+'</b></div><div class="e">'+MB(c.pl[p.i]||Z(),v=>v<0?'neg':v>0?'pos':'mut')+'</div></div>').join('')+'<div class="bar" style="margin-top:10px"><button class="btn s" data-a="new" data-v="move">'+I('swap')+t('move')+'</button><button class="btn s" data-a="new" data-v="adj">'+t('setCash')+'</button></div></div>'+
 (isSup()?'<div class="card"><h2>'+t('supL')+'</h2><div class="kv"><span>'+t('mine')+'</span><b>'+MB(d.m,v=>v>0?'neg':'mut')+'</b></div>'+supList(c)+'<button class="btn p w" style="margin-top:10px" data-a="new" data-v="acct">'+I('plus')+t('addS')+'</button></div>':'')+(isSup()?'':'<div class="card"><h2>'+t('acc')+'</h2>'+(on.length?'<div class="kv"><span>'+t('mine')+'</span><b>'+MB(d.m,v=>v>0?'neg':'mut')+'</b></div><div class="kv"><span>'+t('theyT')+'</span><b>'+MB(d.y,v=>v>0?'pos':'mut')+'</b></div>'+on.map(rw).join(''):'<div class="empty">'+t(al.length?'zero':'none')+'</div>')+(z.length?'<button class="btn s w" style="margin-top:10px" data-a="zer">'+t('zeroA')+' · '+z.length+'</button>'+(S.z?z.map(rw).join(''):''):'')+'<button class="btn w" style="margin-top:10px" data-a="new" data-v="acct">'+I('plus')+t('newAcc')+'</button></div>');},
rep(){const r=range(),c=calc(DB.tx,r[0],r[1]);const kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):MB(o,cl))+'</b></div>';
 return perBar()+'<div class="card">'+kv('cnt',c.cnt)+kv('work',c.work)+kv('coll',c.coll,'pos')+kv('exp',c.exp,'neg')+kv('buys',c.buy,'neg')+bkKv(c,kv)+phKv(c,kv)+'<div class="kv" style="font-size:1.12rem"><b>'+t('profit')+'</b><b>'+MB(c.prof,v=>v<0?'neg':'pos')+'</b></div></div><button class="btn w" data-a="repPdf" style="margin-bottom:12px">'+t('share')+'</button>'+(isPh()?topV(r):'')+dayList(live(DB.tx).filter(x=>MT.includes(x.t)&&x.d>=r[0]&&x.d<=r[1]),rowTx);},
docs(){if(S.doc)return S.doc==='shilan'?docV():S.doc.startsWith('slot:')?slotV():phFr()?'<iframe id="shF" src="index.html?gor='+S.doc+'" title="'+esc(UNITS[S.doc].name)+'"></iframe>':unitV(S.doc);const by=rl=>Object.keys(UNITS).filter(i=>UNITS[i].role===rl);const slot=(rl,n)=>by(rl).length?by(rl).map(unitCard).join(''):'<button class="dc" data-a="addU" data-v="'+rl+'" data-i="'+(n||'')+'"><div class="av">'+(rl==='pharm'?'<img src="o2.jpg" alt="">':I(RI[rl]))+'</div><div class="m" style="flex:1"><b>'+(n||t(rl))+'</b><div class="sm mut">'+(n?t(rl)+' · ':'')+t('name')+' +</div></div></button>';
 return '<div class="dc"><div class="av"><img src="dr.jpg" alt=""></div><div class="m"><b>Dr. Mahdi</b><div class="sm mut">'+t('ent')+' · '+t('owner')+'</div></div></div>'+docCard('shilan')+slot('women')+slot('sonar')+slot('pharm','O2 Pharmacy')+slot('lab')+slot('nurse')+by('dent').concat(by('other')).map(unitCard).join('')+'<button class="btn w" data-a="addU" data-v="other">'+I('plus')+t('addU')+'</button>';},
cal(){const td=today(),l=live(DB.tx,'appt');const up=l.filter(x=>x.d>=td&&!x.done).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1),old=l.filter(x=>x.d<td||x.done).sort(srt).slice(0,60);let d='';
 return '<button class="btn p w" data-a="new" data-v="appt" style="margin-bottom:10px">'+I('plus')+t('newAppt')+'</button>'+(up.length?up.map(x=>{const h=x.d!==d?'<div class="day"><span>'+dayT(x.d)+'</span></div>':'';d=x.d;return h+'<div class="op">'+rowAp(x)+'</div>';}).join(''):'<div class="empty">'+t('none')+'</div>')+(old.length?'<div class="day mut"><span>✓</span></div>'+old.map(x=>'<div class="op" style="opacity:.65">'+rowAp(x)+'</div>').join(''):'');},
note(){const n=live(DB.tx,'note').filter(x=>!x.lg).sort(srt),r=live(DB.tx,'rem').sort((a,b)=>(a.done||0)-(b.done||0)||(a.d<b.d?-1:1));return '<div class="cols"><div class="card"><h2>'+t('rems')+'</h2>'+r.map(rowRem).join('')+'<button class="btn w" data-a="new" data-v="rem" style="margin-top:10px">'+I('plus')+t('newRem')+'</button></div><div class="card"><h2>'+t('notes')+'</h2>'+n.map(x=>'<button class="row" data-a="ed" data-i="'+x.i+'"><div class="m" style="white-space:pre-wrap">'+esc(x.text)+'</div><span class="sm mut">'+N(dsh(x.d))+'</span></button>').join('')+'<button class="btn w" data-a="new" data-v="note" style="margin-top:10px">'+I('plus')+t('newNote')+'</button></div></div>';},
gear(){const tr=DB.tx.filter(x=>x.del&&!x.lg&&MT.concat('acct','note','item','svc').includes(x.t)&&!(x.ref&&(rec(x.ref)||{}).del)||(x.t==='acct'||x.t==='item')&&x.hid&&!x.del).sort((a,b)=>b.u-a.u).slice(0,20);
 return '<div class="card"><h2>'+t('lang')+'</h2>'+langs()+'</div>'+(ME?'<div class="card"><div class="row"><div class="m"><b>'+esc(ME.name)+'</b><span class="sm mut">'+t(ME.role)+'</span></div><button class="btn s" data-a="meN">'+t('edit')+'</button></div></div>':'')+
 '<div class="card"><h2>'+t('places')+'</h2>'+PL().map(p=>'<div class="row"><div class="m"><b>'+esc(p.n)+'</b></div>'+(p.i==='kasa'?'':'<button class="btn s" data-a="plEd" data-i="'+p.i+'">'+t('edit')+'</button>')+'</div>').join('')+'<button class="btn w" data-a="plAdd" style="margin-top:10px">'+I('plus')+t('addPlace')+'</button></div>'+
 '<div class="card"><h2>'+t('backup')+'</h2><div class="sm mut" style="margin-bottom:8px">'+(API?'● '+t('sync')+(SYNCED?' · '+N(new Date(SYNCED).toTimeString().slice(0,5)):''):t('off'))+'</div><div class="bar"><button class="btn" data-a="bk">'+t('dl')+'</button><button class="btn" data-a="bkIn">'+t('ul')+'</button></div></div>'+
 (tr.length?'<div class="card"><h2>'+t('trash')+'</h2>'+tr.map(x=>'<div class="row"><div class="m"><b>'+esc(x.t==='stok'?itN(x.it):x.pat||x.desc||x.name||x.text||(x.t==='buy'?buyN(x):accN(x.acc))||(x.t==='op'?t('sale'):'')||(x.ref&&(rec(x.ref)||{}).pat)||plN(x.p||x.p1))+'</b><span class="sm mut">'+N(dsh(x.d))+'</span></div><button class="btn s" data-a="res" data-i="'+x.i+'">'+t('restore')+'</button></div>').join('')+'</div>':'');}
};
const rowRem=x=>'<div class="row"><button class="m" style="border:0;background:none;text-align:start;padding:0" data-a="ed" data-i="'+x.i+'"><b style="'+(x.done?'text-decoration:line-through;opacity:.6':'')+'">'+esc(x.text)+'</b><span class="sm '+(!x.done&&x.d<=today()?'neg':'mut')+'">'+dayT(x.d)+'</span></button>'+(x.done?'':'<button class="btn s" data-a="did" data-i="'+x.i+'">✓ '+t('did')+'</button>')+'</div>';
const rowAp=x=>'<div class="row"><b class="n">'+esc(x.time)+'</b><button class="m" style="border:0;background:none;text-align:start;padding:0" data-a="ed" data-i="'+x.i+'"><b>'+esc(x.pat)+'</b><span class="sm mut">'+esc(x.job)+'</span></button>'+(x.done?'<span class="tag">✓</span>':'<button class="btn s" data-a="mk" data-i="'+x.i+'">'+t('mk')+'</button>')+'</div>';
function accV(c){const a=rec(S.acc),b=c.acc[S.acc]||Z();return '<div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span></div><button class="btn s" data-a="ed" data-i="'+a.i+'">'+t('edit')+'</button></div>'+CS.map(k=>'<div class="kv"><span>'+(b[k]<0?t('me'):b[k]>0?t('they'):t(k==='USD'?'usd':'iqd'))+'</span>'+M(Math.abs(b[k]),k,b[k]<0?'neg':b[k]>0?'pos':'mut')+'</div>').join('')+'<div class="bar" style="margin-top:10px">'+['buy','give'].concat(isPh()?['bret']:[],'take').map(k=>'<button class="btn s" data-a="new" data-v="'+k+'" data-i="'+a.i+'">'+t(k==='bret'?'k_bret':k)+'</button>').join('')+'</div></div>'+dayList(live(DB.tx).filter(x=>x.acc===a.i),rowTx);}
function opSheet(i){const x=rec(i);if(!x||x.del)return closeM();const f=opInfo(x,DB.tx),py=live(DB.tx).filter(y=>y.ref===i&&(y.t==='pay'||y.t==='ret')).sort(srt).reverse(),ex=live(DB.tx).filter(y=>y.ref===i&&y.t==='exp');
 const pr=(d,ps,id,rt)=>ps.map(p=>'<div class="row"><div class="m">'+N(dsh(d))+' <span class="sm mut">'+(rt?t('ret')+' · ':'')+esc(plN(p.p))+'</span></div><div class="e">'+M(rt?-p.a:p.a,p.c,rt?'neg':'pos')+(p.q?'<span class="sm mut">= '+M(p.q,oth(p.c))+'</span>':'')+'</div>'+(id?'<button class="btn s" data-a="ed" data-i="'+id+'">'+t('edit')+'</button>':'')+'</div>').join('');
 sheet(opN(x),'<div class="card"><div class="mut">'+esc(x.job)+'</div><div class="sm mut">'+dayT(x.d)+(x.ph?' · '+N(x.ph):'')+'</div>'+(x.note?'<div>'+esc(x.note)+'</div>':'')+'<div class="kv"><span>'+t('price')+'</span>'+'<b>'+M2(pv(x))+'</b></div>'+(x.cs?'<div class="kv"><span>'+t('k_share')+'</span><b>'+M2(x.cs)+'</b></div>':'')+(has(f.ret)?'<div class="kv"><span>'+t('ret')+'</span>'+'<b>'+M2(f.ret,'neg')+'</b>'+'</div>':'')+'<div class="kv"><span>'+t('paid')+'</span>'+'<b>'+M2(f.paid,'pos')+'</b>'+'</div><div class="kv"><span>'+t('left')+'</span>'+(has(f.left)?'<b>'+M2(f.left,'neg')+'</b>':'<span class="tag">'+t('full')+'</span>')+'</div></div>'+
 lnRows(x)+(x.st?'':'<button class="btn p w" data-a="fin" data-i="'+i+'" style="margin-bottom:10px">✓ '+t('isDone')+'</button>')+
 '<div class="bar" style="margin-bottom:12px">'+(has(f.left)?'<button class="btn g" data-a="new" data-v="pay" data-i="'+i+'">'+t('payIn')+'</button>':'')+'<button class="btn" data-a="rcp" data-i="'+i+'">'+t('receipt')+'</button><button class="btn" data-a="new" data-v="exp" data-i="'+i+'">'+t('exp')+'</button>'+(has(f.paid)?'<button class="btn" data-a="new" data-v="ret" data-i="'+i+'">'+t('ret')+'</button>':'')+(x.ph?'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/'+wa(x.ph)+'">WhatsApp</a>':'')+'<button class="btn" data-a="ed" data-i="'+i+'">'+t('edit')+'</button></div>'+
 (x.pays.length||py.length?'<div class="card"><h2>'+t('hist')+'</h2>'+pr(x.d,x.pays)+py.map(p=>pr(p.d,p.pays,p.i,p.t==='ret')).join('')+'</div>':'')+(ex.length?'<div class="card"><h2>'+t('exps')+'</h2>'+ex.map(rowTx).join('')+'</div>':''));}

/* ---------- makbuz: yazı + PDF ---------- */
const wa=p=>{p=lat(p).replace(/\D/g,'').replace(/^00/,'');return /^(9640?|0?)7\d{9}$/.test(p)?'964'+p.slice(-10):p;};
function rcp(i){const x=rec(i),f=opInfo(x,DB.tx),ps=[];x.pays.forEach(p=>ps.push([x.d,p]));live(DB.tx).filter(y=>y.ref===i&&(y.t==='pay'||y.t==='ret')).sort(srt).reverse().forEach(y=>y.pays.forEach(p=>ps.push([y.d,p,y.t==='ret'])));
 return{x,f,ps,rows:[[t('pat'),x.pat],[t('job'),x.job],[t('date'),dsh(x.d)],...(x.ln?[0].concat(x.ln.map(l=>[itN(l.i)+' × '+l.q+(l.u==='s'?' '+t('k_strip'):''),plain(l.q*l.p,l.cu||'IQD')])):[]),0,x.dc&&has(x.dc)?[t('k_disc'),pl2(x.dc)]:0,[t('price'),pl2(pv(x))]].concat(ps.map(([d,p,rt])=>[t(rt?'ret':'payIn')+' · '+dsh(d),plain(rt?-p.a:p.a,p.c)+(p.q?' = '+plain(p.q,oth(p.c)):''),rt?'#B3261E':'#0B7A4B']),[0,[t('paid'),pl2(f.paid),'#0B7A4B'],[t('left'),has(f.left)?pl2(f.left):plain(0,x.cur),has(f.left)?'#B3261E':'#0B7A4B']]).filter(r=>!r||r[1])};}
const iso8=s=>'\u2066'+s+'\u2069';
const rcpTxt=i=>ku(()=>{const r=rcp(i);return (r.x.pat?t('dear')+' '+r.x.pat+'\n':'')+cname()+' — '+who()+'\n\n'+r.rows.filter(Boolean).slice(r.x.pat?1:0).map(a=>a[0].replace(/([\d.]{10})/,iso8('$1'))+': '+(/^[-$\d]/.test(a[1])?iso8(a[1]):a[1])).join('\n')+'\n\n'+t('thanks');});
function rcpSheet(i){loadPdf().catch(()=>{});const r=rcp(i);sheet(t('receipt'),'<div class="card"><div class="hr" style="margin-bottom:8px">'+(ME?'':'<img src="dr.jpg" alt="">')+'<div><b>'+esc(cname())+'</b><div class="sm mut">'+esc(who())+' · '+whoR()+'</div></div></div>'+r.rows.map(a=>a?'<div class="kv"><span>'+esc(a[0])+'</span><b style="color:'+(a[2]||'inherit')+'">'+(/^[-$\d]/.test(a[1])?N(a[1]):esc(a[1]))+'</b></div>':'').join('')+'</div><div class="bar"><button class="btn p" data-a="pdf" data-i="'+i+'">'+t('share')+'</button>'+(r.x.ph?'<a class="btn g" target="_blank" rel="noopener" href="https://wa.me/'+wa(r.x.ph)+'?text='+encodeURIComponent(rcpTxt(i))+'">'+t('direct')+'</a>':'')+'</div>');}
const js=u=>new Promise((o,n)=>{const s=document.createElement('script');s.src=u;s.onload=o;s.onerror=n;document.head.appendChild(s);});
/* Arapça harfler bozulmasın diye sayfa tarayıcının kendi yazısıyla çizilir, sonra PDF'e konur */
async function pages(title,rows){const Wd=1240,H=1754,out=[];let c,g,y;const im=new Image();im.src='dr.jpg';await im.decode().catch(()=>{});
 const FN='"Noto Sans Arabic","Geeza Pro",Tahoma,sans-serif';const tx=(s,x,yy,al,f,col)=>{g.font=f+' '+FN;g.fillStyle=col||'#12302E';g.textAlign=al;g.direction=/[\u0600-\u06FF]/.test(s)?'rtl':'ltr';g.fillText(s,x,yy);};
 const wrap=(s,w,f)=>{g.font=f+' '+FN;const o=[];let l='';String(s).split(/\s+/).forEach(k=>{if(l&&g.measureText(l+' '+k).width>w){o.push(l);l=k;}else l=l?l+' '+k:k;});o.push(l);return o;};
 const np=()=>{c=document.createElement('canvas');c.width=Wd;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Wd,H);g.fillStyle='#0E4F4A';g.fillRect(0,0,Wd,210);if(!ME){g.save();g.beginPath();g.arc(Wd-130,105,72,0,7);g.clip();try{g.drawImage(im,Wd-202,33,144,144);}catch(e){}g.restore();}const X=ME?Wd-70:Wd-230;tx(ku(cname),X,95,'right','700 46px','#fff');tx(who(),X,150,'right','500 32px','#CFE6E1');tx(title,70,95,'left','700 34px','#fff');tx(dsh(today()),70,150,'left','500 28px','#CFE6E1');y=280;out.push(c);};
 np();rows.forEach(r=>{if(!r){y+=14;return;}const h=r[3];const a=wrap(r[0],h?1090:640,(h?'700':'500')+' 30px');const hh=a.length*44+22;if(y+hh>H-70)np();if(h){g.fillStyle='#D9ECE8';g.fillRect(60,y-34,Wd-120,54);}a.forEach((s,k)=>tx(s,Wd-80,y+k*44,'right',(h?'700':'500')+' 30px',h?'#0E4F4A':'#12302E'));if(r[1])tx(String(r[1]),80,y,'left','700 30px',r[2]);y+=hh;if(!h){g.fillStyle='#DCE7E4';g.fillRect(70,y-38,Wd-140,2);}y+=6;});return out;}
/* PDF motoru sitenin içinde; yarım kalan yükleme 'yüklendi' sayılmaz. Aynı anda ikinci kez gönderilmez. */
let PJ=null,PB=0,SF=null;const loadPdf=()=>window.jspdf?Promise.resolve():(PJ=PJ||js('jspdf.js').then(()=>{if(!window.jspdf)throw 0;}).catch(e=>{PJ=null;throw e;}));
async function pdf(name,title,rows,text){if(PB)return;PB=1;try{await loadPdf();const P=await pages(title,rows),d=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});P.forEach((c,k)=>{if(k)d.addPage();d.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297);});
 SF={files:[new File([d.output('blob')],name+'.pdf',{type:'application/pdf'})]};if(text)SF.text=text;await sendF();}catch(e){toast(t('noNet'),4000);}PB=0;}
async function sendF(){const f=SF.files[0];if(!(navigator.canShare&&navigator.canShare({files:SF.files}))){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();toast(t('sentOk'));return;}
 try{await navigator.share(SF);toast(t('sentOk'));}catch(e){if(e&&e.name==='AbortError'){toast(t('failS'));return;}if(!(CUR&&CUR.rdy)){const g=()=>sheet(t('ready'),'<button class="btn g w" data-a="sendF">'+t('send')+'</button>');g.rdy=1;show(g);}else toast(t('failS'));}}
function repPdf(){ku(repPdf0);}
function repPdf0(){const r=range(),c=calc(DB.tx,r[0],r[1]),p=o=>CS.map(k=>plain(o[k],k)).join('  ·  ');const rows=[[t('cnt'),c.cnt],[t('work'),p(c.work)],[t('coll'),p(c.coll),'#0B7A4B'],[t('exp'),p(c.exp),'#B3261E'],[t('buys'),p(c.buy),'#B3261E'],...(has(c.cs)?[[t('k_share'),p(c.cs),'#B3261E']]:[]),...(isSup()?KD.filter(k=>has(c.bk[k])).map(k=>['   '+t('kd_'+k),p(c.bk[k]),'#B3261E']):[]),...(isPh()?[['k_bret',c.bret,'#0B7A4B'],['k_cogs',c.cost,'#B3261E'],['k_waste',c.waste,'#B3261E']].filter(a=>has(a[1])).map(a=>[t(a[0]),p(a[1]),a[2]]):[]),[t('profit'),p(c.prof),'#0E4F4A']];let d='';
 live(DB.tx).filter(x=>MT.includes(x.t)&&x.d>=r[0]&&x.d<=r[1]).sort(srt).forEach(x=>{if(x.d!==d){d=x.d;rows.push([dayN(d)+' '+dsh(d),'','',1]);}const o=x.ref&&rec(x.ref);const l=x.t==='op'?[...new Set([opN(x),lnT(x),x.job])].filter(Boolean).join(' · '):x.t==='buy'&&'kd'in x?t('buy')+' · '+buyN(x)+' · '+t('kd_'+x.kd):x.t==='pay'?t('payIn')+' · '+(o?o.pat:''):x.t==='exp'?t('exp')+' · '+x.desc:x.t==='move'?t('move')+' · '+plN(x.p1)+' ← '+plN(x.p2):x.t==='adj'?t('setCash'):x.t==='stok'?t(WH[x.why])+' · '+itN(x.it):x.t==='bret'?t('k_bret')+' · '+accN(x.acc):t(x.t)+' · '+accN(x.acc);rows.push([l,x.t==='op'||x.t==='buy'?pl2(pv(x)):x.t==='move'?mvv(x).map(pl2).join(' → '):x.t==='adj'?plain(x.a,x.c):x.t==='bret'?pl2(pv(x)):x.t==='stok'?qPl(x.q,itUn(x.it)):x.pays.map(q=>plain(q.a,q.c)).join(' + '),sgn[x.t]===-1?'#B3261E':x.t==='pay'||x.t==='take'?'#0B7A4B':'']);});pdf('Malta-'+rTxt().replace(/[^\d.]+/g,'-'),t('rep')+' '+rTxt(),rows);}

/* ---------- doktorlar: yalnız bakılır; bu veri Mahdi'nin hesabına hiç karışmaz ---------- */
const dtx=()=>((DOCS.shilan||{}).tx||[]).filter(x=>!x.del);
function dCalc(tx,f,to){const o={inc:Z(),out:Z(),bill:Z(),debt:Z(),n:0,left:{}},by={};tx.forEach(x=>{if(x.t==='treat')by[x.i]=x;});const inR=d=>(!f||d>=f)&&(!to||d<=to);
 tx.forEach(x=>{if(x.t==='treat'){o.left[x.i]=(o.left[x.i]||0)+(+x.total||0)-(+x.paid||0);if(inR(x.d)){o.inc[x.cur||'IQD']+=+x.paid||0;o.bill[x.cur||'IQD']+=+x.total||0;o.n++;}}
  if(x.t==='pay'&&by[x.ref]){o.left[x.ref]=(o.left[x.ref]||0)-(+x.amt||0);if(inR(x.d))o.inc[by[x.ref].cur||'IQD']+=+x.amt||0;}
  if(['labpay','suppay','exp','jexp','salary'].includes(x.t)&&inR(x.d))o.out[x.cur||'IQD']+=+x.amt||0;});
 Object.keys(o.left).forEach(i=>{if(by[i])o.debt[by[i].cur||'IQD']+=R(o.left[i],by[i].cur);});return o;}
/* ana sayfadaki yuvarlaklar: dokununca kişinin sayfası açılır, anahtar sorulmaz */
const SLOT=[['women',''],['sonar',''],['pharm','O2 Pharmacy'],['lab',''],['nurse','']];
const team=()=>{const o=[['shilan','Dr. Shilan','dent','shilan.png']],by=rl=>Object.keys(UNITS).filter(i=>UNITS[i].role===rl),im=rl=>rl==='pharm'?'o2.jpg':'';SLOT.forEach(([rl,n])=>{const b=by(rl);if(b.length)b.forEach(i=>o.push([i,UNITS[i].name,rl,im(rl)]));else o.push(['slot:'+rl,n||t(rl),rl,im(rl),1]);});by('dent').concat(by('other')).forEach(i=>o.push([i,UNITS[i].name,UNITS[i].role,'']));return o;};
const teamT=i=>i==='shilan'?(DOCS.shilan?dCalc(dtx(),today(),today()).inc:Z()):UNITS[i]?calc(uTx(i),today(),today()).coll:Z();
const bub=(a,i,n,sub,img,ic,off,m)=>'<button class="bub'+(off?' off':'')+'" data-a="'+a+'" data-i="'+i+'"><span class="av">'+(img?'<img src="'+img+'" alt="">':I(ic))+'</span><b>'+esc(n)+'</b>'+(sub?'<span class="mut">'+esc(sub)+'</span>':'')+(m||'')+'</button>';
function bubs(){if(ME)return '';return '<div class="bubs">'+bub('goOps','','Dr. Mahdi',t('owner'),'dr.jpg')+team().map(([i,n,rl,im,off])=>{const c=teamT(i);return bub('doc',i,n,n===t(rl)?'':t(rl),im,RI[rl]||'docs',off,CS.filter(k=>R(c[k],k)).map(k=>M(c[k],k,'pos')).join(''));}).join('')+'</div>';}
function slotV(){const rl=S.doc.slice(5),n=(SLOT.find(x=>x[0]===rl)||[])[1]||'';return '<div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(n||t(rl))+'</b>'+(n?'<span class="sm mut">'+t(rl)+'</span>':'')+'</div></div><div class="empty">'+t('none')+'</div><button class="btn p w" data-a="addU" data-v="'+rl+'" data-i="'+esc(n)+'">'+I('plus')+t('wName')+'</button></div>';}
/* Şilan'ın ayrı programı bir kez bağlanır; bağlanınca kutu kaybolur, bir daha kimseye sorulmaz */
const linkBox=()=>ME||!API||DB.demo?'':'<div class="card"><h2>'+t('link1')+'</h2><div class="mut">'+t('link2')+'</div></div>';
function docCard(k){const on=!!DOCS[k],m=today().slice(0,7),a=on?dCalc(dtx(),today(),today()):0,b=on?dCalc(dtx(),m+'-01',m+'-31'):0;return '<button class="dc" data-a="doc" data-i="'+k+'"><div class="av"><img src="shilan.png" alt=""></div><div class="m" style="flex:1;min-width:0"><b>Dr. Shilan Fareeq</b><div class="sm mut">'+t('dent')+'</div>'+(on?'<div class="sm">'+t('today')+': '+MB(a.inc,'pos')+'</div><div class="sm">'+t('month')+': '+MB(b.inc,'pos')+'</div>':'<div class="sm wait">'+t(API?'noLink':'soon')+'</div>')+'</div></button>';}
/* Şilan'ın kendi programının aynısı, yalnız bakma hâlinde (shilan/ klasörü; veri buradan verilir, geri hareketi ortak) */
const phFr=()=>S.v==='docs'&&!!(UNITS[S.doc]&&DOCS[S.doc]);
const shFull=()=>phFr()||S.v==='docs'&&S.doc==='shilan'&&!!(DOCS.shilan&&DOCS.shilan.set);
window.shData=()=>{const d=DOCS.shilan;return{tx:cl(d.tx),set:Object.assign({partner:'',salary:0,salaryCur:'IQD',diploma:0,implant:0,rate:0,emp:''},cl(d.set),{lang:L()===2?'tr':'ku'})};};
window.shPush=f=>push(f);window.shBack=()=>{pop1();};
function docV(){const back='';if(!DOCS[S.doc])return back+docCard(S.doc)+linkBox();if(shFull())return '<iframe id="shF" src="shilan/index.html" title="Dr. Shilan Fareeq"></iframe>';const tx=dtx(),r=range(),c=dCalc(tx,r[0],r[1]),by={};tx.forEach(x=>by[x.i]=x);
 const kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):MB(o,cl))+'</b></div>';
 const row=x=>{const tr=x.t==='pay'?by[x.ref]:0,out=!['treat','pay'].includes(x.t),cu=x.cur||(tr&&tr.cur)||'IQD',l=x.t==='treat'?R(c.left[x.i]||0,cu):0;return '<div class="op '+(out||l?'d':'')+'"><div class="row"><div class="m"><b>'+esc(x.t==='pay'?(tr?tr.pat:''):x.pat||x.lab||x.sup||x.desc||'')+'</b><span class="sm mut">'+esc(x.t==='pay'?t('payIn'):out?t('exp'):x.treat||'')+'</span>'+(l?'<div><span class="tag d">'+t('left')+' '+M(l,cu)+'</span></div>':'')+'</div><div class="e">'+M(x.t==='treat'?x.total:x.amt,cu,out?'neg':x.t==='pay'?'pos':'')+(x.t==='treat'&&+x.paid?'<span class="sm">'+M(x.paid,cu,'pos')+'</span>':'')+'</div></div></div>';};
 let l=tx.filter(x=>['treat','pay','labpay','suppay','exp','jexp','salary'].includes(x.t));if(S.dtab==='owe')l=l.filter(x=>x.t==='treat'&&R(c.left[x.i]||0,x.cur));else l=l.filter(x=>(!r[0]||x.d>=r[0]&&x.d<=r[1]));
 const ap=tx.filter(x=>x.t==='appt'&&!x.done&&x.d>=today()).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1);
 return back+'<div class="card"><div class="hr"><img src="shilan.png" alt=""><div><b>Dr. Shilan Fareeq</b><div class="sm mut">'+t('ro')+'</div></div></div></div>'+perBar(1)+'<div class="card">'+kv('cnt',c.n)+kv('work',c.bill)+kv('coll',c.inc,'pos')+kv('exp',c.out,'neg')+kv('debtL',c.debt,'neg')+'</div><div class="seg" style="margin-bottom:8px">'+[['ops','ops'],['owe','debtL'],['appt','appt']].map(([k,n])=>'<button data-a="dtab" data-v="'+k+'" class="'+(S.dtab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>'+(S.dtab==='appt'?(ap.length?ap.map(x=>'<div class="op"><div class="row"><b class="n">'+esc(x.time)+'</b><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+dayT(x.d)+'</span></div></div></div>').join(''):'<div class="empty">'+t('none')+'</div>'):dayList(l.map(x=>Object.assign({cr:x.u},x)),row));}

/* çalışanlar: kendi anahtarıyla girer, kendi yazar; Mahdi yalnız bakar */
const RI={women:'docs',sonar:'docs',pharm:'pill',lab:'pill',nurse:'docs',dent:'docs',other:'docs'},ROLES=['women','dent','sonar','pharm','lab','nurse','other'];
const uTx=i=>((DOCS[i]||{}).tx||[]);
function unitCard(i){const u=UNITS[i],m=today().slice(0,7),a=calc(uTx(i),today(),today()),b=calc(uTx(i),m+'-01',m+'-31');return '<button class="dc" data-a="doc" data-i="'+i+'"><div class="av">'+(u.role==='pharm'?'<img src="o2.jpg" alt="">':I(RI[u.role]||'docs'))+'</div><div class="m" style="flex:1;min-width:0"><b>'+esc(u.name)+'</b><div class="sm mut">'+t(u.role)+'</div><div class="sm">'+t('today')+': '+MB(a.coll,'pos')+'</div><div class="sm">'+t('month')+': '+MB(b.coll,'pos')+'</div></div></button>';}
function unitV(i){const u=UNITS[i];if(!u){S.doc=null;return V.docs();}const r=range(),keep=DB;let h='';VU=u.role;DB={tx:uTx(i),set:Object.assign({},keep.set,{places:(DOCS[i]||{}).places||keep.set.places})};
 try{const c=calc(DB.tx,r[0],r[1]),d=myDebt(c),kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):MB(o,cl))+'</b></div>';let l=live(DB.tx);l=S.dtab==='owe'?l.filter(x=>x.t==='op'&&has(opInfo(x,DB.tx).left)):S.dtab==='appt'?[]:l.filter(x=>MT.includes(x.t)&&(!r[0]||x.d>=r[0]&&x.d<=r[1]));
  const ap=live(DB.tx,'appt').filter(x=>!x.done&&x.d>=today()).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1);
  h='<div class="card">'+kv('cnt',c.cnt)+kv('work',c.work)+kv('coll',c.coll,'pos')+kv('exp',c.exp,'neg')+kv('buys',c.buy,'neg')+bkKv(c,kv)+kv('profit',c.prof)+kv('cash',c.cash)+kv('debtL',c.owe,'neg')+kv('mine',d.m,'neg')+'</div><div class="seg" style="margin-bottom:8px">'+(isPh()?[['ops','ops'],['owe','debtL'],['sup','supL']]:[['ops','ops'],['owe','debtL'],['appt','appt']]).map(([k,n])=>'<button data-a="dtab" data-v="'+k+'" class="'+(S.dtab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>'+
   (S.dtab==='sup'?'<div class="card">'+supList(c,1).replace(/<button class="m"[^>]*>/g,'<div class="m">').replace(/<\/button>/g,'</div>')+'</div>':S.dtab==='appt'?(ap.map(x=>'<div class="op"><div class="row"><b class="n">'+esc(x.time)+'</b><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+dayT(x.d)+'</span></div></div></div>').join('')||'<div class="empty">'+t('none')+'</div>'):dayList(l,rowTx).replace(/<button class="row"[^>]*>/g,'<div class="row">').replace(/<\/button>/g,'</div>'));}finally{DB=keep;VU='';}
 return '<div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(u.name)+'</b><span class="sm mut">'+t(u.role)+' · '+t('ro')+'</span></div></div><div class="bar"><button class="btn s" data-a="uKey" data-i="'+i+'">'+t('uKey')+'</button><button class="btn s" data-a="uName" data-i="'+i+'">'+t('edit')+'</button></div></div>'+perBar(1)+h;}
const siteU=()=>location.origin+location.pathname;
function keySheet(i){const u=UNITS[i];sheet(u.name,'<div class="card"><div class="mut">'+t(u.role)+'</div><div class="kv"><span>'+t('uKey')+'</span><b class="n">'+esc(u.key)+'</b></div><div class="sm n" style="white-space:normal;overflow-wrap:anywhere">'+esc(siteU())+'</div></div><div class="bar"><a class="btn g" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(ku(()=>cname()+' — '+u.name+'\n'+t('site')+': '+siteU()+'\n'+t('key')+': '+u.key))+'">'+t('sendK')+'</a><button class="btn r" data-a="uRe" data-i="'+i+'">'+t('newKey')+'</button></div>');}
async function unitCall(b){if(!API)return toast(t('soon'));try{const j=await call(Object.assign({op:'unit'},b));if(!j||!j.ok)return toast(t('eName'));UNITS[j.id]=j.unit;if((S.doc||'').startsWith('slot:'))S.doc=j.id;wr('mahdi_units',UNITS);render();swap(()=>keySheet(j.id));}catch(e){toast(t('noNet'));}}

/* ---------- çizim ---------- */
const cname=()=>L()===1?'عيادات مالطا':'کلینیکێن مالتایێ';
const viewHtml=()=>(DB.demo?'<div class="demo"><span>'+t('demo')+'</span><button class="btn s" data-a="clr">'+t('clr')+'</button></div>':!API?'<div class="demo"><span>'+t('off')+'</span></div>':'')+V[S.v]();
function render(){document.documentElement.lang=['ku','ar','tr'][L()];document.documentElement.dir=L()===2?'ltr':'rtl';const due=live(DB.tx,'rem').filter(x=>!x.done&&x.d<=today()).length;
 $('#top').innerHTML='<div class="hr">'+(S.v!=='home'?'<button class="hb bk" data-a="back">'+arw()+t('back')+'</button>':ME?'':'<img src="dr.jpg" alt="Dr. Mahdi">')+'<div class="t"><b>'+(S.v==='home'?cname():esc(pageT()))+'</b><span>'+(S.v==='home'?esc(who())+(ME?' · '+whoR():'')+'<br>':'')+(shFull()?t('ro'):dayN(today())+' '+N(dsh(today())))+'</span></div>'+[['cal','appt'],['note','rems'],['gear','set']].filter(([k])=>!RO&&(k!=='cal'||!isPh())).map(([k,l])=>'<button class="hb" style="position:relative" data-a="go" data-v="'+k+'" aria-label="'+t(l)+'">'+I(k)+(k==='note'&&due?'<i class="bd" style="inset-inline-end:-3px;top:-3px;font-style:normal">'+due+'</i>':'')+'</button>').join('')+(phFr()?'<button class="hb ky" data-a="uSet" data-i="'+S.doc+'" aria-label="'+t('uKey')+'">'+I('gear')+'</button>':'')+'</div>';
 document.body.classList.toggle('ro',!!RO);document.body.classList.toggle('emb',shFull());$('#nav').innerHTML=['home','ops',isPh()?'stk':'docs','acc','rep','log'].filter(k=>(!ME||k!=='docs')&&(!RO||k!=='log')).map(k=>'<button data-a="go" data-v="'+k+'" class="'+(S.v===k?'on':'')+'">'+I(k)+t(k)+'</button>').join('');if(shFull()&&$('#shF')&&$('#shF').dataset.l===LG){try{$('#shF').contentWindow.shRefresh();}catch(e){}return;}$('#view').innerHTML=viewHtml();if($('#shF'))$('#shF').dataset.l=LG;}
const pageT=()=>S.v==='docs'&&S.doc?(S.doc==='shilan'?'Dr. Shilan Fareeq':S.doc.startsWith('slot:')?t(S.doc.slice(5)):(UNITS[S.doc]||{}).name||t('docs')):S.v==='acc'&&S.acc?accN(S.acc):t({cal:'appt',note:'rems',gear:'set'}[S.v]||S.v);
const go=(v,o)=>{const h=v==='home';if(CUR)closeM();if(!h&&!(S.v===v&&!S.acc&&!S.doc&&!o))push(snapP());Object.assign(S,{v,acc:null,doc:null,q:'',tab:'all',per:v==='rep'?'month':'today',m:''},o||{});if(h)popTo(0);render();top0();};
const setS=()=>{DB.set.su=Date.now();persist();render();};
const A={back:()=>{if(!pop1())go('home');},drop:()=>{dropD();pop1();},go:e=>go(e.v),goRep:()=>go('rep'),goAcc:()=>go('acc'),goOwe:()=>go('ops',{tab:'owe'}),
 new:e=>show(()=>openF(e.v,null,e.i)),ed:e=>show(()=>openF(rec(e.i).t,e.i)),op:e=>show(()=>opSheet(e.i)),del:(e,b)=>{if(ask(b))delRec(e.i);},rcp:e=>show(()=>rcpSheet(e.i)),
 adj:e=>show(()=>{const x=rec(e.i);if(!x||x.del)return closeM();sheet(t('setCash'),'<div class="card"><div class="kv"><span>'+esc(plN(x.p))+'</span>'+M(x.a,x.c)+'</div><div class="kv"><span>'+t('date')+'</span>'+N(dsh(x.d))+'</div></div><button class="btn r w" data-a="del" data-i="'+x.i+'">'+t('del')+'</button>');}),
 rb:()=>show(rbSheet),rbGo:(e,b)=>{const c=rbCut(),l=rbPlan(c);if(!l.length||b.dataset.g!==rbSig(l))return rbShow();if(!ask(b))return;pop1();put(l.map(x=>x.n),t('undone'),1,c);},
 ev:e=>show(()=>evSheet(e.i)),undo:(e,b)=>{if(!ask(b))return;const ev=rec(e.i),C=evC(ev);evA(ev).forEach(x=>{x.ux=1;x.u=Date.now();});pop1();put(C.map(([,o,n])=>o?cl(o):Object.assign(cl(n),{del:1})),t('undone'),1);},
 rAdd:e=>{F.rows.push({k:e.v,d:today(),c:main(twoOut()),a:'',p:'kasa',q:'',desc:''});F.rd=1;drawF();},rDel:e=>{F.rows.splice(+e.i,1);F.rd=1;drawF();},zer:()=>{S.z=!S.z;render();},sendF:()=>sendF(),
 pdf:e=>{if(PB)return;toast(t('prep'),15000);ku(()=>{const r=rcp(e.i);pdf('Malta-'+dsh(r.x.d),t('receipt'),r.rows,rcpTxt(e.i));});},
 repPdf:async()=>{if(PB)return;toast(t('prep'),15000);if(API&&Date.now()-SYNCED>30000)await Promise.race([sync(),new Promise(o=>setTimeout(o,5000))]);repPdf();},
 fin:e=>put([Object.assign({},rec(e.i),{st:1,dd:today()})]),
 did:e=>put([Object.assign({},rec(e.i),{done:1})]),mk:e=>{const x=rec(e.i);show(()=>openF('op',null,'',{pat:x.pat,ph:x.ph,job:x.job}));},
 allP:()=>{CS.forEach(c=>{F['a'+c]=F['t'+c]||'';F['q'+c]='';});F.rd=1;drawF();},
 supDel:(e,b)=>{if(!ask(b))return;const x=rec(e.i);put([Object.assign({},x,live(DB.tx).some(y=>y.acc===x.i)?{hid:1}:{del:1})],t('deleted'));},
 pickGive:()=>{const g=()=>{const l=accs().filter(a=>has(accOwe(a.i)));sheet(t('give'),l.map(a=>'<div class="op d"><button class="row" data-a="new" data-v="give" data-i="'+a.i+'"><div class="m"><b>'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span></div><div class="e">'+M2(accOwe(a.i),'neg')+'</div></button></div>').join('')||'<div class="empty">'+t('zero')+'</div>');};g.sw=1;show(g);},
 pickPay:()=>{const g=()=>{const l=live(DB.tx,'op').filter(x=>has(opInfo(x,DB.tx).left)).sort(srt);sheet(t('payIn'),l.length?(l.length>5?'<div class="f"><input id="pq" type="search" placeholder="'+t('search')+'" aria-label="'+t('search')+'"></div>':'')+'<div id="pl">'+l.map(x=>'<div class="op d"><button class="row" data-a="new" data-v="pay" data-i="'+x.i+'"><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+esc(x.job)+' · '+N(dsh(x.d))+'</span></div><div class="e">'+M2(opInfo(x,DB.tx).left,'neg')+'</div></button></div>').join('')+'</div>':'<div class="empty">'+t('zero')+'</div>');};g.sw=1;show(g);},
 per:e=>{S.per=e.v;S.m='';render();},mm:e=>{const m=(S.m||today().slice(0,7)).split('-'),d=new Date(+m[0],+m[1]-1+ +e.v,1);S.m=iso(d).slice(0,7);render();},tab:e=>{S.tab=e.v;render();},dtab:e=>{S.dtab=e.v;render();},
 acc:e=>{push(snapP());S.acc=e.i;render();top0();},doc:e=>{push(snapP());Object.assign(S,{v:'docs',doc:e.i,per:'all',dtab:'ops'});render();top0();},goOps:()=>go('ops'),
 svT:e=>{const l=F.sv=F.sv||[],k=l.indexOf(e.i);k<0?l.push(e.i):l.splice(k,1);const x=l.map(rec).filter(Boolean),v=Z(),c=Z();x.forEach(y=>CS.forEach(q=>{v[q]+=pv(y)[q]||0;c[q]+=+((y.cs||{})[q])||0;}));F.job=x.map(y=>y.name).join(' + ');CS.forEach(q=>{F['t'+q]=gN(R(v[q],q)||'');F['k'+q]=gN(R(c[q],q)||'');if(!F.rows&&!F.gt)F['a'+q]=F['t'+q];});F.rd=1;drawF();},
 svD:(e,b)=>{if(ask(b))put([Object.assign({},rec(e.i),{del:1})],t('deleted'));},
 uSet:e=>show(()=>sheet(UNITS[e.i].name,'<div class="bar"><button class="btn" data-a="uKey" data-i="'+e.i+'">'+t('uKey')+'</button><button class="btn" data-a="uName" data-i="'+e.i+'">'+t('edit')+'</button></div>')),
 lang:e=>{LG=e.v;wr('mahdi_dil',LG);const g=$('#gate'),k=g&&$('#gk').value;render();if(g){gate();$('#gk').value=k;}},res:e=>{const x=rec(e.i);put([x].concat(DB.tx.filter(y=>y.ref===x.i&&y.del&&y.u===x.u)).map(y=>Object.assign({},y,{del:0},y.hid?{hid:0}:{})));},
 plAdd:()=>nameSheet(t('addPlace'),'',n=>{DB.set.places.push({i:uid(),n});setS();}),plEd:e=>nameSheet(t('edit'),DB.set.places.find(x=>x.i===e.i).n,n=>{DB.set.places.find(x=>x.i===e.i).n=n;setS();}),
 addU:e=>{if(!API)return toast(t('soon'));show(()=>sheet(t('addU'),'<form id="uF"><div class="f"><label for="un">'+t('name')+'</label><input id="un" autocomplete="off" value="'+esc(e.i||'')+'"></div><div class="f"><label for="ur">'+t('kind')+'</label><select id="ur">'+ROLES.map(k=>'<option value="'+k+'"'+(k===e.v?' selected':'')+'>'+t(k)+'</option>').join('')+'</select></div><button class="btn p w">'+t('save')+'</button></form>'));},
 uKey:e=>show(()=>keySheet(e.i)),uName:e=>nameSheet(t('edit'),UNITS[e.i].name,n=>unitCall({id:e.i,name:n})),uRe:(e,b)=>{if(ask(b))unitCall({id:e.i,name:UNITS[e.i].name,rekey:1});},
 meN:()=>nameSheet(t('myName'),ME.name,async n=>{try{const j=await call({op:'me',name:n});if(j.ok){ME.name=n;wr('mahdi_me',ME);render();toast(t('saved'));}}catch(e){toast(t('noNet'));}}),
  clr:()=>{DB={tx:[],set:Object.assign({},DB.set)};DOCS={};docStore();wr(DLS,{});persist();go('home');},
 bk:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB)],{type:'application/json'}));a.download='Malta-'+today()+'.json';a.click();},
 bkIn:()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(!Array.isArray(j.tx))throw 0;merge(j);FULL=1;delete DB.demo;persist();render();toast(t('saved'));}catch(e){toast(t('eAmt'));}};f.click();}
};
Object.assign(A,PHA);
/* yalnız bakılırken izin verilen düğmeler */
const ROK=['back','go','goRep','goAcc','goOwe','goOps','per','mm','tab','stb','goStb','acc','op','it','rcp','pdf','repPdf','sendF','zer'];
document.addEventListener('click',e=>{const s=e.target.closest('[data-seg]');if(s&&F){F[s.dataset.seg]=s.dataset.v;if(F.ty==='buy'&&s.dataset.seg==='acc'){const a=rec(F.acc);if(a&&KD.includes(a.kind))F.kd=a.kind;F.rd=1;drawF();return;}if(['md','cu','why'].includes(s.dataset.seg)&&F.ty!=='item'){F.rd=1;drawF();return;}s.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===s));liveF();return;}
 const b=e.target.closest('[data-a]');if(!b){if(e.target.classList.contains('sheet')&&!F)pop1();return;}if(RO&&!ROK.includes(b.dataset.a)){if(['ed','adj'].includes(b.dataset.a))show(()=>roSheet(b.dataset.i));return;}const f=A[b.dataset.a];if(f)f(b.dataset,b);});
['gesturestart','gesturechange','dblclick'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});

/* ---------- sunucu ---------- */
let SYNCED=0,syT,syB=0,FULL=DB&&DB.sv?0:1,OKU=0;
/* DB.sv: sunucudan en son ne zaman okundu, DB.ok: en son ne zaman gönderildi. Yalnız değişenler gidip gelir. */
function merge(r){let ch=0;(r.tx||[]).forEach(x=>{const k=ixN(x.i);if(k<0){DB.tx.push(x);ch=1;}else if((x.u||0)>(DB.tx[k].u||0)){DB.tx[k]=x;ch=1;}});if(r.set&&(r.set.su||0)>(DB.set.su||0)){DB.set=Object.assign({},DB.set,r.set);ch=1;}return ch;}
function docMerge(j){let ch=0;Object.keys(DOCS).forEach(i=>{if(!j[i]){delete DOCS[i];ch=1;}});Object.keys(j).forEach(i=>{const n=j[i],o=DOCS[i];if(n.part&&o){if(JSON.stringify(n.places)!==JSON.stringify(o.places))ch=1;if(n.tx.length){const at={};o.tx.forEach((x,k)=>at[x.i]=k);n.tx.forEach(x=>{const k=at[x.i];if(k===undefined){if(!x.del)o.tx.push(x);}else o.tx[k]=x;});o.tx=o.tx.filter(x=>!x.del);ch=1;}o.places=n.places;o.sv=n.sv;}else{if(!o||n.sv||JSON.stringify(n)!==JSON.stringify(o))ch=1;DOCS[i]=n;}});return ch;}
const call=b=>fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({key:KEY},b))}).then(r=>r.json());
function queue(){if(!API||!KEY||DB.demo||RO)return;clearTimeout(syT);syT=setTimeout(sync,900);}
const SUP0=[['sup_bexal','Bexal','med'],['sup_jin','Jin','med'],['sup_medisen','Medisen','sup']];
const SEED={pharm:()=>SUP0.map(([i,n,k])=>({i,t:'acct',name:n,kind:k,ph:''})),women:()=>[{i:'klinik',t:'acct',name:'کلینیک',kind:'comp',ph:''},{i:'svc_film',t:'svc',name:'فلم',pr:{USD:0,IQD:15000},cs:{USD:0,IQD:10000}}]};
function seed(){const f=ME&&!RO&&SEED[ME.role];if(!f)return 0;const l=f().filter(x=>!rec(x.i));l.forEach(x=>DB.tx.push(Object.assign(x,{d:today(),u:1,cr:1})));if(l.length)FULL=1;return l.length;}
async function sync(){if(syB||!API||!KEY||BOOT||RO)return;syB=1;const t0=Date.now(),was=FULL,D=DB;FULL=0;let ok=0;const ds={};Object.keys(DOCS).forEach(i=>{if(DOCS[i].sv)ds[i]=DOCS[i].sv;});
 try{const j=await call({op:'sync',tx:was?DB.tx:DB.tx.filter(x=>x.u>=(DB.ok||0)-2000),set:DB.set,since:DB.sv||0,ds});if(j&&j.bad){KEY='';try{localStorage.removeItem(KLS);}catch(e){}gate();}else if(j&&j.tx&&D===DB){ok=1;DB.ok=t0;let ch=merge(j);if(j.sv)DB.sv=j.sv;if(j.docs){const a=JSON.stringify(UNITS);UNITS=j.units||{};if(docMerge(j.docs)||a!==JSON.stringify(UNITS)){docStore();wr('mahdi_units',UNITS);ch=1;}}if(j.me&&JSON.stringify(j.me)!==JSON.stringify(ME)){ME=j.me;wr('mahdi_me',ME);ch=1;}if(seed()){ch=1;queue();}SYNCED=Date.now();store();if(ch&&!CUR&&!/^(INPUT|SELECT)$/.test(document.activeElement.tagName))render();}}catch(e){}if(!ok&&was)FULL=1;syB=0;}
function gate(m){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g);}g.innerHTML='<div><img src="dr.jpg" alt=""><h2>'+cname()+'</h2><form id="gateF"><div class="f"><label for="gk">'+t('key')+'</label><input id="gk" type="password" dir="ltr" autocomplete="off" autocapitalize="none" style="text-align:center"></div><div class="err" id="gm">'+esc(m||'')+'</div><button class="btn p w">'+t('enter')+'</button></form><div style="margin-top:16px">'+langs()+'</div></div>';}
async function gateTry(){const k=$('#gk').value.replace(/[\s\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'');if(!k)return;KEY=k;try{const j=await call({op:'sync',tx:[],set:{}});if(!j||!j.tx){KEY='';$('#gm').textContent=t('badKey');return;}try{localStorage.setItem(KLS,k);}catch(e){}const id=j.me?j.me.id:'own';if(id!==(rd('mahdi_id','')||id)||DB.demo){DB={tx:[],set:Object.assign(JSON.parse(JSON.stringify(DEFSET)),{lang:DB.set.lang})};wr(DLS,{});}wr('mahdi_id',id);ME=j.me||null;wr('mahdi_me',ME);UNITS=j.units||{};wr('mahdi_units',UNITS);merge(j);DB.ok=0;DB.sv=j.sv||0;DOCS=j.docs||{};docStore();seed();S.v='home';persist();$('#gate').remove();render();}catch(e){KEY='';$('#gm').textContent=t('noNet');}}

/* ---------- örnek (uydurma) ---------- */
function demo(){const d=today(),y=shift(d,-1),w=shift(d,-4),P=(c,a,p,q)=>q?{p:p||'kasa',c,a,q}:{p:p||'kasa',c,a};let n=0;const X=(o)=>Object.assign({i:'demo'+(++n),u:1,cr:n},o);
 const tx=[X({t:'op',pat:'نەخۆش ١',ph:'',job:'نشتەرگەری',cur:'USD',total:800,st:1,d:w,dd:w,note:'',pays:[P('USD',500)]}),X({t:'op',pat:'نەخۆش ٢',ph:'',job:'پشکنین',cur:'IQD',total:50000,st:1,d,dd:d,note:'',pays:[P('IQD',50000)]}),X({t:'op',pat:'نەخۆش ٣',ph:'',job:'نشتەرگەری',cur:'USD',total:1200,st:0,d,dd:'',note:'',pays:[P('USD',400,'fib')]}),X({t:'pay',ref:'demo1',d,note:'',pays:[P('IQD',150000,'kasa',100)]}),X({t:'exp',desc:'کەرەستێن نشتەرگەریێ',ref:'',d:y,pays:[P('IQD',75000)]}),X({t:'acct',name:'کۆمپانیا ١',kind:'comp',ph:'',d:w}),X({t:'buy',acc:'demo6',cur:'USD',amt:300,desc:'کەرەستە',d:w}),X({t:'give',acc:'demo6',desc:'',d:y,pays:[P('USD',100)]}),X({t:'appt',pat:'نەخۆش ٤',ph:'',job:'پشکنین',d,time:'17:30'}),X({t:'rem',text:'کرێیا کلینیکێ',d})];
 DB={demo:1,tx,set:JSON.parse(JSON.stringify(DEFSET))};let k=0;const D=o=>Object.assign({i:'s'+(++k),u:k},o);
 DOCS={shilan:{tx:[D({t:'treat',pat:'نەخۆش A',treat:'پڕکرن',total:75000,paid:75000,cur:'IQD',d}),D({t:'treat',pat:'نەخۆش B',treat:'ئیمپلانت',total:600,paid:300,cur:'USD',d:w}),D({t:'pay',ref:'s2',amt:100,d}),D({t:'treat',pat:'نەخۆش C',treat:'پاقژکرن',total:40000,paid:0,cur:'IQD',d:y}),D({t:'exp',desc:'کەرەستە',amt:25000,cur:'IQD',d:y}),D({t:'appt',pat:'نەخۆش D',d,time:'18:00'})]}};}
if(!DB&&!API)demo();if(!DB)DB={tx:[],set:JSON.parse(JSON.stringify(DEFSET))};DB.set=Object.assign(JSON.parse(JSON.stringify(DEFSET)),DB.set);
function start(){render();
 if(RO){window.shRefresh=()=>{LG=rd('mahdi_dil','')||LG;roLoad();if(CUR&&!F)CUR();render();};return;}
 if(API){if(DB.demo){DB={tx:[],set:DB.set};DOCS={};wr(LS,DB);render();}if(!KEY)gate();else sync();setInterval(()=>{if(!document.hidden)sync();},45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});}}
/* büyük kayıt: önce IndexedDB'den okunur; orada yoksa sunucudan baştan alınır */
async function boot(){if(DB.part||DOCS.big){BOOT=1;$('#view').innerHTML='<div class="empty">…</div>';if(DB.part){const p=DB,z=await idb(0,'db');if(z&&z.id===rd('mahdi_id','')&&z.db){DB=z.db;merge(p);DB.ok=Math.min(DB.ok||0,p.ok||0);}else{delete p.part;p.sv=0;}FULL=0;}if(DOCS.big)DOCS=await idb(0,'docs')||{};BOOT=0;}start();}
boot();
if('serviceWorker'in navigator&&location.protocol==='https:'&&!RO)navigator.serviceWorker.register('sw.js');

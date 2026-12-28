'use strict';
/* کلینیکێن مالتایێ — Dr. Mahdi. Kodda anahtar ve gerçek veri YOK. Sunucu adresi API; boşsa veri yalnız bu cihazda durur. */
const API='https://script.google.com/macros/s/AKfycby8xH0AQWXKBOuRop4PjufVMuAGIk5DlfPf18i7bdCg4nfjJP3x864E86KrgfBqPFM_NQ/exec';
const LS='mahdi_db_v1',KLS='mahdi_key',DLS='mahdi_draft',DOCLS='mahdi_docs';
const $=s=>document.querySelector(s);
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let KEY='';try{KEY=localStorage.getItem(KLS)||'';}catch(e){}
let DB=rd(LS,null),DOCS=rd(DOCLS,{}),ME=rd('mahdi_me',null),UNITS=rd('mahdi_units',{});
const who=()=>ME?ME.name:'Dr. Mahdi',whoR=()=>t(ME?ME.role:'ent');
const DEFSET={lang:'ku',name:'',places:[{i:'kasa',n:''},{i:'fib',n:'FIB'},{i:'qi',n:'Qi Card'}],su:0};
const S={v:'home',per:'today',from:'',to:'',m:'',q:'',tab:'all',acc:null,doc:null,dtab:'ops'};
/* dil cihaza ait (LG); ku(): dışarı giden makbuz/PDF/mesaj Türkçe ekranda da Behdînî çıkar */
let LG=rd('mahdi_dil','')||(DB&&DB.set&&DB.set.lang)||'ku',OUT=0;
const HT=typeof TR!=='undefined',L=()=>LG==='ar'?1:LG==='tr'&&HT&&!OUT?2:0;
const ku=f=>{const k=OUT;OUT=1;try{return f();}finally{OUT=k;}};
const t=k=>L()===2?TR[k]||k:(W[k]||[k,k])[L()];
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
const IC={home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',ops:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',docs:'<path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',acc:'<path d="M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1zM4 7l11-4v4M16 13h4"/>',rep:'<path d="M5 20V10M12 20V4M19 20v-7"/>',cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',note:'<path d="M12 4a5 5 0 0 0-5 5v4l-2 3h14l-2-3V9a5 5 0 0 0-5-5M10 19a2 2 0 0 0 4 0"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',plus:'<path d="M12 5v14M5 12h14"/>',inn:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',out:'<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',pill:'<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="5"/>'};
const I=k=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';

/* ---------- hesap: tek yerden ---------- */
const live=(tx,ty)=>tx.filter(x=>!x.del&&(!ty||x.t===ty));
const PL=()=>DB.set.places.map(p=>({i:p.i,n:p.i==='kasa'?t('kasa'):p.n}));
const plN=i=>(PL().find(p=>p.i===i)||{n:i}).n;
const cr=(op,p)=>p.c===op.cur?p.a:(+p.q||0);
function opInfo(op,tx){let paid=(op.pays||[]).reduce((s,p)=>s+cr(op,p),0);tx.forEach(x=>{if(!x.del&&x.t==='pay'&&x.ref===op.i)x.pays.forEach(p=>paid+=cr(op,p));});paid=R(paid,op.cur);return{paid,left:R(op.total-paid,op.cur)};}
const pDate=(x,op)=>x.t==='op'?(x.dd||x.d):(op&&(op.dd||op.d)>x.d?(op.dd||op.d):x.d);
/* kâr = biten işlerin değeri − masraf − borçla alınan mal. Bekleyen işe bağlı masraf da bekler. */
function calc(tx,f,to){const o={pl:{},cash:Z(),prof:Z(),pend:Z(),pcash:Z(),work:Z(),coll:Z(),exp:Z(),buy:Z(),owe:Z(),acc:{},cnt:0,debt:{}},by={};
 const L0=live(tx);L0.forEach(x=>{if(x.t==='op')by[x.i]=x;});
 const inR=d=>(!f||d>=f)&&(!to||d<=to);
 const mv=(p,c,a)=>{(o.pl[p]=o.pl[p]||Z())[c]+=a;o.cash[c]+=a;};
 L0.forEach(x=>{const sg={op:1,pay:1,take:1,exp:-1,give:-1}[x.t];
  if(sg&&!(x.t==='pay'&&!by[x.ref]))(x.pays||[]).forEach(p=>{mv(p.p,p.c,sg*p.a);
   const op=x.t==='op'?x:x.ref?by[x.ref]:null;if(op&&!op.st)o.pcash[p.c]+=sg*p.a;
   if((x.t==='op'||x.t==='pay')&&inR(x.d))o.coll[p.c]+=p.a;
   if(x.t==='exp'){if(op&&!op.st)o.pend[p.c]-=p.a;else if(inR(pDate(x,op))){o.exp[p.c]+=p.a;o.prof[p.c]-=p.a;}}});
  if(x.t==='op'){if(!x.st)o.pend[x.cur]+=x.total;else if(inR(pDate(x))){o.work[x.cur]+=x.total;o.prof[x.cur]+=x.total;o.cnt++;}
   const l=opInfo(x,tx).left;if(l){o.debt[x.i]=l;o.owe[x.cur]+=l;}}
  if(x.t==='move'){mv(x.p1,x.c1,-x.a1);mv(x.p2,x.c2,x.a2);}
  if(x.t==='adj')mv(x.p,x.c,x.a);
  if(x.t==='buy'||x.t==='give'||x.t==='take'){const a=o.acc[x.acc]=o.acc[x.acc]||Z();
   if(x.t==='buy'){a[x.cur]-=x.amt;if(inR(x.d)){o.buy[x.cur]+=x.amt;o.prof[x.cur]-=x.amt;}}else x.pays.forEach(p=>a[p.c]+=(x.t==='give'?1:-1)*p.a);}
 });return o;}
const myDebt=c=>{const m=Z(),y=Z();Object.values(c.acc).forEach(a=>CS.forEach(k=>{if(a[k]<0)m[k]-=a[k];else y[k]+=a[k];}));return{m,y};};
const accs=()=>live(DB.tx,'acct');
const accN=i=>(DB.tx.find(x=>x.i===i)||{}).name||'';
function snap(tx){const c=calc(tx),r={};const add=(k,l,v,cu,ty)=>r[k]={l,v:R(v,cu),c:cu,ty};
 CS.forEach(k=>{PL().forEach(p=>add('p'+p.i+k,p.n,(c.pl[p.i]||Z())[k],k,'m'));add('pr'+k,t('profit'),c.prof[k],k,'m');add('pe'+k,'⏳ '+t('profit'),c.pend[k],k,'w');Object.keys(c.acc).forEach(a=>add('a'+a+k,accN(a),c.acc[a][k],k,'m'));});
 live(tx,'op').forEach(x=>add('o'+x.i,t('patDebt')+(x.pat?' · '+x.pat:''),c.debt[x.i]||0,x.cur,'d'));return r;}
/* Şimdi → Sonra: düzeltmede "önce", kaydın hiç olmadığı hâldir; yani işin kendi etkisi görünür */
function ioTable(recs){const ids=recs.map(r=>r.i),rel=x=>x.t==='pay'&&ids.includes(x.ref);
 const base=DB.tx.filter(x=>!ids.includes(x.i)&&!rel(x)),A=snap(base),B=snap(base.concat(recs,DB.tx.filter(rel)));
 const ks=Object.keys(B).filter(k=>(A[k]?A[k].v:0)!==B[k].v||(!A[k]&&B[k].v));
 if(!ks.length)return'';const cl=(v,ty)=>ty==='w'?'wait':ty==='d'?(v>0?'neg':''):v<0?'neg':v>0?'pos':'';
 return '<div class="io"><div class="lb">'+t('effect')+'</div><table><tr><th></th><th>'+t('before')+'</th><th>'+t('after')+'</th></tr>'+ks.map(k=>{const a=A[k]?A[k].v:0,b=B[k];return '<tr><td>'+esc(b.l)+'</td><td>'+M(a,b.c,'mut')+'</td><td>'+M(b.v,b.c,cl(b.v,b.ty))+'</td></tr>';}).join('')+'</table></div>';}

/* ---------- kayıt, geri al ---------- */
let UNDO=null,busy=0;
function persist(){wr(LS,DB);queue();}
function put(recs,msg){const old=recs.map(r=>{const o=DB.tx.find(x=>x.i===r.i);return o?JSON.stringify(o):null;});const now=Date.now();
 recs.forEach(r=>{r.u=now;if(!r.cr)r.cr=now;const k=DB.tx.findIndex(x=>x.i===r.i);if(k<0)DB.tx.push(r);else DB.tx[k]=r;});
 UNDO=recs.map((r,k)=>[r.i,old[k]]);persist();render();toast(msg||t('saved'),true);}
function undo(){if(!UNDO)return;const now=Date.now();UNDO.forEach(([i,o])=>{const k=DB.tx.findIndex(x=>x.i===i);if(k<0)return;DB.tx[k]=o?JSON.parse(o):Object.assign({},DB.tx[k],{del:1});DB.tx[k].u=now;});UNDO=null;persist();render();toast(t('undone'));}
let TT;function toast(m,u){$('#toast').innerHTML='<div class="in"><span>'+esc(m)+'</span>'+(u?'<button data-a="undo">'+t('undo')+'</button>':'')+'</div>';clearTimeout(TT);TT=setTimeout(()=>$('#toast').innerHTML='',u?7000:2600);}
function delRec(i){const x=DB.tx.find(y=>y.i===i);if(!x||!confirm(t('del')+' — '+t('sure')))return;const r=[Object.assign({},x,{del:1})];if(x.t==='op')live(DB.tx).filter(y=>y.ref===i&&(y.t==='pay'||y.t==='exp')).forEach(y=>r.push(Object.assign({},y,{del:1})));shut();put(r,t('deleted'));}

/* ---------- formlar ---------- */
let F=null;
const shut=()=>{F=null;$('#modal').innerHTML='';document.body.style.overflow='';};
function sheet(title,html){$('#toast').innerHTML='';$('#modal').innerHTML='<div class="sheet"><div role="dialog" aria-label="'+esc(title)+'"><div class="sh"><h1>'+esc(title)+'</h1><button class="btn s" data-a="shut" aria-label="'+t('close')+'">'+I('x')+'</button></div>'+html+'</div></div>';document.body.style.overflow='hidden';}
const inp=(k,l,o)=>{o=o||{};return '<div class="f"><label for="f_'+k+'">'+t(l)+'</label><input id="f_'+k+'" data-f="'+k+'" type="'+(o.ty||'text')+'" '+(o.num?'class="num" inputmode="decimal" data-num="1" ':'')+(o.tel?'inputmode="tel" dir="ltr" ':'')+(o.list?'list="dl_'+k+'" ':'')+'autocomplete="off" value="'+esc(F[k]==null?'':F[k])+'">'+(o.list?'<datalist id="dl_'+k+'">'+[...new Set(o.list)].filter(Boolean).slice(0,200).map(v=>'<option value="'+esc(v)+'">').join('')+'</datalist>':'')+'</div>';};
const seg=(k,o,l)=>'<div class="f">'+(l?'<span class="lb">'+t(l)+'</span>':'')+'<div class="seg">'+o.map(([v,n])=>'<button type="button" data-seg="'+k+'" data-v="'+v+'" class="'+(String(F[k])===String(v)?'on':'')+'">'+esc(n)+'</button>').join('')+'</div></div>';
const curO=()=>[['USD','$ '+t('usd')],['IQD',t('iqd')]];
const plSel=(k)=>'<select data-f="'+k+'" aria-label="'+t('place')+'">'+PL().map(p=>'<option value="'+p.i+'"'+(F[k]===p.i?' selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select>';
/* iki para birlikte; işin parasından farklı olana elle karşılık yazılır, kendiliğinden çeviri yok */
const mix=(l,eq)=>'<div class="f"><span class="lb">'+t(l)+'</span>'+CS.map(c=>'<div class="mr"><b>'+t(c==='USD'?'usd':'iqd')+'</b><input class="num" inputmode="decimal" data-num="1" data-f="a'+c+'" aria-label="'+t(c==='USD'?'usd':'iqd')+'" value="'+esc(F['a'+c]||'')+'">'+plSel('p'+c)+'</div>'+(eq?'<div class="mr q" data-eq="'+c+'"><span>'+t(c==='USD'?'eqI':'eqU')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="q'+c+'" aria-label="'+t(c==='USD'?'eqI':'eqU')+'" value="'+esc(F['q'+c]||'')+'"></div>':'')).join('')+'</div>';
const mixOut=cur=>CS.filter(c=>nOf(F['a'+c])>0).map(c=>{const o={p:F['p'+c],c,a:R(nOf(F['a'+c]),c)};if(cur&&c!==cur)o.q=R(nOf(F['q'+c]),cur);return o;});
const g3=v=>v?String(v).replace(/\B(?=(\d{3})+(?!\d))/g,','):'';const gN=v=>{const a=String(v||'').split('.');return a[0]?g3(a[0])+(a[1]?'.'+a[1]:''):'';};
const mixIn=ps=>{const o={pUSD:'kasa',pIQD:'kasa',aUSD:'',aIQD:'',qUSD:'',qIQD:''};(ps||[]).forEach(p=>{o['a'+p.c]=gN(p.a);o['p'+p.c]=p.p;if(p.q)o['q'+p.c]=gN(p.q);});return o;};
const FORMS={
op:{ti:x=>x?'edit':'newOp',init:x=>x?Object.assign({pat:x.pat,ph:x.ph,job:x.job,cur:x.cur,total:gN(x.total),st:x.st?1:0,d:x.d,note:x.note},mixIn(x.pays)):Object.assign({cur:'IQD',st:1,d:today()},mixIn()),
 body:()=>inp('pat','pat',{list:pats()})+inp('ph','ph',{tel:1})+inp('job','job',{list:live(DB.tx,'op').map(x=>x.job)})+seg('cur',curO(),'price')+'<div class="f"><input class="num" inputmode="decimal" data-num="1" data-f="total" aria-label="'+t('price')+'" value="'+esc(F.total||'')+'"></div>'+mix('got',1)+seg('st',[[1,'✓ '+t('done')],[0,'⏳ '+t('pend')]],'status')+inp('d','date',{ty:'date'})+inp('note','note'),
 out:x=>{const r=Object.assign({},x||{i:uid(),t:'op'},{pat:F.pat||'',ph:F.ph||'',job:F.job||'',cur:F.cur,total:R(nOf(F.total),F.cur),st:+F.st,d:F.d||today(),note:F.note||'',pays:mixOut(F.cur)});r.dd=r.st?(x&&x.st&&x.d===r.d?x.dd:(x&&!x.st?today():r.d)):'';if(r.st&&r.dd<r.d)r.dd=r.d;return[r];},
 err:([r])=>!r.pat.trim()?t('eName'):!(r.total>0)?t('eAmt'):r.pays.some(p=>p.c!==r.cur&&!(p.q>0))?t('eEq'):(l=>l<0?t('eOver')+plain(r.total,r.cur):'')(opInfo(r,DB.tx).left)},
pay:{ti:x=>x?'edit':'payIn',init:(x,a)=>Object.assign({ref:x?x.ref:a,d:x?x.d:today(),note:x?x.note:''},mixIn(x&&x.pays)),
 body:()=>{const o=DB.tx.find(y=>y.i===F.ref);return '<div class="io"><b>'+esc(o.pat)+'</b><div class="sm mut">'+esc(o.job)+'</div>'+t('left')+': '+M(opInfo(o,DB.tx.filter(y=>y.i!==F.id)).left,o.cur,'neg')+'</div>'+mix('got',1)+inp('d','date',{ty:'date'})+inp('note','note');},
 out:x=>[Object.assign({},x||{i:uid(),t:'pay'},{ref:F.ref,d:F.d||today(),note:F.note||'',pays:mixOut(DB.tx.find(y=>y.i===F.ref).cur)})],
 err:([r])=>{const o=DB.tx.find(y=>y.i===r.ref),l=opInfo(o,DB.tx.filter(y=>y.i!==r.i)).left;return !r.pays.length?t('eAmt'):r.pays.some(p=>p.c!==o.cur&&!(p.q>0))?t('eEq'):r.pays.reduce((s,p)=>s+cr(o,p),0)>l+.004?t('eOver')+plain(l,o.cur):'';}},
exp:{ti:x=>x?'edit':'newExp',init:(x,a)=>Object.assign({desc:x?x.desc:'',ref:x?x.ref:(a||''),d:x?x.d:today()},mixIn(x&&x.pays)),
 body:()=>{const o=F.ref&&DB.tx.find(y=>y.i===F.ref);return (o?'<div class="io"><b>'+esc(o.pat)+'</b> <span class="sm mut">'+esc(o.job)+'</span></div>':'')+inp('desc','what',{list:live(DB.tx,'exp').map(x=>x.desc)})+mix('paidP')+inp('d','date',{ty:'date'});},
 out:x=>[Object.assign({},x||{i:uid(),t:'exp'},{desc:F.desc||'',ref:F.ref||'',d:F.d||today(),pays:mixOut()})],err:([r])=>!r.pays.length?t('eAmt'):''},
acct:{ti:x=>x?'edit':'newAcc',init:x=>({name:x?x.name:'',kind:x?x.kind:'comp',ph:x?x.ph:''}),body:()=>seg('kind',[['comp',t('comp')],['person',t('person')]],'kind')+inp('name','name')+inp('ph','ph',{tel:1}),
 out:x=>[Object.assign({},x||{i:uid(),t:'acct',d:today()},{name:(F.name||'').trim(),kind:F.kind,ph:F.ph||''})],err:([r])=>!r.name?t('eName'):''},
buy:{ti:x=>x?'edit':'buy',init:(x,a)=>({acc:x?x.acc:a,cur:x?x.cur:'IQD',amt:x?gN(x.amt):'',desc:x?x.desc:'',d:x?x.d:today()}),body:()=>'<div class="io"><b>'+esc(accN(F.acc))+'</b></div>'+inp('desc','what')+seg('cur',curO(),'amt')+'<div class="f"><input class="num" inputmode="decimal" data-num="1" data-f="amt" aria-label="'+t('amt')+'" value="'+esc(F.amt||'')+'"></div>'+inp('d','date',{ty:'date'}),
 out:x=>[Object.assign({},x||{i:uid(),t:'buy'},{acc:F.acc,cur:F.cur,amt:R(nOf(F.amt),F.cur),desc:F.desc||'',d:F.d||today()})],err:([r])=>!(r.amt>0)?t('eAmt'):''},
move:{ti:x=>x?'edit':'move',init:x=>x?{p1:x.p1,c1:x.c1,a1:gN(x.a1),p2:x.p2,c2:x.c2,a2:gN(x.a2),d:x.d,note:x.note}:{p1:'kasa',c1:'USD',a1:'',p2:'fib',c2:'USD',a2:'',d:today()},
 body:()=>['1','2'].map(k=>'<div class="lb">'+t(k==='1'?'from':'to')+'</div><div class="f">'+plSel('p'+k)+'</div>'+seg('c'+k,curO())+'<div class="f"><input class="num" inputmode="decimal" data-num="1" data-f="a'+k+'" aria-label="'+t(k==='1'?'outA':'inA')+'" placeholder="'+t(k==='1'?'outA':'inA')+'" value="'+esc(F['a'+k]||'')+'"></div>').join('')+inp('d','date',{ty:'date'}),
 out:x=>[Object.assign({},x||{i:uid(),t:'move'},{p1:F.p1,c1:F.c1,a1:R(nOf(F.a1),F.c1),p2:F.p2,c2:F.c2,a2:R(nOf(F.a2)||(F.c1===F.c2?nOf(F.a1):0),F.c2),d:F.d||today()})],
 err:([r])=>!(r.a1>0&&r.a2>0)?t('eAmt'):r.p1===r.p2&&r.c1===r.c2?t('eSame'):''},
adj:{ti:()=>'setCash',init:()=>({p:'kasa',c:'IQD',a:'',d:today()}),body:()=>'<div class="f">'+plSel('p')+'</div>'+seg('c',curO(),'real')+'<div class="f"><input class="num" inputmode="decimal" data-num="1" data-f="a" aria-label="'+t('real')+'" value="'+esc(F.a||'')+'"></div>',
 out:()=>[{i:uid(),t:'adj',p:F.p,c:F.c,a:R(nOf(F.a)-(calc(DB.tx).pl[F.p]||Z())[F.c],F.c),d:today()}],err:([r])=>String(F.a||'')===''?t('eAmt'):''},
appt:{ti:x=>x?'edit':'newAppt',init:x=>x?{pat:x.pat,ph:x.ph,job:x.job,d:x.d,time:x.time}:{d:today(),time:'17:00'},body:()=>inp('pat','pat',{list:pats()})+inp('ph','ph',{tel:1})+inp('job','job')+inp('d','date',{ty:'date'})+inp('time','time',{ty:'time'}),
 out:x=>[Object.assign({},x||{i:uid(),t:'appt'},{pat:F.pat||'',ph:F.ph||'',job:F.job||'',d:F.d||today(),time:F.time||''})],err:([r])=>!r.pat.trim()?t('eName'):''},
note:{ti:x=>x?'edit':'newNote',init:x=>({text:x?x.text:''}),body:()=>'<div class="f"><textarea data-f="text" rows="5" aria-label="'+t('text')+'">'+esc(F.text)+'</textarea></div>',out:x=>[Object.assign({},x||{i:uid(),t:'note',d:today()},{text:F.text||''})],err:([r])=>!r.text.trim()?t('text'):''},
rem:{ti:x=>x?'edit':'newRem',init:x=>({text:x?x.text:'',d:x?x.d:today()}),body:()=>inp('text','text')+inp('d','date',{ty:'date'}),out:x=>[Object.assign({},x||{i:uid(),t:'rem'},{text:F.text||'',d:F.d||today()})],err:([r])=>!r.text.trim()?t('text'):''}
};
['give','take'].forEach(k=>FORMS[k]={ti:x=>x?'edit':k,init:(x,a)=>Object.assign({acc:x?x.acc:a,desc:x?x.desc:'',d:x?x.d:today()},mixIn(x&&x.pays)),body:()=>'<div class="io"><b>'+esc(accN(F.acc))+'</b></div>'+mix(k==='give'?'paidP':'got')+inp('desc','what')+inp('d','date',{ty:'date'}),out:x=>[Object.assign({},x||{i:uid(),t:k},{acc:F.acc,desc:F.desc||'',d:F.d||today(),pays:mixOut()})],err:([r])=>!r.pays.length?t('eAmt'):''});
const pats=()=>[...new Set(live(DB.tx).filter(x=>x.pat).map(x=>x.pat))];
const dk=()=>F.ty+'|'+(F.arg||'');
function openF(ty,id,arg,pre){const x=id?DB.tx.find(y=>y.i===id):null,f=FORMS[ty];F=Object.assign(f.init(x,arg),{ty,id,arg:arg||''});const dr=rd(DLS,{});if(!x&&!pre&&dr[dk()])Object.assign(F,dr[dk()]);if(pre)Object.assign(F,pre);drawF();}
function drawF(){const x=F.id?DB.tx.find(y=>y.i===F.id):null,f=FORMS[F.ty];sheet(t(f.ti(x)),'<form autocomplete="off">'+f.body()+'<div id="io"></div><div class="err" role="alert"></div><div class="bar"><button type="submit" class="btn p">'+t('save')+'</button>'+(x?'<button type="button" class="btn r" data-a="del" data-i="'+x.i+'">'+t('del')+'</button>':'<button type="button" class="btn" data-a="drop">'+t('cancel')+'</button>')+'</div></form>');liveF();}
function liveF(){const x=F.id?DB.tx.find(y=>y.i===F.id):null,cur=F.ty==='op'?F.cur:F.ty==='pay'?DB.tx.find(y=>y.i===F.ref).cur:null;
 document.querySelectorAll('[data-eq]').forEach(e=>e.style.display=cur&&e.dataset.eq!==cur&&nOf(F['a'+e.dataset.eq])>0?'':'none');
 const er=$('.sheet .err');if(er)er.textContent='';
 let h='';if(!['acct','appt','note','rem'].includes(F.ty)){try{h=ioTable(FORMS[F.ty].out(x));}catch(e){}}$('#io').innerHTML=h;
 if(!F.id){const d=rd(DLS,{});d[dk()]=Object.assign({},F);wr(DLS,d);}}
const dropD=()=>{const d=rd(DLS,{});delete d[dk()];wr(DLS,d);};
document.addEventListener('input',e=>{const el=e.target;if(el.id==='q'){S.q=el.value;const h=viewHtml();$('#view').innerHTML=h;const q=$('#q');q.focus();q.setSelectionRange(S.q.length,S.q.length);return;}
 if(el.dataset.rg){S[el.dataset.rg]=el.value;S.per='pick';render();return;}
 if(!F||!el.dataset.f)return;if(el.dataset.num&&el.selectionStart===el.value.length){const s=lat(el.value).replace(/[^\d.]/g,''),a=s.split('.');el.value=g3(a[0])+(a.length>1?'.'+a[1].slice(0,2):'');}
 F[el.dataset.f]=el.value;
 if(F.ty==='op'&&el.dataset.f==='pat'&&!F.ph){const o=live(DB.tx).find(y=>y.pat===el.value&&y.ph);if(o){F.ph=o.ph;const p=$('#f_ph');if(p)p.value=o.ph;}}
 liveF();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').firstChild)shut();});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='gateF')return gateTry();if(e.target.id==='uF'){const n=$('#un').value.trim();if(n&&Date.now()-busy>1500){busy=Date.now();unitCall({name:n,role:$('#ur').value});}return;}if(!F||Date.now()-busy<1500)return;const x=F.id?DB.tx.find(y=>y.i===F.id):null,f=FORMS[F.ty],r=f.out(x),er=f.err(r);if(er){$('.err').textContent=er;return;}busy=Date.now();dropD();shut();put(r);});

/* ---------- görünümler ---------- */
function range(){const d=today();if(S.per==='today')return[d,d];if(S.per==='yest')return[shift(d,-1),shift(d,-1)];if(S.per==='all')return['',''];if(S.per==='pick')return[S.from||d,S.to||d];const m=S.m||d.slice(0,7);return[m+'-01',m+'-31'];}
const rTxt=()=>{const r=range();return S.per==='month'?r[0].slice(5,7)+'/'+r[0].slice(0,4):S.per==='all'?t('all'):r[0]===r[1]?dsh(r[0]):dsh(r[0])+' – '+dsh(r[1]);};
function perBar(all){const o=['today','yest','month','pick'].concat(all?['all']:[]);let h='<div class="seg" style="margin-bottom:10px;overflow:auto">'+o.map(k=>'<button data-a="per" data-v="'+k+'" class="'+(S.per===k?'on':'')+'">'+t(k)+'</button>').join('')+'</div>';
 if(S.per==='month')h+='<div class="bar" style="margin-bottom:10px;align-items:center"><button class="btn s" data-a="mm" data-v="-1" aria-label="-">'+(L()===2?'‹':'›')+'</button><b style="flex:1;text-align:center">'+N(rTxt())+'</b><button class="btn s" data-a="mm" data-v="1" aria-label="+">'+(L()===2?'›':'‹')+'</button></div>';
 if(S.per==='pick'){const r=range();h+='<div class="two"><input type="date" data-rg="from" aria-label="'+t('from')+'" value="'+r[0]+'"><input type="date" data-rg="to" aria-label="'+t('to')+'" value="'+r[1]+'"></div>';}return h;}
const kpi=(l,o,go,b,sm)=>{const a=CS.filter(c=>R(o[c],c));const x=a.length?a:['USD'];return '<button class="kpi '+(b?'b':'')+'" data-a="'+go+'"><span class="l">'+t(l)+'</span>'+x.map((c,k)=>'<span class="'+(k?'v2':'v')+(b==='n'&&o[c]>0?' neg':b&&o[c]<0?' neg':'')+'">'+M(o[c],c)+'</span>').join('')+(sm||'')+'</button>';};
const sgn={op:1,pay:1,take:1,exp:-1,give:-1};
const money=x=>x.t==='move'?M(x.a1,x.c1)+' '+M(x.a2,x.c2):x.t==='adj'?M(x.a,x.c):x.t==='buy'?M(x.amt,x.cur):x.pays.map(p=>M(p.a,p.c,sgn[x.t]>0?'pos':'neg')).join('');
function rowOp(x){const f=opInfo(x,DB.tx);return '<div class="op '+(!x.st?'p':f.left?'d':'')+'"><button class="row" data-a="op" data-i="'+x.i+'"><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+esc(x.job)+'</span><div>'+(!x.st?'<span class="tag p">⏳ '+t('pend')+'</span> ':'')+(f.left?'<span class="tag d">'+t('left')+' '+M(f.left,x.cur)+'</span>':'<span class="tag">'+t('full')+'</span>')+'</div></div><div class="e">'+M(x.total,x.cur)+'</div></button></div>';}
function rowTx(x){if(x.t==='op')return rowOp(x);const o=x.ref&&DB.tx.find(y=>y.i===x.ref);
 const ti=x.t==='pay'?(o?o.pat:''):x.t==='exp'?(x.desc||t('exp')):x.t==='move'?plN(x.p1)+' ← '+plN(x.p2):x.t==='adj'?t('setCash')+' · '+plN(x.p):accN(x.acc);
 const su={pay:'payIn',exp:'exp',move:'move',adj:'setCash',buy:'buy',give:'give',take:'take'}[x.t];
 return '<div class="op" style="border-inline-start-color:'+(sgn[x.t]===1?'var(--pos)':sgn[x.t]?'var(--neg)':'#9DB4B0')+'"><button class="row" data-a="'+(x.t==='adj'?'del':'ed')+'" data-i="'+x.i+'"><div class="m"><b>'+esc(ti)+'</b><span class="sm mut">'+t(su)+(x.desc&&x.t!=='exp'?' · '+esc(x.desc):'')+(o&&x.t==='exp'?' · '+esc(o.pat):'')+(x.pays?' · '+[...new Set(x.pays.map(p=>plN(p.p)))].map(esc).join('، '):'')+'</span></div><div class="e">'+money(x)+'</div></button></div>';}
const MT=['op','pay','exp','buy','give','take','move','adj'];
const srt=(a,b)=>a.d<b.d?1:a.d>b.d?-1:(b.cr||0)-(a.cr||0);
function dayList(l,row){if(!l.length)return '<div class="empty">'+t('none')+'</div>';let d='',h='';l.sort(srt).slice(0,400).forEach(x=>{if(x.d!==d){d=x.d;h+='<div class="day"><span>'+dayT(d)+'</span></div>';}h+=row(x);});return h;}
const V={
home(){const c=calc(DB.tx),m=today().slice(0,7),pm=calc(DB.tx,m+'-01',m+'-31'),d=myDebt(c),td=today();const due=live(DB.tx,'rem').filter(x=>!x.done&&x.d<=td),ap=live(DB.tx,'appt').filter(x=>!x.done&&x.d===td).sort((a,b)=>a.time<b.time?-1:1),pe=live(DB.tx,'op').filter(x=>!x.st);
 return bubs()+'<div class="two kpis">'+kpi('profit',pm.prof,'goRep','','<span class="sm" style="opacity:.8">'+t('month')+'</span>'+(has(c.pend)?'<small>⏳ '+M2(c.pend)+'</small>':''))+kpi('cash',c.cash,'goAcc','',has(c.pcash)?'<small>⏳ '+M2(c.pcash)+'</small>':'')+kpi('owe',c.owe,'goOwe','n')+kpi('mine',d.m,'goAcc','n')+'</div>'+
 '<div class="act"><button class="btn p" data-a="new" data-v="op">'+I('plus')+t('newOp')+'</button><button class="btn" data-a="pickPay">'+I('inn')+t('payIn')+'</button><button class="btn" data-a="new" data-v="exp">'+I('out')+t('newExp')+'</button></div>'+
 (due.length?'<div class="card" style="border-color:#EBC9C5"><h2 class="neg">'+t('rems')+'</h2>'+due.map(rowRem).join('')+'</div>':'')+
 '<div class="cols"><div>'+(ap.length?'<div class="card"><h2>'+t('appt')+' · '+t('today')+'</h2>'+ap.map(rowAp).join('')+'</div>':'')+(pe.length?'<div class="day"><span>⏳ '+t('pend')+'</span></div>'+pe.sort(srt).map(rowOp).join(''):'')+'</div><div>'+dayList(live(DB.tx).filter(x=>MT.includes(x.t)&&x.d===td),rowTx)+'</div></div>';},
ops(){const q=lat(S.q).toLowerCase(),r=range();let l=live(DB.tx).filter(x=>MT.includes(x.t)&&(S.per==='all'||q||S.tab==='owe'||S.tab==='pend'||(x.d>=r[0]&&x.d<=r[1])));
 if(S.tab==='owe')l=l.filter(x=>x.t==='op'&&opInfo(x,DB.tx).left);if(S.tab==='pend')l=l.filter(x=>x.t==='op'&&!x.st);
 if(q)l=l.filter(x=>{const o=x.ref&&DB.tx.find(y=>y.i===x.ref);return [x.pat,x.ph,x.job,x.desc,x.note,accN(x.acc),o&&o.pat].join(' ').toLowerCase().includes(q);});
 return '<div class="act"><button class="btn p" data-a="new" data-v="op">'+I('plus')+t('newOp')+'</button><button class="btn" data-a="pickPay">'+I('inn')+t('payIn')+'</button><button class="btn" data-a="new" data-v="exp">'+I('out')+t('newExp')+'</button></div><div class="f"><input id="q" type="search" placeholder="'+t('search')+'" aria-label="'+t('search')+'" value="'+esc(S.q)+'"></div><div class="seg" style="margin-bottom:10px">'+[['all','all'],['owe','debtL'],['pend','pend']].map(([k,n])=>'<button data-a="tab" data-v="'+k+'" class="'+(S.tab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>'+(S.tab==='all'&&!q?perBar(1):'')+dayList(l,rowTx);},
acc(){const c=calc(DB.tx);if(S.acc)return accV(c);const al=accs().map(a=>[a,c.acc[a.i]||Z()]).sort((a,b)=>(b[0].u||0)-(a[0].u||0));
 return '<div class="card"><h2>'+t('places')+'</h2>'+PL().map(p=>'<div class="row"><div class="m"><b>'+esc(p.n)+'</b></div><div class="e">'+M2(c.pl[p.i]||Z(),v=>v<0?'neg':'pos')+'</div></div>').join('')+'<div class="bar" style="margin-top:10px"><button class="btn s" data-a="new" data-v="move">'+I('swap')+t('move')+'</button><button class="btn s" data-a="new" data-v="adj">'+t('setCash')+'</button></div></div>'+
 '<div class="card"><h2>'+t('acc')+'</h2>'+(al.length?al.map(([a,b])=>'<button class="row" data-a="acc" data-i="'+a.i+'"><div class="m"><b>'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span></div><div class="e">'+(has(b)?M2(b,v=>v<0?'neg':'pos')+'<span class="sm mut">'+(b.USD<0||b.IQD<0?t('me'):t('they'))+'</span>':'<span class="tag">'+t('zero')+'</span>')+'</div></button>').join(''):'<div class="empty">'+t('none')+'</div>')+'<button class="btn w" style="margin-top:10px" data-a="new" data-v="acct">'+I('plus')+t('newAcc')+'</button></div>';},
rep(){const r=range(),c=calc(DB.tx,r[0],r[1]);const kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):M2(o,cl))+'</b></div>';
 return perBar()+'<div class="card">'+kv('cnt',c.cnt)+kv('work',c.work)+kv('coll',c.coll,'pos')+kv('exp',c.exp,'neg')+kv('buys',c.buy,'neg')+'<div class="kv" style="font-size:1.12rem"><b>'+t('profit')+'</b><b>'+M2(c.prof,v=>v<0?'neg':'pos')+'</b></div></div><button class="btn w" data-a="repPdf" style="margin-bottom:12px">'+t('share')+'</button>'+dayList(live(DB.tx).filter(x=>MT.includes(x.t)&&x.d>=r[0]&&x.d<=r[1]),rowTx);},
docs(){if(S.doc)return S.doc==='shilan'?docV():S.doc.startsWith('slot:')?slotV():unitV(S.doc);const by=rl=>Object.keys(UNITS).filter(i=>UNITS[i].role===rl);const slot=(rl,n)=>by(rl).length?by(rl).map(unitCard).join(''):'<button class="dc" data-a="addU" data-v="'+rl+'" data-i="'+(n||'')+'"><div class="av">'+(rl==='pharm'?'<img src="o2.jpg" alt="">':I(RI[rl]))+'</div><div class="m" style="flex:1"><b>'+(n||t(rl))+'</b><div class="sm mut">'+(n?t(rl)+' · ':'')+t('name')+' +</div></div></button>';
 return '<div class="dc"><div class="av"><img src="dr.jpg" alt=""></div><div class="m"><b>Dr. Mahdi</b><div class="sm mut">'+t('ent')+' · '+t('owner')+'</div></div></div>'+docCard('shilan')+slot('women')+slot('sonar')+slot('pharm','O2 Pharmacy')+slot('lab')+slot('nurse')+by('dent').concat(by('other')).map(unitCard).join('')+'<button class="btn w" data-a="addU" data-v="other">'+I('plus')+t('addU')+'</button>';},
cal(){const td=today(),l=live(DB.tx,'appt');const up=l.filter(x=>x.d>=td&&!x.done).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1),old=l.filter(x=>x.d<td||x.done).sort(srt).slice(0,60);let d='';
 return '<button class="btn p w" data-a="new" data-v="appt" style="margin-bottom:10px">'+I('plus')+t('newAppt')+'</button>'+(up.length?up.map(x=>{const h=x.d!==d?'<div class="day"><span>'+dayT(x.d)+'</span></div>':'';d=x.d;return h+'<div class="op">'+rowAp(x)+'</div>';}).join(''):'<div class="empty">'+t('none')+'</div>')+(old.length?'<div class="day mut"><span>✓</span></div>'+old.map(x=>'<div class="op" style="opacity:.65">'+rowAp(x)+'</div>').join(''):'');},
note(){const n=live(DB.tx,'note').sort(srt),r=live(DB.tx,'rem').sort((a,b)=>(a.done||0)-(b.done||0)||(a.d<b.d?-1:1));return '<div class="cols"><div class="card"><h2>'+t('rems')+'</h2>'+r.map(rowRem).join('')+'<button class="btn w" data-a="new" data-v="rem" style="margin-top:10px">'+I('plus')+t('newRem')+'</button></div><div class="card"><h2>'+t('notes')+'</h2>'+n.map(x=>'<button class="row" data-a="ed" data-i="'+x.i+'"><div class="m" style="white-space:pre-wrap">'+esc(x.text)+'</div><span class="sm mut">'+N(dsh(x.d))+'</span></button>').join('')+'<button class="btn w" data-a="new" data-v="note" style="margin-top:10px">'+I('plus')+t('newNote')+'</button></div></div>';},
gear(){const tr=DB.tx.filter(x=>x.del&&MT.concat('acct','note').includes(x.t)).sort((a,b)=>b.u-a.u).slice(0,20);
 return '<div class="card"><h2>'+t('lang')+'</h2>'+langs()+'</div>'+(ME?'<div class="card"><div class="row"><div class="m"><b>'+esc(ME.name)+'</b><span class="sm mut">'+t(ME.role)+'</span></div><button class="btn s" data-a="meN">'+t('edit')+'</button></div></div>':'')+
 (!ME&&API&&!DOCS.shilan?'<div class="card"><h2>'+t('link')+' · Dr. Shilan</h2><div class="f"><label for="sk">'+t('key')+'</label><input id="sk" type="password" dir="ltr" autocomplete="off" autocapitalize="none"></div><button class="btn p w" data-a="linkS">'+t('link')+'</button></div>':'')+
 '<div class="card"><h2>'+t('places')+'</h2>'+PL().map(p=>'<div class="row"><div class="m"><b>'+esc(p.n)+'</b></div>'+(p.i==='kasa'?'':'<button class="btn s" data-a="plEd" data-i="'+p.i+'">'+t('edit')+'</button>')+'</div>').join('')+'<button class="btn w" data-a="plAdd" style="margin-top:10px">'+I('plus')+t('addPlace')+'</button></div>'+
 '<div class="card"><h2>'+t('backup')+'</h2><div class="sm mut" style="margin-bottom:8px">'+(API?'● '+t('sync')+(SYNCED?' · '+N(new Date(SYNCED).toTimeString().slice(0,5)):''):t('off'))+'</div><div class="bar"><button class="btn" data-a="bk">'+t('dl')+'</button><button class="btn" data-a="bkIn">'+t('ul')+'</button></div></div>'+
 (tr.length?'<div class="card"><h2>'+t('trash')+'</h2>'+tr.map(x=>'<div class="row"><div class="m"><b>'+esc(x.pat||x.desc||x.name||x.text||accN(x.acc)||(x.ref&&(DB.tx.find(y=>y.i===x.ref)||{}).pat)||plN(x.p||x.p1))+'</b><span class="sm mut">'+N(dsh(x.d))+'</span></div><button class="btn s" data-a="res" data-i="'+x.i+'">'+t('restore')+'</button></div>').join('')+'</div>':'');}
};
const rowRem=x=>'<div class="row"><button class="m" style="border:0;background:none;text-align:start;padding:0" data-a="ed" data-i="'+x.i+'"><b style="'+(x.done?'text-decoration:line-through;opacity:.6':'')+'">'+esc(x.text)+'</b><span class="sm '+(!x.done&&x.d<=today()?'neg':'mut')+'">'+dayT(x.d)+'</span></button>'+(x.done?'':'<button class="btn s" data-a="did" data-i="'+x.i+'">✓ '+t('did')+'</button>')+'</div>';
const rowAp=x=>'<div class="row"><b class="n">'+esc(x.time)+'</b><button class="m" style="border:0;background:none;text-align:start;padding:0" data-a="ed" data-i="'+x.i+'"><b>'+esc(x.pat)+'</b><span class="sm mut">'+esc(x.job)+'</span></button>'+(x.done?'<span class="tag">✓</span>':'<button class="btn s" data-a="mk" data-i="'+x.i+'">'+t('mk')+'</button>')+'</div>';
function accV(c){const a=DB.tx.find(x=>x.i===S.acc),b=c.acc[S.acc]||Z();return '<button class="btn s" data-a="accX" style="margin-bottom:10px">'+arw()+t('acc')+'</button><div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(a.name)+'</b><span class="sm mut">'+t(a.kind)+'</span></div><button class="btn s" data-a="ed" data-i="'+a.i+'">'+t('edit')+'</button></div>'+CS.map(k=>'<div class="kv"><span>'+(b[k]<0?t('me'):b[k]>0?t('they'):t(k==='USD'?'usd':'iqd'))+'</span>'+M(Math.abs(b[k]),k,b[k]<0?'neg':b[k]>0?'pos':'mut')+'</div>').join('')+'<div class="bar" style="margin-top:10px">'+['buy','give','take'].map(k=>'<button class="btn s" data-a="new" data-v="'+k+'" data-i="'+a.i+'">'+t(k)+'</button>').join('')+'</div></div>'+dayList(live(DB.tx).filter(x=>x.acc===a.i),rowTx);}
function opSheet(i){const x=DB.tx.find(y=>y.i===i),f=opInfo(x,DB.tx),py=live(DB.tx).filter(y=>y.ref===i&&y.t==='pay').sort(srt).reverse(),ex=live(DB.tx).filter(y=>y.ref===i&&y.t==='exp');
 const pr=(d,ps,id)=>ps.map(p=>'<div class="row"><div class="m">'+N(dsh(d))+' <span class="sm mut">'+esc(plN(p.p))+'</span></div><div class="e">'+M(p.a,p.c,'pos')+(p.c!==x.cur?'<span class="sm mut">= '+M(p.q,x.cur)+'</span>':'')+'</div>'+(id?'<button class="btn s" data-a="ed" data-i="'+id+'">'+t('edit')+'</button>':'')+'</div>').join('');
 sheet(x.pat,'<div class="card"><div class="mut">'+esc(x.job)+'</div><div class="sm mut">'+dayT(x.d)+(x.ph?' · '+N(x.ph):'')+'</div>'+(x.note?'<div>'+esc(x.note)+'</div>':'')+'<div class="kv"><span>'+t('price')+'</span>'+M(x.total,x.cur)+'</div><div class="kv"><span>'+t('paid')+'</span>'+M(f.paid,x.cur,'pos')+'</div><div class="kv"><span>'+t('left')+'</span>'+(f.left?M(f.left,x.cur,'neg'):'<span class="tag">'+t('full')+'</span>')+'</div></div>'+
 (x.st?'':'<button class="btn p w" data-a="fin" data-i="'+i+'" style="margin-bottom:10px">✓ '+t('isDone')+'</button>')+
 '<div class="bar" style="margin-bottom:12px">'+(f.left?'<button class="btn g" data-a="new" data-v="pay" data-i="'+i+'">'+t('payIn')+'</button>':'')+'<button class="btn" data-a="rcp" data-i="'+i+'">'+t('receipt')+'</button><button class="btn" data-a="new" data-v="exp" data-i="'+i+'">'+t('exp')+'</button><button class="btn" data-a="ed" data-i="'+i+'">'+t('edit')+'</button></div>'+
 (x.pays.length||py.length?'<div class="card"><h2>'+t('hist')+'</h2>'+pr(x.d,x.pays)+py.map(p=>pr(p.d,p.pays,p.i)).join('')+'</div>':'')+(ex.length?'<div class="card"><h2>'+t('exps')+'</h2>'+ex.map(rowTx).join('')+'</div>':''));}

/* ---------- makbuz: yazı + PDF ---------- */
const wa=p=>{p=lat(p).replace(/\D/g,'').replace(/^00/,'');if(p.startsWith('9640'))p='964'+p.slice(4);if(p.startsWith('0'))p='964'+p.slice(1);else if(/^7\d{9}$/.test(p))p='964'+p;return p;};
function rcp(i){const x=DB.tx.find(y=>y.i===i),f=opInfo(x,DB.tx),ps=[];x.pays.forEach(p=>ps.push([x.d,p]));live(DB.tx,'pay').filter(y=>y.ref===i).sort(srt).reverse().forEach(y=>y.pays.forEach(p=>ps.push([y.d,p])));
 return{x,f,ps,rows:[[t('pat'),x.pat],[t('job'),x.job],[t('date'),dsh(x.d)],0,[t('price'),plain(x.total,x.cur)]].concat(ps.map(([d,p])=>[t('payIn')+' · '+dsh(d),plain(p.a,p.c)+(p.c!==x.cur?' = '+plain(p.q,x.cur):''),'#0B7A4B']),[0,[t('paid'),plain(f.paid,x.cur),'#0B7A4B'],[t('left'),plain(f.left,x.cur),f.left?'#B3261E':'#0B7A4B']]).filter(r=>!r||r[1])};}
const iso8=s=>'\u2066'+s+'\u2069';
const rcpTxt=i=>ku(()=>{const r=rcp(i);return t('dear')+' '+r.x.pat+'\n'+cname()+' — '+who()+'\n\n'+r.rows.filter(Boolean).slice(1).map(a=>a[0].replace(/([\d.]{10})/,iso8('$1'))+': '+(/^[-$\d]/.test(a[1])?iso8(a[1]):a[1])).join('\n')+'\n\n'+t('thanks');});
function rcpSheet(i){const r=rcp(i);sheet(t('receipt'),'<div class="card"><div class="hr" style="margin-bottom:8px">'+(ME?'':'<img src="dr.jpg" alt="">')+'<div><b>'+esc(cname())+'</b><div class="sm mut">'+esc(who())+' · '+whoR()+'</div></div></div>'+r.rows.map(a=>a?'<div class="kv"><span>'+esc(a[0])+'</span><b style="color:'+(a[2]||'inherit')+'">'+(/^[-$\d]/.test(a[1])?N(a[1]):esc(a[1]))+'</b></div>':'').join('')+'</div><div class="bar"><button class="btn p" data-a="pdf" data-i="'+i+'">'+t('share')+'</button>'+(r.x.ph?'<a class="btn g" target="_blank" rel="noopener" href="https://wa.me/'+wa(r.x.ph)+'?text='+encodeURIComponent(rcpTxt(i))+'">'+t('direct')+'</a>':'')+'</div>');}
const js=u=>new Promise((o,n)=>{const s=document.createElement('script');s.src=u;s.onload=o;s.onerror=n;document.head.appendChild(s);});
/* Arapça harfler bozulmasın diye sayfa tarayıcının kendi yazısıyla çizilir, sonra PDF'e konur */
async function pages(title,rows){const Wd=1240,H=1754,out=[];let c,g,y;const im=new Image();im.src='dr.jpg';await im.decode().catch(()=>{});
 const FN='"Noto Sans Arabic","Geeza Pro",Tahoma,sans-serif';const tx=(s,x,yy,al,f,col)=>{g.font=f+' '+FN;g.fillStyle=col||'#12302E';g.textAlign=al;g.direction=/[\u0600-\u06FF]/.test(s)?'rtl':'ltr';g.fillText(s,x,yy);};
 const wrap=(s,w,f)=>{g.font=f+' '+FN;const o=[];let l='';String(s).split(/\s+/).forEach(k=>{if(l&&g.measureText(l+' '+k).width>w){o.push(l);l=k;}else l=l?l+' '+k:k;});o.push(l);return o;};
 const np=()=>{c=document.createElement('canvas');c.width=Wd;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Wd,H);g.fillStyle='#0E4F4A';g.fillRect(0,0,Wd,210);if(!ME){g.save();g.beginPath();g.arc(Wd-130,105,72,0,7);g.clip();try{g.drawImage(im,Wd-202,33,144,144);}catch(e){}g.restore();}const X=ME?Wd-70:Wd-230;tx(ku(cname),X,95,'right','700 46px','#fff');tx(who(),X,150,'right','500 32px','#CFE6E1');tx(title,70,95,'left','700 34px','#fff');tx(dsh(today()),70,150,'left','500 28px','#CFE6E1');y=280;out.push(c);};
 np();rows.forEach(r=>{if(!r){y+=14;return;}const h=r[3];const a=wrap(r[0],h?1090:640,(h?'700':'500')+' 30px');const hh=a.length*44+22;if(y+hh>H-70)np();if(h){g.fillStyle='#D9ECE8';g.fillRect(60,y-34,Wd-120,54);}a.forEach((s,k)=>tx(s,Wd-80,y+k*44,'right',(h?'700':'500')+' 30px',h?'#0E4F4A':'#12302E'));if(r[1])tx(String(r[1]),80,y,'left','700 30px',r[2]);y+=hh;if(!h){g.fillStyle='#DCE7E4';g.fillRect(70,y-38,Wd-140,2);}y+=6;});return out;}
async function pdf(name,title,rows,text){try{if(!window.jspdf)await js('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');const P=await pages(title,rows),d=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});P.forEach((c,k)=>{if(k)d.addPage();d.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297);});
 const f=new File([d.output('blob')],name+'.pdf',{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share(text?{files:[f],text}:{files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();}}catch(e){if(e&&e.name==='AbortError')return;toast(t('noNet'));}}
function repPdf(){ku(repPdf0);}
function repPdf0(){const r=range(),c=calc(DB.tx,r[0],r[1]),p=o=>CS.filter(k=>R(o[k],k)).map(k=>plain(o[k],k)).join('  ·  ')||'0';const rows=[[t('cnt'),c.cnt],[t('work'),p(c.work)],[t('coll'),p(c.coll),'#0B7A4B'],[t('exp'),p(c.exp),'#B3261E'],[t('buys'),p(c.buy),'#B3261E'],[t('profit'),p(c.prof),'#0E4F4A']];let d='';
 live(DB.tx).filter(x=>MT.includes(x.t)&&x.d>=r[0]&&x.d<=r[1]).sort(srt).forEach(x=>{if(x.d!==d){d=x.d;rows.push([dayN(d)+' '+dsh(d),'','',1]);}const o=x.ref&&DB.tx.find(y=>y.i===x.ref);const l=x.t==='op'?x.pat+' · '+x.job:x.t==='pay'?t('payIn')+' · '+(o?o.pat:''):x.t==='exp'?t('exp')+' · '+x.desc:x.t==='move'?t('move')+' · '+plN(x.p1)+' ← '+plN(x.p2):x.t==='adj'?t('setCash'):t(x.t)+' · '+accN(x.acc);rows.push([l,x.t==='op'?plain(x.total,x.cur):x.t==='buy'?plain(x.amt,x.cur):x.t==='move'?plain(x.a1,x.c1)+' → '+plain(x.a2,x.c2):x.t==='adj'?plain(x.a,x.c):x.pays.map(q=>plain(q.a,q.c)).join(' + '),sgn[x.t]===-1?'#B3261E':x.t==='pay'||x.t==='take'?'#0B7A4B':'']);});pdf('Malta-'+rTxt().replace(/[^\d.]+/g,'-'),t('rep')+' '+rTxt(),rows);}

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
const backB=()=>'<button class="btn s" data-a="docX" style="margin-bottom:10px">'+arw()+t(S.bk==='home'?'home':'docs')+'</button>';
function slotV(){const rl=S.doc.slice(5),n=(SLOT.find(x=>x[0]===rl)||[])[1]||'';return backB()+'<div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(n||t(rl))+'</b>'+(n?'<span class="sm mut">'+t(rl)+'</span>':'')+'</div></div><div class="empty">'+t('none')+'</div><button class="btn p w" data-a="addU" data-v="'+rl+'" data-i="'+esc(n)+'">'+I('plus')+t('wName')+'</button></div>';}
function docCard(k){const on=!!DOCS[k],m=today().slice(0,7),a=on?dCalc(dtx(),today(),today()):0,b=on?dCalc(dtx(),m+'-01',m+'-31'):0;return '<button class="dc" data-a="doc" data-i="'+k+'"><div class="av"><img src="shilan.png" alt=""></div><div class="m" style="flex:1;min-width:0"><b>Dr. Shilan Fareeq</b><div class="sm mut">'+t('dent')+'</div>'+(on?'<div class="sm">'+t('today')+': '+M2(a.inc,'pos')+'</div><div class="sm">'+t('month')+': '+M2(b.inc,'pos')+'</div>':'<div class="sm wait">'+t(API?'noLink':'soon')+'</div>')+'</div></button>';}
function docV(){const back=backB();if(!DOCS[S.doc])return back+docCard(S.doc);const tx=dtx(),r=range(),c=dCalc(tx,r[0],r[1]),by={};tx.forEach(x=>by[x.i]=x);
 const kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):M2(o,cl))+'</b></div>';
 const row=x=>{const tr=x.t==='pay'?by[x.ref]:0,out=!['treat','pay'].includes(x.t),cu=x.cur||(tr&&tr.cur)||'IQD',l=x.t==='treat'?R(c.left[x.i]||0,cu):0;return '<div class="op '+(out||l?'d':'')+'"><div class="row"><div class="m"><b>'+esc(x.t==='pay'?(tr?tr.pat:''):x.pat||x.lab||x.sup||x.desc||'')+'</b><span class="sm mut">'+esc(x.t==='pay'?t('payIn'):out?t('exp'):x.treat||'')+'</span>'+(l?'<div><span class="tag d">'+t('left')+' '+M(l,cu)+'</span></div>':'')+'</div><div class="e">'+M(x.t==='treat'?x.total:x.amt,cu,out?'neg':x.t==='pay'?'pos':'')+(x.t==='treat'&&+x.paid?'<span class="sm">'+M(x.paid,cu,'pos')+'</span>':'')+'</div></div></div>';};
 let l=tx.filter(x=>['treat','pay','labpay','suppay','exp','jexp','salary'].includes(x.t));if(S.dtab==='owe')l=l.filter(x=>x.t==='treat'&&R(c.left[x.i]||0,x.cur));else l=l.filter(x=>(!r[0]||x.d>=r[0]&&x.d<=r[1]));
 const ap=tx.filter(x=>x.t==='appt'&&!x.done&&x.d>=today()).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1);
 return back+'<div class="card"><div class="hr"><img src="shilan.png" alt=""><div><b>Dr. Shilan Fareeq</b><div class="sm mut">'+t('ro')+'</div></div></div></div>'+perBar(1)+'<div class="card">'+kv('cnt',c.n)+kv('work',c.bill)+kv('coll',c.inc,'pos')+kv('exp',c.out,'neg')+kv('debtL',c.debt,'neg')+'</div><div class="seg" style="margin-bottom:8px">'+[['ops','ops'],['owe','debtL'],['appt','appt']].map(([k,n])=>'<button data-a="dtab" data-v="'+k+'" class="'+(S.dtab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>'+(S.dtab==='appt'?(ap.length?ap.map(x=>'<div class="op"><div class="row"><b class="n">'+esc(x.time)+'</b><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+dayT(x.d)+'</span></div></div></div>').join(''):'<div class="empty">'+t('none')+'</div>'):dayList(l.map(x=>Object.assign({cr:x.u},x)),row));}

/* çalışanlar: kendi anahtarıyla girer, kendi yazar; Mahdi yalnız bakar */
const RI={women:'docs',sonar:'docs',pharm:'pill',lab:'pill',nurse:'docs',dent:'docs',other:'docs'},ROLES=['women','dent','sonar','pharm','lab','nurse','other'];
const uTx=i=>((DOCS[i]||{}).tx||[]);
function unitCard(i){const u=UNITS[i],m=today().slice(0,7),a=calc(uTx(i),today(),today()),b=calc(uTx(i),m+'-01',m+'-31');return '<button class="dc" data-a="doc" data-i="'+i+'"><div class="av">'+(u.role==='pharm'?'<img src="o2.jpg" alt="">':I(RI[u.role]||'docs'))+'</div><div class="m" style="flex:1;min-width:0"><b>'+esc(u.name)+'</b><div class="sm mut">'+t(u.role)+'</div><div class="sm">'+t('today')+': '+M2(a.coll,'pos')+'</div><div class="sm">'+t('month')+': '+M2(b.coll,'pos')+'</div></div></button>';}
function unitV(i){const u=UNITS[i];if(!u){S.doc=null;return V.docs();}const r=range(),keep=DB;let h='';DB={tx:uTx(i),set:Object.assign({},keep.set,{places:(DOCS[i]||{}).places||keep.set.places})};
 try{const c=calc(DB.tx,r[0],r[1]),d=myDebt(c),kv=(k,o,cl)=>'<div class="kv"><span>'+t(k)+'</span><b>'+(typeof o==='number'?N(o):M2(o,cl))+'</b></div>';let l=live(DB.tx);l=S.dtab==='owe'?l.filter(x=>x.t==='op'&&opInfo(x,DB.tx).left):S.dtab==='appt'?[]:l.filter(x=>MT.includes(x.t)&&(!r[0]||x.d>=r[0]&&x.d<=r[1]));
  const ap=live(DB.tx,'appt').filter(x=>!x.done&&x.d>=today()).sort((a,b)=>a.d+a.time<b.d+b.time?-1:1);
  h='<div class="card">'+kv('cnt',c.cnt)+kv('work',c.work)+kv('coll',c.coll,'pos')+kv('exp',c.exp,'neg')+kv('buys',c.buy,'neg')+kv('profit',c.prof)+kv('cash',c.cash)+kv('debtL',c.owe,'neg')+kv('mine',d.m,'neg')+'</div><div class="seg" style="margin-bottom:8px">'+[['ops','ops'],['owe','debtL'],['appt','appt']].map(([k,n])=>'<button data-a="dtab" data-v="'+k+'" class="'+(S.dtab===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>'+
   (S.dtab==='appt'?(ap.map(x=>'<div class="op"><div class="row"><b class="n">'+esc(x.time)+'</b><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+dayT(x.d)+'</span></div></div></div>').join('')||'<div class="empty">'+t('none')+'</div>'):dayList(l,rowTx).replace(/<button class="row"[^>]*>/g,'<div class="row">').replace(/<\/button>/g,'</div>'));}finally{DB=keep;}
 return backB()+'<div class="card"><div class="row"><div class="m"><b style="font-size:1.15rem">'+esc(u.name)+'</b><span class="sm mut">'+t(u.role)+' · '+t('ro')+'</span></div></div><div class="bar"><button class="btn s" data-a="uKey" data-i="'+i+'">'+t('uKey')+'</button><button class="btn s" data-a="uName" data-i="'+i+'">'+t('edit')+'</button></div></div>'+perBar(1)+h;}
const siteU=()=>location.origin+location.pathname;
function keySheet(i){const u=UNITS[i];sheet(u.name,'<div class="card"><div class="mut">'+t(u.role)+'</div><div class="kv"><span>'+t('uKey')+'</span><b class="n">'+esc(u.key)+'</b></div><div class="sm n" style="white-space:normal;overflow-wrap:anywhere">'+esc(siteU())+'</div></div><div class="bar"><a class="btn g" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(ku(()=>cname()+' — '+u.name+'\n'+t('site')+': '+siteU()+'\n'+t('key')+': '+u.key))+'">'+t('sendK')+'</a><button class="btn r" data-a="uRe" data-i="'+i+'">'+t('newKey')+'</button></div>');}
async function unitCall(b){if(!API)return toast(t('soon'));try{const j=await call(Object.assign({op:'unit'},b));if(!j||!j.ok)return toast(t('eName'));UNITS[j.id]=j.unit;if((S.doc||'').startsWith('slot:'))S.doc=j.id;wr('mahdi_units',UNITS);render();keySheet(j.id);}catch(e){toast(t('noNet'));}}

/* ---------- çizim ---------- */
const cname=()=>L()===1?'عيادات مالطا':'کلینیکێن مالتایێ';
const viewHtml=()=>(DB.demo?'<div class="demo"><span>'+t('demo')+'</span><button class="btn s" data-a="clr">'+t('clr')+'</button></div>':!API?'<div class="demo"><span>'+t('off')+'</span></div>':'')+V[S.v]();
function render(){document.documentElement.lang=['ku','ar','tr'][L()];document.documentElement.dir=L()===2?'ltr':'rtl';const due=live(DB.tx,'rem').filter(x=>!x.done&&x.d<=today()).length;
 $('#top').innerHTML='<div class="hr">'+(ME?'':'<img src="dr.jpg" alt="Dr. Mahdi">')+'<div class="t"><b>'+cname()+'</b><span>'+esc(who())+(ME?' · '+whoR():'')+'<br>'+dayN(today())+' '+N(dsh(today()))+'</span></div>'+[['cal','appt'],['note','rems'],['gear','set']].map(([k,l])=>'<button class="hb" style="position:relative" data-a="go" data-v="'+k+'" aria-label="'+t(l)+'">'+I(k)+(k==='note'&&due?'<i class="bd" style="inset-inline-end:-3px;top:-3px;font-style:normal">'+due+'</i>':'')+'</button>').join('')+'</div>';
 $('#nav').innerHTML=['home','ops','docs','acc','rep'].filter(k=>!ME||k!=='docs').map(k=>'<button data-a="go" data-v="'+k+'" class="'+(S.v===k?'on':'')+'">'+I(k)+t(k)+'</button>').join('');$('#view').innerHTML=viewHtml();}
const go=(v,o)=>{Object.assign(S,{v,acc:null,doc:null,q:'',tab:'all',per:v==='rep'?'month':'today',m:''},o||{});render();scrollTo(0,0);};
const setS=()=>{DB.set.su=Date.now();persist();render();};
const A={undo,shut,drop:()=>{dropD();shut();},go:e=>go(e.v),goRep:()=>go('rep'),goAcc:()=>go('acc'),goOwe:()=>go('ops',{tab:'owe'}),
 new:e=>openF(e.v,null,e.i),ed:e=>openF(DB.tx.find(x=>x.i===e.i).t,e.i),op:e=>opSheet(e.i),del:e=>delRec(e.i),rcp:e=>rcpSheet(e.i),
 pdf:e=>ku(()=>{const r=rcp(e.i);pdf('Malta-'+dsh(r.x.d),t('receipt'),r.rows,rcpTxt(e.i));}),repPdf,
 fin:e=>{const x=Object.assign({},DB.tx.find(y=>y.i===e.i),{st:1,dd:today()});shut();put([x]);},
 did:e=>put([Object.assign({},DB.tx.find(y=>y.i===e.i),{done:1})]),mk:e=>{const x=DB.tx.find(y=>y.i===e.i);openF('op',null,'',{pat:x.pat,ph:x.ph,job:x.job});},
 pickPay:()=>{const l=live(DB.tx,'op').filter(x=>opInfo(x,DB.tx).left).sort(srt);sheet(t('payIn'),l.length?l.map(x=>'<div class="op d"><button class="row" data-a="new" data-v="pay" data-i="'+x.i+'"><div class="m"><b>'+esc(x.pat)+'</b><span class="sm mut">'+esc(x.job)+' · '+N(dsh(x.d))+'</span></div><div class="e">'+M(opInfo(x,DB.tx).left,x.cur,'neg')+'</div></button></div>').join(''):'<div class="empty">'+t('zero')+'</div>');},
 per:e=>{S.per=e.v;S.m='';render();},mm:e=>{const m=(S.m||today().slice(0,7)).split('-'),d=new Date(+m[0],+m[1]-1+ +e.v,1);S.m=iso(d).slice(0,7);render();},tab:e=>{S.tab=e.v;render();},dtab:e=>{S.dtab=e.v;render();},
 acc:e=>{S.acc=e.i;render();scrollTo(0,0);},accX:()=>{S.acc=null;render();},doc:e=>{Object.assign(S,{bk:S.v==='home'?'home':'docs',v:'docs',doc:e.i,per:'month',dtab:'ops'});render();scrollTo(0,0);},docX:()=>{S.doc=null;if(S.bk==='home')S.v='home';render();scrollTo(0,0);},goOps:()=>go('ops'),
 lang:e=>{LG=e.v;wr('mahdi_dil',LG);const g=$('#gate'),k=g&&$('#gk').value;render();if(g){gate();$('#gk').value=k;}},res:e=>{const x=DB.tx.find(y=>y.i===e.i);put([Object.assign({},x,{del:0})]);},
 plAdd:()=>{const n=(prompt(t('name'))||'').trim();if(n){DB.set.places.push({i:uid(),n});setS();}},plEd:e=>{const p=DB.set.places.find(x=>x.i===e.i),n=(prompt(t('name'),p.n)||'').trim();if(n){p.n=n;setS();}},
 addU:e=>{if(!API)return toast(t('soon'));sheet(t('addU'),'<form id="uF"><div class="f"><label for="un">'+t('name')+'</label><input id="un" autocomplete="off" value="'+esc(e.i||'')+'"></div><div class="f"><label for="ur">'+t('kind')+'</label><select id="ur">'+ROLES.map(k=>'<option value="'+k+'"'+(k===e.v?' selected':'')+'>'+t(k)+'</option>').join('')+'</select></div><button class="btn p w">'+t('save')+'</button></form>');},
 uKey:e=>keySheet(e.i),uName:e=>{const n=(prompt(t('name'),UNITS[e.i].name)||'').trim();if(n)unitCall({id:e.i,name:n});},uRe:e=>{if(confirm(t('newKey')+' — '+t('sure')))unitCall({id:e.i,name:UNITS[e.i].name,rekey:1});},
 meN:async()=>{const n=(prompt(t('myName'),ME.name)||'').trim();if(!n)return;try{const j=await call({op:'me',name:n});if(j.ok){ME.name=n;wr('mahdi_me',ME);render();toast(t('saved'));}}catch(e){toast(t('noNet'));}},
 linkS:async()=>{let k=$('#sk').value.replace(/[\s\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'');if(!k)return;if(/^shilan-/i.test(k))k='shilan-'+k.slice(7).toUpperCase();try{const j=await call({op:'link',k});if(!j.ok)return toast(t('badKey'));await sync();render();toast(t('saved'));}catch(e){toast(t('noNet'));}},
 clr:()=>{DB={tx:[],set:Object.assign({},DB.set)};DOCS={};wr(DOCLS,DOCS);wr(DLS,{});persist();go('home');},
 bk:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB)],{type:'application/json'}));a.download='Malta-'+today()+'.json';a.click();},
 bkIn:()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(!Array.isArray(j.tx))throw 0;merge(j);delete DB.demo;persist();render();toast(t('saved'));}catch(e){toast(t('eAmt'));}};f.click();}
};
document.addEventListener('click',e=>{const s=e.target.closest('[data-seg]');if(s&&F){F[s.dataset.seg]=s.dataset.v;s.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===s));liveF();return;}
 const b=e.target.closest('[data-a]');if(!b){if(e.target.classList.contains('sheet'))shut();return;}const f=A[b.dataset.a];if(f)f(b.dataset);});
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ---------- sunucu ---------- */
let SYNCED=0,syT,syB=0;
function merge(r){let ch=0;const by={};DB.tx.forEach(x=>by[x.i]=x);(r.tx||[]).forEach(x=>{const l=by[x.i];if(!l){DB.tx.push(x);ch=1;}else if((x.u||0)>(l.u||0)){DB.tx[DB.tx.indexOf(l)]=x;ch=1;}});if(r.set&&(r.set.su||0)>(DB.set.su||0)){DB.set=Object.assign({},DB.set,r.set);ch=1;}return ch;}
const call=b=>fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({key:KEY},b))}).then(r=>r.json());
function queue(){if(!API||!KEY||DB.demo)return;clearTimeout(syT);syT=setTimeout(sync,900);}
async function sync(){if(syB||!API||!KEY)return;syB=1;try{const j=await call({op:'sync',tx:DB.tx,set:DB.set});if(j&&j.bad){KEY='';try{localStorage.removeItem(KLS);}catch(e){}gate();}else if(j&&j.tx){let ch=merge(j);if(j.docs&&JSON.stringify([j.docs,j.units])!==JSON.stringify([DOCS,UNITS])){DOCS=j.docs;UNITS=j.units||{};wr(DOCLS,DOCS);wr('mahdi_units',UNITS);ch=1;}if(j.me&&JSON.stringify(j.me)!==JSON.stringify(ME)){ME=j.me;wr('mahdi_me',ME);ch=1;}SYNCED=Date.now();wr(LS,DB);if(ch&&!F&&!$('#modal').innerHTML&&document.activeElement.id!=='q')render();}}catch(e){}syB=0;}
function gate(m){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g);}g.innerHTML='<div><img src="dr.jpg" alt=""><h2>'+cname()+'</h2><form id="gateF"><div class="f"><label for="gk">'+t('key')+'</label><input id="gk" type="password" dir="ltr" autocomplete="off" autocapitalize="none" style="text-align:center"></div><div class="err" id="gm">'+esc(m||'')+'</div><button class="btn p w">'+t('enter')+'</button></form><div style="margin-top:16px">'+langs()+'</div></div>';}
async function gateTry(){const k=$('#gk').value.replace(/[\s\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'');if(!k)return;KEY=k;try{const j=await call({op:'sync',tx:[],set:{}});if(!j||!j.tx){KEY='';$('#gm').textContent=t('badKey');return;}try{localStorage.setItem(KLS,k);}catch(e){}const id=j.me?j.me.id:'own';if(id!==(rd('mahdi_id','')||id)||DB.demo){DB={tx:[],set:Object.assign(JSON.parse(JSON.stringify(DEFSET)),{lang:DB.set.lang})};wr(DLS,{});}wr('mahdi_id',id);ME=j.me||null;wr('mahdi_me',ME);UNITS=j.units||{};wr('mahdi_units',UNITS);merge(j);DOCS=j.docs||{};wr(DOCLS,DOCS);S.v='home';persist();$('#gate').remove();render();}catch(e){KEY='';$('#gm').textContent=t('noNet');}}

/* ---------- örnek (uydurma) ---------- */
function demo(){const d=today(),y=shift(d,-1),w=shift(d,-4),P=(c,a,p,q)=>q?{p:p||'kasa',c,a,q}:{p:p||'kasa',c,a};let n=0;const X=(o)=>Object.assign({i:'demo'+(++n),u:1,cr:n},o);
 const tx=[X({t:'op',pat:'نەخۆش ١',ph:'',job:'نشتەرگەری',cur:'USD',total:800,st:1,d:w,dd:w,note:'',pays:[P('USD',500)]}),X({t:'op',pat:'نەخۆش ٢',ph:'',job:'پشکنین',cur:'IQD',total:50000,st:1,d,dd:d,note:'',pays:[P('IQD',50000)]}),X({t:'op',pat:'نەخۆش ٣',ph:'',job:'نشتەرگەری',cur:'USD',total:1200,st:0,d,dd:'',note:'',pays:[P('USD',400,'fib')]}),X({t:'pay',ref:'demo1',d,note:'',pays:[P('IQD',150000,'kasa',100)]}),X({t:'exp',desc:'کەرەستێن نشتەرگەریێ',ref:'',d:y,pays:[P('IQD',75000)]}),X({t:'acct',name:'کۆمپانیا ١',kind:'comp',ph:'',d:w}),X({t:'buy',acc:'demo6',cur:'USD',amt:300,desc:'کەرەستە',d:w}),X({t:'give',acc:'demo6',desc:'',d:y,pays:[P('USD',100)]}),X({t:'appt',pat:'نەخۆش ٤',ph:'',job:'پشکنین',d,time:'17:30'}),X({t:'rem',text:'کرێیا کلینیکێ',d})];
 DB={demo:1,tx,set:JSON.parse(JSON.stringify(DEFSET))};let k=0;const D=o=>Object.assign({i:'s'+(++k),u:k},o);
 DOCS={shilan:{tx:[D({t:'treat',pat:'نەخۆش A',treat:'پڕکرن',total:75000,paid:75000,cur:'IQD',d}),D({t:'treat',pat:'نەخۆش B',treat:'ئیمپلانت',total:600,paid:300,cur:'USD',d:w}),D({t:'pay',ref:'s2',amt:100,d}),D({t:'treat',pat:'نەخۆش C',treat:'پاقژکرن',total:40000,paid:0,cur:'IQD',d:y}),D({t:'exp',desc:'کەرەستە',amt:25000,cur:'IQD',d:y}),D({t:'appt',pat:'نەخۆش D',d,time:'18:00'})]}};}
if(!DB&&!API)demo();if(!DB)DB={tx:[],set:JSON.parse(JSON.stringify(DEFSET))};DB.set=Object.assign(JSON.parse(JSON.stringify(DEFSET)),DB.set);
render();
if(API){if(DB.demo){DB={tx:[],set:DB.set};DOCS={};wr(LS,DB);render();}if(!KEY)gate();else sync();setInterval(()=>{if(!document.hidden)sync();},45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');

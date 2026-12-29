/* Hatırlatma zamanı (hatir.js ile sunucu.gs'de AYNI): saatler Irak saati, UTC gibi sayılır. x: d asıl gün, tm saat, rep tekrar, ld ne kadar önce ('d:3' / 'm:1'), s kayıt anı, ak görülen */
function hsAy(y,m,g){return Math.min(g,new Date(Date.UTC(y,m+1,0)).getUTCDate());}
function hsGun(x,k){var a=x.d.split('-'),b=(x.tm||'08:00').split(':'),y=+a[0],m=+a[1]-1,g=+a[2],r=x.rep||'once',h=+b[0],n=+b[1],d;
  if(r==='daily'||r==='weekly')return Date.UTC(y,m,g+k*(r==='daily'?1:7),h,n);
  if(r==='once')return Date.UTC(y,m,g,h,n);
  m+=r==='yearly'?12*k:/^m\d$/.test(r)?+r[1]*k:k;if(r!=='lastdow')return Date.UTC(y,m,hsAy(y,m,g),h,n);
  d=new Date(Date.UTC(y,m+1,0));return Date.UTC(y,m,d.getUTCDate()-(d.getUTCDay()-new Date(Date.UTC(y,+a[1]-1,g)).getUTCDay()+7)%7,h,n);}
function hsOnce(w,l){var p=String(l||'0').split(':'),n=+p[1]||0,d;if(!n)return w;if(p[0]!=='m')return w-n*864e5;d=new Date(w);var y=d.getUTCFullYear(),m=d.getUTCMonth()-n;return Date.UTC(y,m,hsAy(y,m,d.getUTCDate()),d.getUTCHours(),d.getUTCMinutes());}
/* s/sg: en son gelen haber ve asıl günü, n/ng: sıradaki */
function hsBul(x,w){var r=x.rep||'once',ad={daily:1,weekly:7,monthly:31,lastdow:31,m2:62,m3:93,m4:124,m6:184,yearly:366}[r],b=hsGun(x,0),k=ad?Math.max(0,Math.floor((w-b)/(ad*864e5))-3):0,o={s:0,sg:0,n:0,ng:0},g,h,i,t0=Date.UTC(+x.d.slice(0,4),+x.d.slice(5,7)-1,+x.d.slice(8,10));
  for(i=0;i<800;i++,k++){g=hsGun(x,k);if(g<t0)continue;h=hsOnce(g,x.ld);if(h>w){o.n=h;o.ng=g;break;}if(h>=(x.s||0)){o.s=h;o.sg=g;}if(!ad)break;}return o;}
/* ---- Hatırlatmalar: Skyking'in Hatırla sayfasının aynısı ---- */
const hsNow=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes());};
const hU=w=>new Date(w).toISOString(),hD=w=>hU(w).slice(0,10),hS=w=>hU(w).slice(11,16);
const RMR=['once','daily','weekly','monthly','m2','m3','m4','m6','lastdow','yearly'],RML=['0','d:1','d:2','d:3','d:4','d:5','d:6','d:7','d:10','d:14','d:15','d:20','d:30','d:45','m:1','m:2','m:3','m:4','m:6','m:12'];
const tn=(k,n)=>t(k).replace('{n}',n);
const rmRep=(r,d)=>/^m\d$/.test(r)?(L()===1&&r==='m2'?'كل شهرين':tn('h_ayb',r[1])):(r||'once')==='lastdow'?t('h_lastdow').replace('{g}',d?dayN(d):''):t('h_'+(r||'once'));
const rmLd=l=>{const[a,b]=String(l||'0').split(':');return !+b?t('h_on'):a==='m'?(+b===12?t('h_y1'):tn('h_m',b)):+b===7?t('h_w1'):+b===14?t('h_w2'):tn('h_d',b);};
/* eski kayıtlar (saatsiz): günü gelince görünür */
const rmDue=x=>{if(x.done||x.del)return 0;if(!x.s)return x.d<=today()&&!x.ak?1:0;const o=hsBul(x,hsNow());return o.s>(x.ak||0)?o.s:0;};
const rmDueL=()=>live(DB.tx,'rem').filter(rmDue);
const rmKal=d=>{const n=Math.round((Date.parse(d)-Date.parse(today()))/864e5);return n<0?tn('h_past',-n):n===0?t('today'):n===1?t('h_tm'):n<60?tn('h_ld',n):n<730?tn('h_lm',Math.floor(n/30.44)):tn('h_ly',Math.floor(n/365.25));};
const rowRem=x=>{const o=x.s?hsBul(x,hsNow()):0;return '<div class="row"><div class="m"><b dir="auto">⏰ '+esc(x.text)+'</b><span class="sm neg">'+(o&&o.sg?dayT(hD(o.sg))+' '+N(hS(o.sg)):dayT(x.d))+'</span>'+(x.nt?'<div class="sm mut" dir="auto" style="white-space:pre-wrap">'+esc(x.nt)+'</div>':'')+'</div><button class="btn s p" data-a="did" data-i="'+x.i+'">✓ '+t('h_seen')+'</button></div>';};
const rmPos=x=>{const o=x.s?hsBul(x,hsNow()):null;return{g:o?hD(o.ng||o.sg||hsGun(x,0)):x.d,h:o?o.n:0,on:o?!!o.n:x.d>=today()&&!x.ak};};
const rmCard=x=>{const p=rmPos(x),n=(Date.parse(p.g)-Date.parse(today()))/864e5;return '<div class="hk"><div class="gun n"><b>'+(+p.g.slice(8))+'</b><span>'+t('h_ay').split('|')[+p.g.slice(5,7)-1]+'</span><span>'+p.g.slice(0,4)+'</span></div><div class="g"><b dir="auto" style="display:block;overflow-wrap:anywhere">'+esc(x.text)+'</b>'+(x.nt?'<div class="sm mut" dir="auto" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.nt)+'</div>':'')+
 '<div class="pl"><span class="tag'+(p.on?(n<=7?' p':''):'')+'">'+(p.on||rmDue(x)?rmKal(p.g):'✓')+'</span> <span class="tag">'+esc(rmRep(x.rep,x.d))+'</span></div>'+(p.h?'<div class="sm" style="margin-top:5px">🔔 '+dayN(hD(p.h))+' '+N(dsh(hD(p.h))+' '+hS(p.h))+(x.ld&&x.ld!=='0'?' <span class="mut">('+rmLd(x.ld)+')</span>':'')+(x.em?' ✉️':'')+'</div>':'')+
 '<div class="bar" style="margin-top:8px"><button class="btn s" data-a="ed" data-i="'+x.i+'">'+t('edit')+'</button><button class="btn s r" data-a="del" data-i="'+x.i+'">'+t('del')+'</button></div></div></div>';};
let RMQ='',RMT=0;
const rmL=()=>{const q=fold(RMQ).split(/\s+/).filter(Boolean),A=live(DB.tx,'rem').filter(x=>!x.done).map(x=>[x,rmPos(x)]).sort((a,b)=>b[1].on-a[1].on||(a[1].h||Date.parse(a[1].g))-(b[1].h||Date.parse(b[1].g))).map(a=>a[0]),l=q.length?A.filter(x=>{const m=fold([x.text,x.nt,dsh(rmPos(x).g),rmRep(x.rep,x.d)].join(' '));return q.every(w=>m.includes(w));}):A,D=DB.tx.filter(x=>x.t==='rem'&&(x.del||x.done)&&!x.pz).sort((a,b)=>b.u-a.u).slice(0,40);
 return (l.length?l.map(rmCard).join(''):'<div class="empty">'+t(q.length?'h_nf':'none')+'</div>')+(D.length&&!q.length?'<button class="row" data-a="rmT" style="margin-top:8px"><b class="m mut">'+t('trash')+' ('+D.length+')</b><span>'+(RMT?'▾':(L()===2?'▸':'◂'))+'</span></button>'+(RMT?D.map(x=>'<div class="row"><div class="m"><b dir="auto">'+esc(x.text)+'</b><span class="sm mut">'+N(dsh(x.d))+'</span></div><button class="btn s" data-a="rmR" data-i="'+x.i+'">'+t('restore')+'</button><button class="btn s r" data-a="rmP" data-i="'+x.i+'" aria-label="'+t('del')+'">✕</button></div>').join(''):''):'');};
const rmV=()=>{const d=rmDueL(),n=live(DB.tx,'rem').filter(x=>!x.done).length;return (d.length?'<div class="card" style="border-color:#EBC9C5">'+d.map(rowRem).join('')+'</div>':'')+'<div class="card"><button class="btn p w" data-a="new" data-v="rem">'+I('plus')+t('newRem')+'</button>'+(n>3||RMQ?'<input id="rmQ" type="search" autocomplete="off" style="margin-top:10px" placeholder="'+t('search')+'" aria-label="'+t('search')+'" value="'+esc(RMQ)+'">':'')+'<h2 style="margin-top:14px">'+t('rems')+(n?' <span class="sm mut n">'+n+'</span>':'')+'</h2><div id="rmL">'+rmL()+'</div></div>';};
document.addEventListener('input',e=>{if(e.target.id==='rmQ'){RMQ=e.target.value;$('#rmL').innerHTML=rmL();}});
const rmSel=(k,l,o)=>'<div class="f"><label for="f_'+k+'">'+t(l)+'</label><select id="f_'+k+'" data-f="'+k+'">'+o.map(([v,n])=>'<option value="'+v+'"'+(String(F[k])===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>';
const rmTm=()=>{const l=[];for(let i=0;i<96;i++)l.push(p2(i>>2)+':'+p2(i%4*15));if(!l.includes(F.tm)){l.push(F.tm);l.sort();}return l.map(x=>[x,x]);};
const rmX=()=>({d:F.d||today(),tm:F.tm,rep:F.rep,ld:F.ld});
/* yazarken: haberin geleceği an, ve "ayın son Salısı" adı güne göre */
function rmLive(){const e=$('#rmP');if(!e)return;const x=rmX(),n=hsBul(Object.assign({s:0},x),hsNow()).n;e.innerHTML=n?'🔔 '+dayN(hD(n))+' '+N(dsh(hD(n))+' '+hS(n)):'';const o=$('#f_rep [value=lastdow]');if(o)o.textContent=rmRep('lastdow',x.d);}
/* kimden → kime: adres herkesin kendi anahtarına aittir */
let MLK='';const rmM=()=>{if(!API||DB.demo||RO)return'';if(MLK!==KEY||Date.now()-MLT>6e4)setTimeout(()=>{if(MLK!==KEY)ML=null;mailL();},0);if(MLK!==KEY||!ML||!ML.ok)return'';const m=ML.m||{},kv=(k,v,b)=>'<div class="kv"><span>'+t(k)+'</span><b class="n" style="overflow-wrap:anywhere;min-width:0">'+esc(v)+'</b>'+(b||'')+'</div>';
 const e=rmEm();return '<div class="io"><div class="f" style="margin:0"><span class="lb">'+t('h_em')+'</span><div class="seg">'+[[0,'h_no'],[1,'h_yes']].map(([v,n])=>'<button type="button" data-a="rmEm" data-v="'+v+'" class="'+(e===v?'on':'')+'">'+t(n)+'</button>').join('')+'</div></div>'+(e?'<div style="margin-top:10px">'+kv('h_from',ML.from)+(m.on&&!F.mE?kv('h_to',m.to,'<button type="button" class="btn s" data-a="rmE">'+t('edit')+'</button>'):'<label for="f_mt" class="sm">'+t('h_to')+'</label><input id="f_mt" data-f="mt" type="email" dir="ltr" autocapitalize="none" autocomplete="email" placeholder="name@gmail.com" value="'+esc(F.mt===undefined?m.to||'':F.mt)+'">')+'</div>':'')+'</div>';};
/* e-posta isteğe bağlı (em 1/0); hatırlatma programda her durumda görünür */
const rmOk=()=>MLK===KEY&&ML&&ML.ok,rmEm=()=>F.em!==undefined?+F.em:rmOk()&&(ML.m||{}).on?1:0;
const rmMd=()=>{const b=$('#rmM');if(b&&F&&F.ty==='rem'&&!b.contains(document.activeElement))b.innerHTML=rmM();};
/* yalnız adres yazıldıysa sunucuya gider */
async function rmMail(v){const m=(ML&&ML.m)||{};if(!v)return;if(m.on&&m.to===v.toLowerCase())return;for(let i=0;MLB&&i<40;i++)await new Promise(r=>setTimeout(r,250));mailS({to:v,h:m.h===undefined?8:m.h,on:1});}
const rmMv=()=>{const m=(ML&&ML.m)||{};return !rmOk()||!rmEm()||m.on&&!F.mE?'':String(F.mt===undefined?m.to||'':F.mt).trim();};
const HTF={ti:x=>x?'edit':'newRem',init:x=>{if(x)return{text:x.text,nt:x.nt||'',d:x.d,tm:x.tm||'12:00',rep:x.rep||'once',ld:x.ld||'0',em:x.em};const n=new Date().getHours()>=12;return{text:'',nt:'',d:n?shift(today(),1):today(),tm:'12:00',rep:'once',ld:'0'};},
 body:()=>{const l=RML.includes(F.ld)?RML:RML.concat(F.ld);return inp('text','h_kon')+'<div class="f"><label for="f_nt">'+t('h_need')+'</label><textarea id="f_nt" data-f="nt" rows="2">'+esc(F.nt||'')+'</textarea></div><div class="two">'+inp('d','h_real',{ty:'date'})+rmSel('tm','time',rmTm())+'</div><div class="two">'+rmSel('rep','h_rep',RMR.map(r=>[r,rmRep(r,F.d)]))+rmSel('ld','h_lead',l.map(v=>[v,rmLd(v)]))+'</div><div id="rmP" class="sm" style="font-weight:700;margin:2px 0 10px"></div><div id="rmM">'+rmM()+'</div>';},
 out:x=>{const o=Object.assign({},x||{i:uid(),t:'rem'},{text:(F.text||'').trim(),nt:(F.nt||'').trim()},rmX());if(rmOk()||F.em!==undefined)o.em=rmEm();if(!x||!x.s||['d','tm','rep','ld'].some(k=>x[k]!==o[k])){o.s=hsNow();delete o.ak;delete o.done;}return[o];},
 err:([o])=>{if(!o.text)return t('h_eT');const w=hsNow(),v=rmMv();if(o.rep==='once'&&o.s===w&&hsOnce(hsGun(o,0),o.ld)<=w)return t(hsGun(o,0)<=w?'h_e1':'h_e2');if(rmOk()&&rmEm()&&!v&&(F.mE||!(ML.m||{}).on))return t('h_eM');return v&&!/^[^\s,;@]+@[^\s,;@]+\.[^\s,;@]+$/.test(v)?t('em_bad'):'';}};
const HTA={rmEm:e=>{F.em=+e.v;$('#rmM').innerHTML=rmM();if(F.em&&$('#f_mt')&&!$('#f_mt').value)$('#f_mt').focus();},rmLt:()=>{RMZ=Date.now()+6e5;rmPop();},rmOp:()=>{RMZ=0;rmPop(1);},did:e=>{const x=rec(e.i),w=rmDue(x)||1;put([Object.assign({},x,{ak:w},(x.rep||'once')==='once'?{del:1}:{})]);},rmT:()=>{RMT=!RMT;$('#rmL').innerHTML=rmL();},rmE:()=>{F.mE=1;$('#rmM').innerHTML=rmM();$('#f_mt').focus();},
 rmR:e=>put([Object.assign({},rec(e.i),{del:0,done:0})]),rmP:(e,b)=>ask(b)&&put([Object.assign({},rec(e.i),{del:1,pz:1})],t('deleted'))};
/* Gelen hatırlatma hangi sayfada olursa olsun ekrana çıkar; "Gördüm" denene kadar 10 dakikada bir yeniden çıkar, üstteki kırmızı şerit hiç kalkmaz */
let RMZ=0,RMG='';const rmBand=()=>{const n=RO?0:rmDueL().length;return n?'<button class="rmb" data-a="rmOp">⏰ '+t('rems')+' <b class="n">'+n+'</b></button>':'';};
function rmPop(zor){if(RO)return;const l=$('#gate')||!KEY&&API&&!DB.demo?[]:rmDueL(),g=l.map(x=>x.i+rmDue(x)).join(),b=$('#rmBn');if(b){const h=rmBand();if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h;}}
 try{if(navigator.setAppBadge)(l.length?navigator.setAppBadge(l.length):navigator.clearAppBadge()).catch(()=>{});}catch(e){}
 let p=$('#rmPop');if(!l.length){RMG='';if(p)p.remove();return;}if(g.split(',').some(k=>!RMG.split(',').includes(k)))RMZ=0;
 const a=document.activeElement,yaz=!zor&&!p&&a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);if(Date.now()<RMZ||yaz){if(p&&!yaz)p.remove();return;}
 RMG=g;if(!p){p=document.createElement('div');p.id='rmPop';document.body.appendChild(p);}const k=g+LG;if(p.dataset.k===k)return;p.dataset.k=k;
 p.innerHTML='<div role="alertdialog" aria-label="'+t('rems')+'"><h1>⏰ '+t('rems')+'</h1><div class="l">'+l.map(rowRem).join('')+'</div><button class="btn w" data-a="rmLt">'+t('h_later')+'</button></div>';}
setInterval(()=>{if(!document.hidden&&typeof DB!=='undefined'&&DB)rmPop();},15e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)rmPop();});

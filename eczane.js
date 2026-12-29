'use strict';
/* Eczane: ilaç listesi, stok, son kullanma, barkod, sepetli satış, faturalı alış, iade, fire. app.js'den önce yüklenir; oradaki yardımcıları çağrı anında kullanır.
   Kayıtlar: item (ilaç), stok (açılış / sayım / fire), bret (depoya iade); op, buy ve ret içinde ln = ilaç satırları.
   op.ln [{i,q,u:'b'|'s',p,cu}]  buy.ln [{i,q,b,c,e}] (kutu, para x.cu)  ret.ln [{k,q}] (k = satıştaki satır, q şerit)  bret.ln [{i,q,u,c}]  */
const cmpE=(a,b)=>(a||'9999')<(b||'9999')?-1:(a||'9999')>(b||'9999')?1:0;
const uq=(l,un)=>l.u==='s'?+l.q:+l.q*un;
/* Stok ve maliyet: kayıtlar tarih sırasıyla işlenir. Satışta önce son kullanması yakın olan (ama geçmemiş) parti çıkar.
   Stok girilmeden satılan, sonra gelen ilk alıştan düşer; böylece maliyet kendiliğinden düzelir. */
function stk(tx){const ev=[],it={};let n=0;tx.forEach(x=>{if(x.t==='item'){it[x.i]=x;n++;}else if(!x.del&&(x.ln||x.t==='stok'))ev.push(x);});if(!n&&!ev.length)return null;
 const S={},cost={},L={},un=i=>Math.max(1,+(it[i]||{}).un||1),s=i=>S[i]||(S[i]={q:0,bt:[],bl:[],last:null});
 const addC=(id,k,cu,a)=>{(cost[id]=cost[id]||Z())[cu]+=a;const l=(L[id]=L[id]||{})[k]=L[id][k]||{q:0,c:Z(),e:''};l.c[cu]+=a;};
 const inn=(i,q,uc,cu,e,o)=>{const z=s(i);if(!(q>0))return;z.q+=q;if(uc>0||!z.last)z.last={uc,cu};
  while(z.bl.length&&q>0){const w=z.bl[0],m=Math.min(w.q,q);w.q-=m;q-=m;addC(w.id,w.k,cu,m*uc);if(e)L[w.id][w.k].e=e;if(w.q<=0)z.bl.shift();}
  if(q>0)z.bt.push({q,uc,cu,e:e||'',o});};
 const out=(i,q,d,id,k,pe)=>{const z=s(i),m=d.slice(0,7);L[id]=L[id]||{};L[id][k]=L[id][k]||{q:0,c:Z(),e:''};L[id][k].q=q;z.q-=q;
  const l=z.bt.filter(b=>b.q>0).sort((a,b)=>(pe!=null?(b.e===pe)-(a.e===pe):0)||(a.e&&a.e<m?1:0)-(b.e&&b.e<m?1:0)||cmpE(a.e,b.e));
  for(const b of l){if(q<=0)break;const g=Math.min(b.q,q);b.q-=g;q-=g;addC(id,k,b.cu,g*b.uc);if(!L[id][k].e)L[id][k].e=b.e;}
  if(z.bt.length>12)z.bt=z.bt.filter(b=>b.q>0);if(q>0)z.bl.push({id,k,q});};
 const RK={stok:0,buy:1,op:2,ret:3,bret:4};
 ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.cr||0)-(b.cr||0)||RK[a.t]-RK[b.t]);const by={},wait=[],lk=(o,r)=>o.ln[r.k]&&(!r.i||o.ln[r.k].i===r.i)?r.k:o.ln.findIndex(l=>l.i===r.i);
 const back=x=>{const o=by[x.ref];if(!o)return false;x.ln.forEach((r,k)=>{const j=lk(o,r),l=o.ln[j];if(!l)return;const c=(L[o.i]||{})[j]||{q:0,c:Z()},cu=c.c.USD>0?'USD':'IQD',uc=c.q>0?c.c[cu]/c.q:0;inn(l.i,+r.q,uc,cu,c.e,x.i);addC(x.i,k,cu,r.q*uc);});return true;};
 ev.forEach(x=>{if(x.t==='buy')x.ln.forEach(l=>s(l.i).tr=1);if(x.t==='stok')s(x.it).tr=1;/* tr = stoğu tutulan ilaç */
  if(x.t==='buy'){const T=x.ln.reduce((a,l)=>a+l.q*l.c,0),f=T>0?pv(x)[x.cu]/T:1;x.ln.forEach(l=>{const u=un(l.i),q=(+l.q+(+l.b||0))*u;inn(l.i,q,q>0?l.q*l.c*f/q:0,x.cu,l.e,x.i);});}
  else if(x.t==='op'){by[x.i]=x;x.ln.forEach((l,k)=>out(l.i,uq(l,un(l.i)),x.d,x.i,k));}
  else if(x.t==='ret'){if(!back(x))wait.push(x);}
  else if(x.t==='bret')x.ln.forEach((l,k)=>out(l.i,uq(l,un(l.i)),x.d,x.i,k,l.e));
  else if(x.t==='stok'){if(x.q>0){const z=s(x.it),lc=x.why==='open'?{uc:(+x.c||0)/un(x.it),cu:x.cu||'IQD'}:z.last||{uc:0,cu:'IQD'};inn(x.it,x.q,lc.uc,lc.cu,x.e,x.i);addC(x.i,0,lc.cu,x.q*lc.uc);}else if(x.q<0)out(x.it,-x.q,x.d,x.i,0,x.e);}});
 wait.forEach(back);
 /* stoğu olmayan satış: satış anındaki (l.co), yoksa karttaki alış fiyatı maliyettir */
 Object.keys(S).forEach(i=>S[i].bl.forEach(w=>{const o=by[w.id]||{},l=(o.ln||[])[w.k]||{},x=it[i]||{},c=+l.co||+x.co||0;if(o.t==='op'&&c>0&&w.q>0)addC(w.id,w.k,(+l.co?l.cc:x.cu)||'IQD',w.q*c/un(i));}));
 const val=Z();Object.values(S).forEach(z=>{z.bt=z.bt.filter(b=>b.q>0).sort((a,b)=>cmpE(a.e,b.e));z.bt.forEach(b=>val[b.cu]+=b.q*b.uc);});
 return{S,cost,L,val,un};}
/* hesaba katkısı: satılanın maliyeti, fire, depoya iade */
function phCalc(o,K,x,inR,acc){const k=K&&K.cost[x.i],c=k||Z();
 if(x.t==='op'&&x.ln&&inR(x.dd||x.d))CS.forEach(q=>{o.cost[q]+=c[q];o.prof[q]-=c[q];});
 if(x.t==='ret'&&x.ln&&inR(x.d))CS.forEach(q=>{o.cost[q]-=c[q];o.prof[q]+=c[q];});
 if(x.t==='stok'&&x.why!=='open'&&inR(x.d))CS.forEach(q=>{const a=x.q>0?-c[q]:c[q];o.waste[q]+=a;o.prof[q]-=a;});
 if(x.t==='bret'){const v=pv(x);CS.forEach(q=>{if(x.acc)acc[q]+=v[q];if(inR(x.d)){o.bret[q]+=v[q];o.prof[q]+=v[q]-(x.ln?c[q]:0);}});}}

/* ---------- küçük yardımcılar ---------- */
const itN=i=>(rec(i)||{}).name||'?',items=()=>live(DB.tx,'item').filter(x=>!x.hid);
const qTx=(q,un)=>'<span class="q">'+qT0(q,un)+'</span>',qT0=(q,un)=>{const s=q<0?'-':'';q=Math.abs(q);const b=un>1?Math.floor(q/un):q,r=un>1?R(q-b*un,'USD'):0;return((b||!r)?N(s+b.toLocaleString('en-US'))+' '+t('k_box'):'')+(b&&r?' + ':'')+(r?N((b?'':s)+r)+' '+t('k_strip'):'');};
const qPl=(q,un)=>qTx(q,un).replace(/<[^>]*>/g,'');
const eTx=e=>e?e.slice(5,7)+'/'+e.slice(0,4):'';
const eIn=v=>{const d=lat(v).replace(/\D/g,'');if(!d)return'';const m=+d.slice(0,2),y=d.slice(2);if(d.length!==4&&d.length!==6||m<1||m>12)return null;return(y.length===2?'20'+y:y)+'-'+p2(m);};
const eFmt=v=>{const d=lat(v).replace(/\D/g,'').slice(0,6);return d.length>2?d.slice(0,2)+'/'+d.slice(2):d;};
const monA=(d,n)=>shift(d.slice(0,7)+'-01',n*30.5|0).slice(0,7);
const eCl=e=>!e?'':e<today().slice(0,7)?'d':e<=monA(today(),3)?'d':e<=monA(today(),6)?'p':'';
const nbc=c=>lat(c).trim().replace(/^0+(?=\d{8,})/,'').toLowerCase();
/* GS1 karekodu: 01 barkod, 17 son kullanma */
function scanP(c){c=lat(c).trim().replace(/^\][A-Za-z]\d/,'').replace(/^[\x1d\x1e\u00e8]+/,'');/* gerçek ilaç karekodu görünmez bir ayırıcıyla başlar */let r={bc:c,e:''},s=c.replace(/[()]/g,'');if(!/^01\d{14}/.test(s)||s.length<17)return r;r.bc=s.slice(2,16);s=s.slice(16);while(s){const a=s.slice(0,2);if(a==='17'){r.e='20'+s.slice(2,4)+'-'+s.slice(4,6);s=s.slice(8);}else if(a==='11'||a==='15'||a==='13')s=s.slice(8);else{const g=s.indexOf('\x1d');if(g<0)break;s=s.slice(g+1);}}return r;}
const byBc=c=>{const n=nbc(c);return n&&items().find(x=>x.bc&&nbc(x.bc)===n);};
function findI(q,n){const w=fold(q).split(' ').filter(Boolean),a=[],b=[];if(!w.length)return[];const f=nbc(q);for(const x of items()){const s=fold(x.name+' '+(x.sci||''));if(x.bc&&f.length>3&&nbc(x.bc).includes(f)||w.every(k=>s.includes(k)))(fold(x.name).startsWith(w[0])?a:b).push(x);}return a.concat(b).slice(0,n||8);}
const lnT=x=>{const l=(x.ln||[]).map(l=>itN(l.i)+(+l.q!==1?' ×'+l.q:''));return l.slice(0,3).join('، ')+(l.length>3?' +'+(l.length-3):'');};
/* satılacak miktarın alış tutarı: önce stoktaki partiler, kalanı karttaki alış fiyatı */
function csOf(i,q,co,cc){const o=Z(),x=rec(i)||{},z=PK&&PK.S[i],m=today().slice(0,7);if(z)z.bt.slice().sort((a,b)=>(a.e&&a.e<m?1:0)-(b.e&&b.e<m?1:0)||cmpE(a.e,b.e)).forEach(b=>{const g=Math.min(b.q,q);if(g>0){q-=g;o[b.cu]+=g*b.uc;}});const c=+co||+x.co||0;if(q>0&&c>0)o[(+co?cc:x.cu)||'IQD']+=q*c/itUn(i);CS.forEach(c=>o[c]=R(o[c],c));return o;}
const trk=i=>!!(PK&&PK.S[i]&&PK.S[i].tr);
/* en çok satılanlar başta: satışta yazmadan dokunup seçmek için */
const topC=()=>{const u={};live(DB.tx,'op').forEach(x=>(x.ln||[]).forEach(l=>u[l.i]=(u[l.i]||0)+1));return items().sort((a,b)=>(u[b.i]||0)-(u[a.i]||0)||(b.cr||0)-(a.cr||0)).slice(0,24);};
const spOf=(x,u)=>u==='s'?+x.ss||R((+x.sp||0)/Math.max(1,+x.un||1),x.cu||'IQD'):+x.sp||0;
const nIn=(k,i,l,v,o)=>'<label><span>'+t(l)+'</span><input class="num" inputmode="'+(o==='e'?'numeric':'decimal')+'" data-l="'+i+':'+k+'"'+(o==='e'?' data-e="1" placeholder="MM/YY"':'')+' value="'+esc(v==null?'':v)+'"></label>';
/* ---------- sepet (satış, alış, depoya iade) ---------- */
let PK=null;/* bu kayıt sayılmadan stok */
const pkGet=()=>{PK=stk(DB.tx.filter(x=>x.i!==F.id&&!(F.ty==='op'&&x.t==='ret'&&x.ref===F.id)));};
const pkQ=i=>PK&&PK.S[i]?PK.S[i].q:0,itUn=i=>Math.max(1,+(rec(i)||{}).un||1);
const pkOk=(i,no)=>PK&&PK.S[i]?PK.S[i].bt.reduce((a,b)=>a+(b.e&&b.e<today().slice(0,7)?0:b.q),0):0;
const mdSeg=()=>seg('md',[['l',t('k_byL')],['t',t('k_byT')]]);
const cSum=()=>{const o=Z();(F.ln||[]).forEach(l=>{const q=nOf(l.q);if(F.ty==='op')o[l.cu||'IQD']+=q*nOf(l.p);else o[F.cu]+=q*nOf(l.c);});CS.forEach(c=>o[c]=R(o[c],c));return o;};
function cart(){pkGet();const ph=F.ty;return '<div class="f fnd"><div class="fr"><input id="iq" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+t('k_find')+'" aria-label="'+t('k_find')+'"><button type="button" class="btn" data-a="cam" aria-label="'+t('k_cam')+'">'+CAM+'</button></div><div id="iqr"></div></div>'+(ph==='op'?(l=>l.length?'<div class="f" id="iqc"><div class="chips">'+l.map(x=>'<button type="button" data-a="lAdd" data-i="'+x.i+'" class="'+((F.ln||[]).some(l=>l.i===x.i)?'on':'')+'"><b>'+esc(x.name)+'</b><small>'+(+x.sp?plain(+x.sp,x.cu||'IQD'):'')+'</small></button>').join('')+'</div></div>':'')(topC()):'')+
 '<div id="cl">'+(F.ln||[]).map((l,i)=>{const x=rec(l.i)||{},un=itUn(l.i);return '<div class="cl"><div class="ph"><b>'+esc(x.name||'?')+'</b><button type="button" class="btn s r" data-a="lDel" data-i="'+i+'" aria-label="'+t('del')+'">'+I('x')+'</button></div><div class="sm mut" data-ls="'+i+'"></div>'+
  (un>1&&ph!=='buy'?'<div class="seg sg">'+['b','s'].map(u=>'<button type="button" data-a="lU" data-i="'+i+'" data-v="'+u+'" class="'+(l.u===u?'on':'')+'">'+t(u==='b'?'k_box':'k_strip')+'</button>').join('')+'</div>':'')+
  (ph==='op'?'<div class="cg"><div class="qt"><button type="button" class="btn" data-a="lQ" data-i="'+i+'" data-v="-1">−</button><input class="num" inputmode="decimal" data-l="'+i+':q" aria-label="'+t('k_qty')+'" value="'+esc(l.q)+'"><button type="button" class="btn" data-a="lQ" data-i="'+i+'" data-v="1">+</button></div>'+nIn('p',i,l.cu==='USD'?'k_slU':'k_slI',l.p)+'</div>':
   '<div class="cg3">'+nIn('q',i,ph==='buy'?'k_box':'k_qty',l.q)+(ph==='buy'?nIn('b',i,'k_bonus',l.b):'')+nIn('c',i,'k_cst',l.c)+(ph==='buy'?nIn('e',i,'k_skt',l.e,'e')+nIn('sp',i,'k_sp',l.sp):'')+'</div>')+'</div>';}).join('')+'</div>'+
 (ph==='op'?'<div class="f"><span class="lb">'+t('k_disc')+'</span><div class="tw">'+CS.map(c=>'<label><span>'+t(c==='USD'?'usd':'iqd')+'</span><input class="num" inputmode="decimal" data-num="1" data-f="d'+c+'" value="'+esc(F['d'+c]||'')+'"></label>').join('')+'</div></div>':ph==='buy'?'<div class="f"><label>'+t('k_disc')+'<input class="num" inputmode="decimal" data-num="1" data-f="dA" value="'+esc(F.dA||'')+'"></label></div>':'')+'<div class="io tot" id="ct"></div>';}
/* satırlardan toplam: ekranı yeniden çizmeden */
function cartLive(){if(!F||!F.ln||F.md!=='l')return;const s=cSum(),v=Z();CS.forEach(c=>v[c]=R(s[c]-(F.ty==='op'?nOf(F['d'+c]):c===F.cu?nOf(F.dA):0),c));CS.forEach(c=>F['t'+c]=gN(v[c]||''));
 if(F.ty==='op'&&!F.rows&&!F.gt)CS.forEach(c=>{F['a'+c]=v[c]>0?gN(v[c]):'';const e=$('.sheet [data-f="a'+c+'"]');if(e&&e.value!==F['a'+c])e.value=F['a'+c];});
 const lc=F.ty==='op'?F.ln.map(l=>csOf(l.i,uq({q:nOf(l.q),u:l.u||'b'},itUn(l.i)),l.co,l.cc)):[],tc=Z();lc.forEach(o=>CS.forEach(c=>tc[c]+=o[c]));const tk=Z();CS.forEach(c=>tk[c]=R(v[c]-tc[c],c));
 const e=$('#ct');if(e)e.innerHTML='<div class="kv"><b>'+t('k_tot')+'</b><b>'+(F.ty==='op'?M2(v):M(v[F.cu],F.cu))+'</b></div>'+(has(tc)?'<div class="kv"><span>'+t('k_cst')+'</span><b>'+M2(tc)+'</b></div><div class="kv"><b>'+t('profit')+'</b><b>'+M2(tk,x=>x<0?'neg':'pos')+'</b></div>':'');
 const need={};F.ln.forEach(l=>{need[l.i]=(need[l.i]||0)+uq({q:nOf(l.q),u:l.u||'b'},itUn(l.i));});
 document.querySelectorAll('[data-ls]').forEach(e=>{const l=F.ln[+e.dataset.ls];if(!l)return;const un=itUn(l.i),q=pkQ(l.i),bt=PK&&PK.S[l.i]?PK.S[l.i].bt:[],b=bt.find(b=>!(b.e&&b.e<today().slice(0,7)))||bt[0];
  const sum=nOf(l.q)*nOf(F.ty==='op'?l.p:l.c),cu=F.ty==='op'?l.cu||'IQD':F.cu;
  const tr=trk(l.i),co=F.ty==='op'?lc[+e.dataset.ls]:Z(),pf=R(sum-co[cu],cu);e.innerHTML=(tr?t('k_stk')+': '+qTx(q,un):'')+(F.ty!=='buy'&&b&&b.e?' · '+N(eTx(b.e)):'')+(tr?' · ':'')+'<b class="n">'+plain(sum,cu)+'</b>'+(has(co)?'<div class="pfl"><span>'+t('k_cst')+' <b>'+M2(co)+'</b></span>'+(co[oth(cu)]?'':'<span>'+t('profit')+' <b>'+M(pf,cu,pf<0?'neg':'pos')+'</b></span>')+'</div>':'')+(tr&&F.ty!=='buy'&&need[l.i]>(F.ty==='op'?pkOk(l.i):q)?' <span class="tag d">'+t(need[l.i]>q?'k_nost':'k_expd')+'</span>':'');});}
function addI(i,e){const x=rec(i);if(!x)return;F.ln=F.ln||[];const ty=F.ty;let l=F.ln.find(l=>l.i===i&&(ty!=='buy'||!e||!l.e||l.e===eTx(e)));
 if(l&&ty!=='buy')l.q=gN(nOf(l.q)+1);else if(!l||ty==='buy'&&e&&l.e){const k=PK&&PK.S[i],un=itUn(i);l={i,q:1,u:'b'};if(ty==='op'){l.cu=x.cu||'IQD';l.p=gN(spOf(x,'b')||'');if(+x.co){l.co=+x.co;l.cc=x.cu||'IQD';}}else{l.c=k&&k.last&&k.last.cu===F.cu&&k.last.uc>0?gN(R(k.last.uc*un,F.cu)):+x.co&&(x.cu||'IQD')===F.cu?gN(x.co):'';if(ty==='buy'){l.b='';l.e=e?eTx(e):'';l.sp=gN(x.sp||'');}else l.e=k&&k.bt[0]?k.bt[0].e:'';}F.ln.push(l);}else if(l&&e&&!l.e)l.e=eTx(e);
 F.rd=1;drawF();const b=$('.sheet>div'),c=document.querySelectorAll('.cl');if(b&&c.length&&F.ln[F.ln.length-1]===l&&c.length>2)c[c.length-1].scrollIntoView({block:'nearest'});if(matchMedia('(pointer:fine)').matches&&$('#iq'))$('#iq').focus();}
/* arama kutusu: ad, etken madde ya da barkod; Enter = okuyucu */
function iqShow(){const e=$('#iq'),b=$('#iqr');if(!e||!b)return;const q=e.value.trim(),cc=$('#iqc');if(cc)cc.style.display=q?'none':'';if(!q){b.innerHTML='';return;}const l=findI(q);b.innerHTML='<div class="sg2">'+l.map(x=>'<button type="button" data-a="lAdd" data-i="'+x.i+'"><b>'+esc(x.name)+'</b><span class="sm mut">'+(x.sci?esc(x.sci)+' · ':'')+plain(+x.sp||0,x.cu||'IQD')+(trk(x.i)?' · '+t('k_stk')+' '+qTx(pkQ(x.i),itUn(x.i)):'')+'</span></button>').join('')+(F.ty==='bret'?'':'<button type="button" class="nw" data-a="lNew">+ '+t('k_new')+': '+esc(q)+'</button>')+'</div>';}
/* okunan barkod: bilinen eklenir, bilinmeyen için yeni ilaç penceresi açılır */
function scanned(code,quiet){const z=scanP(code),x=byBc(z.bc);if(F&&F.ln&&F.md==='l'){if(x){addI(x.i,z.e);return x.name;}if(!quiet&&F.ty!=='bret')newI({bc:z.bc,e:z.e?eTx(z.e):''});return'';}return x?x.name:'';}
/* formun üstünde yeni ilaç: alttaki form olduğu gibi bekler, kaydedince ilaç sepete girer */
let FK=null;
function newI(pre){FK=F;const k=F;show(()=>openF('item',null,'',pre));FK=k;}
const phKeep=(ty,id)=>{if(FK&&FK.ty===ty&&(FK.id||null)===(id||null)){const f=FK;FK=null;return f;}return null;};

/* ---------- formlar ---------- */
const lnOk=()=>(F.ln||[]).filter(l=>nOf(l.q)>0||nOf(l.b)>0);
const PHF={
op:{init:x=>x?{md:x.ln?'l':'t',ln:(x.ln||[]).map(l=>({i:l.i,q:gN(l.q),u:l.u,p:gN(l.p),cu:l.cu,co:l.co,cc:l.cc})),dUSD:gN((x.dc||{}).USD||''),dIQD:gN((x.dc||{}).IQD||'')}:{md:'l',ln:[],dUSD:'',dIQD:''},
 body:()=>mdSeg()+(F.md==='l'?cart():two('price')),
 out:o=>{if(F.md==='l'){o.ln=lnOk().map(l=>{const w={i:l.i,q:nOf(l.q),u:l.u||'b',p:nOf(l.p),cu:l.cu||'IQD'};if(+l.co){w.co=+l.co;w.cc=l.cc||'IQD';}return w;});o.dc={USD:nOf(F.dUSD),IQD:nOf(F.dIQD)};}else{delete o.ln;delete o.dc;}}},
buy:{init:x=>x?{md:x.ln&&isPh()?'l':'t',cu:x.ln?x.cu:'IQD',no:x.no||'',dA:gN(x.dc||''),ln:(x.ln||[]).map(l=>({i:l.i,q:gN(l.q||''),b:gN(l.b||''),c:gN(l.c||''),e:eTx(l.e),sp:gN((rec(l.i)||{}).sp||'')}))}:{md:isPh()?'l':'t',cu:'IQD',no:'',dA:'',ln:[]},
 body:()=>(isPh()?mdSeg():'')+(F.md==='l'?seg('cu',curO())+cart():''),
 out:(o,l)=>{o.no=F.no||'';if(F.md!=='l'){delete o.ln;delete o.dc;return;}o.cu=F.cu;o.amt=o.pr[F.cu];o.dc=nOf(F.dA);o.ln=lnOk().map(l=>({i:l.i,q:nOf(l.q),b:nOf(l.b),c:nOf(l.c),e:eIn(l.e)||''}));
  /* satış fiyatı alışta değiştiyse ilacın kartı da değişir */
  lnOk().forEach(w=>{const x=rec(w.i);if(x&&nOf(w.sp)>0&&nOf(w.sp)!==+x.sp&&!l.some(y=>y.i===x.i))l.push(Object.assign({},x,{sp:nOf(w.sp)}));});}},
err:l=>{const o=l[0];if(F.md!=='l')return'';if(!lnOk().length)return t('k_eItem');if(F.ty==='buy'&&F.ln.some(w=>w.e&&!eIn(w.e)))return t('k_eExp');if(F.ty==='op'&&CS.some(c=>nOf(F['d'+c])>cSum()[c])||F.ty==='buy'&&nOf(F.dA)>cSum()[F.cu])return t('k_eDisc');return'';}
};
const buyL=i=>live(DB.tx,'buy').some(x=>(x.ln||[]).some(l=>l.i===i)),opnL=i=>live(DB.tx,'stok').filter(x=>x.it===i&&x.why==='open'),coOf=x=>+x.co||(a=>a&&(a.cu||'IQD')===(x.cu||'IQD')?+a.c||0:0)(opnL(x.i)[0]);
/* ilaç ve fiyat listesi: satır satır ad, alış, satış, istenirse adet */
const bkR=()=>({id:uid(),n:'',c:'',s:'',q:''}),bkRow=(r,i)=>'<div class="bkr"><input data-bk="'+i+':n" autocomplete="off" placeholder="'+t('k_im')+'" aria-label="'+t('k_im')+'" value="'+esc(r.n)+'"><div class="cg3">'+[['c','k_cst'],['s','k_slp'],['q','k_qty']].map(([k,l])=>'<label><span>'+t(l)+'</span><input class="num" inputmode="decimal" data-bk="'+i+':'+k+'" value="'+esc(r[k])+'"></label>').join('')+'</div></div>';
const PHFORMS={
bulk:{ti:()=>'k_bulk',init:()=>({cu:'IQD',bl:[bkR(),bkR(),bkR()],d:today()}),body:()=>seg('cu',curO())+'<div id="bkL" class="cl0">'+F.bl.map(bkRow).join('')+'</div><button type="button" class="btn w" data-a="bkA" style="margin-bottom:12px">+ '+t('k_row')+'</button>',
 out:()=>F.bl.filter(r=>r.n.trim()).flatMap(r=>{const o={i:r.id,t:'item',d:today(),name:r.n.trim(),sci:'',bc:'',un:1,cu:F.cu,co:nOf(r.c),sp:nOf(r.s),ss:0,mn:0,raf:''},q=nOf(r.q);return q>0?[o,{i:r.id+'o',t:'stok',it:r.id,why:'open',q,c:nOf(r.c),cu:F.cu,e:'',d:today()}]:[o];}),
 err:l=>{const a=l.filter(x=>x.t==='item'),s={};if(!a.length)return t('eName');items().forEach(x=>s[nrm(x.name)]=1);for(const x of a){const n=nrm(x.name);if(s[n])return t('eDup')+' '+x.name;s[n]=1;}return'';}},
item:{ti:x=>x?'edit':'k_new',init:(x,a)=>x?{name:x.name,sci:x.sci||'',bc:x.bc||'',un:x.un||1,cu:x.cu||'IQD',sp:gN(x.sp||''),co:gN(coOf(x)||''),co0:coOf(x),ss:gN(x.ss||''),mn:x.mn||'',raf:x.raf||''}:{co:'',name:'',sci:'',bc:'',un:1,cu:'IQD',sp:'',ss:'',mn:'',raf:'',q0:'',e:'',nid:uid()},
 body:()=>{return inp('name','k_item')+'<div class="f"><label for="f_bc">'+t('k_bc')+'</label><div class="fr"><input id="f_bc" data-f="bc" dir="ltr" autocomplete="off" value="'+esc(F.bc||'')+'"><button type="button" class="btn" data-a="cam" aria-label="'+t('k_cam')+'">'+CAM+'</button></div></div>'+inp('sci','k_sci')+seg('cu',curO())+'<div class="two2">'+(F.id&&buyL(F.id)?'':inp('co','k_cst',{num:1}))+inp('sp','k_sp',{num:1})+'</div><div class="two2">'+inp('un','k_un',{num:1})+inp('ss','k_ss',{num:1})+'</div><div class="two2">'+inp('mn','k_mn',{num:1})+inp('raf','k_raf')+'</div>'+
  (F.id||FK?'':'<div class="card"><h2>'+t('k_opst')+'</h2><div class="two2">'+inp('q0','k_box',{num:1})+'<div class="f"><label for="f_e">'+t('k_skt')+'</label><input id="f_e" class="num" inputmode="numeric" data-f="e" data-e="1" placeholder="MM/YY" value="'+esc(F.e||'')+'"></div></div>'+'</div>');},
 out:x=>{const o=Object.assign({},x||{i:F.nid,t:'item',d:today()},{name:(F.name||'').trim(),sci:(F.sci||'').trim(),bc:lat(F.bc||'').trim(),un:Math.max(1,Math.round(nOf(F.un))||1),cu:F.cu,sp:nOf(F.sp),co:nOf(F.co),ss:nOf(F.ss),mn:nOf(F.mn),raf:F.raf||''}),l=[o];if(!x&&!FK&&nOf(F.q0)>0)l.push({i:F.nid+'o',t:'stok',it:o.i,why:'open',q:nOf(F.q0)*o.un,c:nOf(F.co),cu:F.cu,e:eIn(F.e)||'',d:today()});/* alış fiyatı düzeltilince açılış stokunun maliyeti de düzelir */if(x&&!buyL(x.i)&&nOf(F.co)!==F.co0){const a=opnL(x.i);if(a.length===1)l.push(Object.assign({},a[0],{c:nOf(F.co),cu:F.cu}));}return l;},
 err:([o])=>{if(!o.name)return t('eName');const a=items().find(y=>y.i!==o.i&&nrm(y.name)===nrm(o.name));if(a)return t('eDup');const b=o.bc&&byBc(o.bc);if(b&&b.i!==o.i)return t('k_eBc')+b.name;return !F.id&&F.e&&!eIn(F.e)?t('k_eExp'):'';}},
/* stok: açılış, sayım, fire */
stok:{ti:x=>x?'edit':'k_sayim',init:(x,a)=>{const it=x?x.it:a,un=itUn(it);return x?{it,why:x.why==='dmg'||x.why==='exp'||x.why==='open'?x.why:'cnt',q:gN(Math.abs(x.q)/un),u:'b',qs:'',c:gN(x.c||''),cu:x.cu||'IQD',e:eTx(x.e),eb:x.e||'',d:x.d,note:x.note||'',nid:x.i,ed:x.q}:{it,why:'cnt',q:'',u:'b',qs:'',c:'',cu:'IQD',e:'',eb:null,d:today(),note:'',nid:uid()};},
 body:()=>{pkGet();const un=itUn(F.it),z=PK&&PK.S[F.it],bt=z?z.bt:[];if(F.eb===null&&(F.why==='exp'||F.why==='dmg')&&bt[0])F.eb=bt[0].e;return '<div class="io"><b>'+esc(itN(F.it))+'</b><div>'+t('k_stk')+': '+qTx(pkQ(F.it),un)+'</div></div>'+(F.id&&F.why==='cnt'?'':seg('why',[['cnt',t('k_cnt')],['exp',t('k_expd')],['dmg',t('k_dmg')],['open',t('k_opst')]]).replace('class="seg"','class="seg wr"'))+
  '<div class="'+(un>1?'two2':'')+'">'+inp('q',F.why==='cnt'?'k_cnow':'k_box',{num:1})+(un>1?inp('qs','k_strip',{num:1}):'')+'</div>'+
  (F.why==='open'?seg('cu',curO())+'<div class="two2">'+inp('c','k_cst',{num:1})+'<div class="f"><label for="f_e">'+t('k_skt')+'</label><input id="f_e" class="num" inputmode="numeric" data-f="e" data-e="1" placeholder="MM/YY" value="'+esc(F.e||'')+'"></div></div>':'')+
  ((F.why==='exp'||F.why==='dmg')&&bt.length?'<div class="f"><span class="lb">'+t('k_bt')+'</span><div class="chips">'+bt.map(b=>'<button type="button" data-seg="eb" data-v="'+b.e+'" class="'+(F.eb===b.e?'on':'')+'"><b>'+(b.e?N(eTx(b.e)):'—')+'</b><small>'+qTx(b.q,un)+'</small></button>').join('')+'</div></div>':'')+inp('note','note')+inp('d','date',{ty:'date'});},
 out:x=>{const un=itUn(F.it),n=nOf(F.q)*un+nOf(F.qs),w=F.why;let q=w==='open'?n:-n;if(w==='cnt'){const z=stk(DB.tx.filter(y=>y.i!==F.id&&(!x||y.t==='item'||y.d<x.d||y.d===x.d&&(y.cr||0)<x.cr)));q=n-(z&&z.S[F.it]?z.S[F.it].q:0);}
  const o=Object.assign({},x||{i:F.nid,t:'stok'},{it:F.it,why:w,q,e:w==='open'?eIn(F.e)||'':w==='cnt'?'':F.eb||'',note:F.note||'',d:F.d||today()});if(w==='open'){o.c=nOf(F.c);o.cu=F.cu;}else{delete o.c;delete o.cu;}return[o];},
 err:([o])=>F.q===''&&F.qs===''?t('k_eQty'):!o.q?t('k_eSame'):F.why==='open'&&F.e&&!eIn(F.e)?t('k_eExp'):(F.why==='exp'||F.why==='dmg')&&-o.q>pkQ(F.it)?t('k_nost'):''},
/* depoya iade: borçtan düşer; geçmiş ilaçlar için */
bret:{ti:x=>x?'edit':'k_bret',init:(x,a)=>({acc:x?x.acc:a,md:x&&!x.ln?'t':'l',cu:x?x.cu:'IQD',ln:x&&x.ln?x.ln.map(l=>({i:l.i,q:gN(l.q),u:l.u,c:gN(l.c),e:l.e})):[],...(x?twoIn(pv(x)):{}),desc:x?x.desc:'',d:x?x.d:today(),nid:uid()}),
 body:()=>'<div class="io"><b>'+esc(accN(F.acc))+'</b></div>'+mdSeg()+(F.md==='l'?seg('cu',curO())+cart():two('amt'))+inp('desc','note')+inp('d','date',{ty:'date'}),
 out:x=>{const v=twoOut(),o=Object.assign({},x||{i:F.nid,t:'bret'},{acc:F.acc,pr:v,cur:main(v),amt:v[main(v)],desc:F.desc||'',d:F.d||today()});if(F.md==='l'){o.cu=F.cu;o.ln=lnOk().map(l=>({i:l.i,q:nOf(l.q),u:l.u||'b',c:nOf(l.c),e:l.e||''}));}else{delete o.ln;}return[o];},
 err:l=>PHF.err(l)||(F.md!=='l'&&!has(pv(l[0]))?t('eAmt'):'')}
};
/* müşteri iadesi: satıştaki satırlardan seçilir, para kendiliğinden yazılır */
const retMax=(o,k,no)=>{const l=o.ln[k],un=itUn(l.i);return uq(l,un)-live(kids(o.i),'ret').filter(r=>r.i!==no).reduce((a,r)=>a+(r.ln||[]).filter(z=>z.k===k).reduce((b,z)=>b+ +z.q,0),0);};
const retBody=o=>o.ln?'<div class="f"><span class="lb">'+t('k_items')+'</span>'+o.ln.map((l,k)=>{const un=itUn(l.i),m=retMax(o,k,F.id);return '<div class="cl"><div class="ph"><b>'+esc(itN(l.i))+'</b><span class="sm mut">'+qTx(m,un)+'</span></div>'+(m>0?'<div class="cg3">'+(un>1?nIn('rb',k,'k_box',(F.rl[k]||{}).b):'')+nIn('rs',k,un>1?'k_strip':'k_box',(F.rl[k]||{}).s)+'</div>':'')+'</div>';}).join('')+'</div>':'';
const retQ=(o,k)=>{const r=F.rl[k]||{};return nOf(r.b)*itUn(o.ln[k].i)+nOf(r.s);};
function retLive(){const o=rec(F.ref);if(!o||!o.ln||F.gt)return;const v=Z(),s=Z();o.ln.forEach((l,k)=>{const un=itUn(l.i),c=l.cu||'IQD',a=l.q*l.p;s[c]+=a;v[c]+=uq(l,un)>0?a*retQ(o,k)/uq(l,un):0;});CS.forEach(c=>{const f=s[c]>0?pv(o)[c]/s[c]:0;F['a'+c]=v[c]>0?gN(R(v[c]*f,c)):'';const e=$('.sheet [data-f="a'+c+'"]');if(e)e.value=F['a'+c];});}
const retErr=(o,z)=>o.ln&&(z.ln||[]).some(r=>r.q>retMax(o,r.k,z.i))?t('k_eRetQ'):'';

/* ---------- stok sayfası ---------- */
const CAM='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M12 8v8M16 8v8"/></svg>';
const stList=K=>items().map(x=>{const z=K&&K.S[x.i]||{q:0,bt:[]};return{x,z,un:Math.max(1,+x.un||1),e:(z.bt.find(b=>b.e)||{}).e||''};});
const isLow=r=>r.x.mn>0&&r.z.q>0&&r.z.q<=r.x.mn*r.un,isNear=r=>r.z.q>0&&r.e&&r.e<=monA(today(),3);
const isOut=r=>r.z.tr&&r.z.q<=0&&(r.x.mn>0||r.z.q<0||r.z.last);
/* şu anki alış fiyatı (kutu): stoktaki ilk parti, yoksa kart */
const coNow=(x,z,un)=>{const b=(z.bt||[])[0]||(z.last&&z.last.uc?z.last:0);return b&&b.uc?[R(b.uc*un,b.cu),b.cu]:+x.co?[+x.co,x.cu||'IQD']:0;};
function stkL(){const K=stk(DB.tx),q=S.sq||'',tb=S.stb||'all';let l=stList(K);if(q){const f=new Set(findI(q,300).map(x=>x.i));l=l.filter(r=>f.has(r.x.i));}if(tb==='low')l=l.filter(isLow);if(tb==='near')l=l.filter(isNear);if(tb==='out')l=l.filter(isOut);
 l.sort((a,b)=>tb==='near'?cmpE(a.e,b.e):a.x.name.localeCompare(b.x.name));const n=l.length;
 return(l.slice(0,150).map(r=>'<div class="op '+(r.z.tr&&r.z.q<=0||isNear(r)?'d':isLow(r)?'p':'')+'"><button class="row" data-a="it" data-i="'+r.x.i+'"><div class="m"><b>'+esc(r.x.name)+'</b><span class="sm mut">'+[r.x.sci,r.x.raf].filter(Boolean).map(esc).join(' · ')+'</span><div>'+(!r.z.tr?'':r.z.q<=0?'<span class="tag d">'+(r.z.q<0?qTx(r.z.q,r.un):t('k_out'))+'</span>':'<span class="tag'+(isLow(r)?' p':'')+'">'+qTx(r.z.q,r.un)+'</span>')+(r.e&&r.z.q>0?' <span class="tag '+(eCl(r.e)||'g')+'">'+N(eTx(r.e))+'</span>':'')+'</div></div><div class="e">'+(+r.x.sp?M(+r.x.sp,r.x.cu||'IQD'):'')+(a=>a?'<span class="sm mut">'+t('k_cst')+' '+M(a[0],a[1])+'</span>':'')(coNow(r.x,r.z,r.un))+'</div></button></div>').join('')||'<div class="empty">'+t('none')+'</div>')+(n>150?'<div class="empty">+ '+N(n-150)+'</div>':'');}
function stkV(){const K=stk(DB.tx);return '<button class="btn p w ro-h" data-a="new" data-v="bulk" style="margin-bottom:10px">'+I('ops')+t('k_bulk')+'</button><div class="act a2"><button class="btn p" data-a="new" data-v="item">'+I('plus')+t('k_new')+'</button><button class="btn p" data-a="new" data-v="buy">'+I('pill')+t('buyT')+'</button></div><div class="card"><div class="kv"><span>'+t('k_val')+'</span><b>'+MB(K?K.val:Z())+'</b></div></div><div class="f"><div class="fr"><input id="sq" type="search" placeholder="'+t('k_find')+'" aria-label="'+t('k_find')+'" value="'+esc(S.sq||'')+'"><button type="button" class="btn ro-h" data-a="cam" aria-label="'+t('k_cam')+'">'+CAM+'</button></div></div><div class="seg" style="margin-bottom:10px;overflow:auto">'+[['all','all'],['low','k_low'],['near','k_near'],['out','k_out']].map(([k,n])=>'<button data-a="stb" data-v="'+k+'" class="'+((S.stb||'all')===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div><div id="sl">'+stkL()+'</div>';}
const phAl=()=>{const l=stList(stk(DB.tx)),a=[['near',l.filter(isNear).length,'k_near'],['low',l.filter(isLow).length,'k_low'],['out',l.filter(isOut).length,'k_out']].filter(x=>x[1]);return a.length?'<div class="als">'+a.map(([k,n,w])=>'<button class="al '+k+'" data-a="goStb" data-v="'+k+'"><b class="n">'+n+'</b> '+t(w)+'</button>').join('')+'</div>':'';};
function itSheet(i){const x=rec(i);if(!x||x.del)return closeM();const K=stk(DB.tx),z=K&&K.S[i]||{q:0,bt:[]},un=itUn(i),b=(v,l,c)=>'<button class="btn'+(c||'')+'" data-a="new" data-v="'+v+'" data-i="'+i+'">'+t(l)+'</button>';
 const mv=live(DB.tx).filter(y=>y.t==='stok'&&y.it===i||y.ln&&(y.t==='ret'?((rec(y.ref)||{}).ln||[]).some((l,k)=>l.i===i&&y.ln.some(r=>r.k===k)):y.ln.some(l=>l.i===i))).sort(srt).slice(0,40);
 const q=y=>y.t==='stok'?y.q:y.t==='ret'?y.ln.reduce((a,r)=>a+((((rec(y.ref)||{}).ln||[])[r.k]||{}).i===i?+r.q:0),0):y.ln.filter(l=>l.i===i).reduce((a,l)=>a+(y.t==='buy'?(+l.q+(+l.b||0))*un:-uq(l,un)),0);
 sheet(x.name,'<div class="card">'+[z.tr?[t('k_stk'),qTx(z.q,un),z.q<=0?'neg':'']:0,[t('k_sp'),M(+x.sp||0,x.cu||'IQD')],un>1?[t('k_ss'),M(spOf(x,'s'),x.cu||'IQD')]:0,(a=>a?[t('k_cst'),M(a[0],a[1])]:0)(coNow(x,z,un)),x.sci?[t('k_sci'),esc(x.sci)]:0,x.bc?[t('k_bc'),N(x.bc)]:0,x.raf?[t('k_raf'),esc(x.raf)]:0,x.mn?[t('k_mn'),N(x.mn)]:0].filter(Boolean).map(a=>'<div class="kv"><span>'+a[0]+'</span><b class="'+(a[2]||'')+'">'+a[1]+'</b></div>').join('')+'</div>'+
  '<div class="bar" style="margin-bottom:12px">'+b('stok','k_sayim')+'<button class="btn" data-a="ed" data-i="'+i+'">'+t('edit')+'</button></div>'+
  (z.bt.length?'<div class="card"><h2>'+t('k_bt')+'</h2>'+z.bt.map(b=>'<div class="row"><div class="m"><b>'+(b.e?'<span class="tag '+(eCl(b.e)||'g')+'">'+N(eTx(b.e))+'</span>'+(b.e<today().slice(0,7)?' <span class="sm neg">'+t('k_expd')+'</span>':''):'—')+'</b><span class="sm mut">'+t('k_cst')+': '+M(b.uc*un,b.cu)+'</span></div><div class="e">'+qTx(b.q,un)+'</div></div>').join('')+'</div>':'')+
  (mv.length?'<div class="card"><h2>'+t('k_mvm')+'</h2>'+mv.map(y=>'<button class="row" data-a="'+(y.t==='op'?'op':'ed')+'" data-i="'+y.i+'"><div class="m"><b>'+(y.t==='stok'?t({cnt:'k_cnt',exp:'k_expd',dmg:'k_dmg',open:'k_opst'}[y.why]):y.t==='buy'?t('buy')+' · '+esc(buyN(y)):y.t==='bret'?t('k_bret')+' · '+esc(accN(y.acc)):y.t==='ret'?t('ret'):t('sale')+(y.pat?' · '+esc(y.pat):''))+'</b><span class="sm mut">'+N(dsh(y.d))+'</span></div><div class="e '+(q(y)<0?'neg':'pos')+'">'+qTx(q(y),un)+'</div></button>').join('')+'</div>':''));}
/* rapor: en çok satılanlar */
function topI(r){const o={};live(DB.tx,'op').forEach(x=>{if(!x.ln||r[0]&&x.d<r[0]||r[1]&&x.d>r[1])return;x.ln.forEach(l=>{const z=o[l.i]=o[l.i]||{q:0,v:Z()};z.q+=uq(l,itUn(l.i));z.v[l.cu||'IQD']+=l.q*l.p;});});return Object.entries(o).sort((a,b)=>b[1].v.IQD-a[1].v.IQD||b[1].v.USD-a[1].v.USD).slice(0,10);}
const topV=r=>{const l=topI(r);return l.length?'<div class="card"><h2>'+t('k_top')+'</h2>'+l.map(([i,z])=>'<button class="row" data-a="it" data-i="'+i+'"><div class="m"><b>'+esc(itN(i))+'</b><span class="sm mut">'+qTx(z.q,itUn(i))+'</span></div><div class="e">'+M2(z.v)+'</div></button>').join('')+'</div>':'';};
const lnRows=x=>x.ln?'<div class="card"><h2>'+t('k_items')+'</h2>'+x.ln.map(l=>'<div class="row"><div class="m"><b>'+esc(itN(l.i))+'</b><span class="sm mut">'+N(l.q)+' '+t(l.u==='s'?'k_strip':'k_box')+(l.b?' + '+N(l.b)+' '+t('k_bonus'):'')+' × '+plain(x.t==='op'?l.p:l.c,x.t==='op'?l.cu||'IQD':x.cu)+(l.e?' · '+N(eTx(l.e)):'')+'</span></div><div class="e">'+M(l.q*(x.t==='op'?l.p:l.c),x.t==='op'?l.cu||'IQD':x.cu)+'</div></div>').join('')+'</div>':'';
/* yalnız bakan (Dr. Mahdi) kayda dokununca: okunur ayrıntı */
function roSheet(i){const x=rec(i);if(!x)return;if(x.t==='item')return itSheet(i);const l=FLD.filter(([k])=>k in x).map(([k,w,f])=>{const v=(f?f(x):x[k])||'';return v?'<div class="kv"><span>'+t(w)+'</span><b style="text-align:end;overflow-wrap:anywhere">'+esc(v)+'</b></div>':'';}).join('');sheet(t(evN(x)),'<div class="card">'+l+'</div>'+(x.t==='ret'?'':lnRows(x)));}

/* ---------- eylemler ---------- */
const PHA={bkA:()=>{F.bl.push(bkR());$('#bkL').insertAdjacentHTML('beforeend',bkRow(F.bl[F.bl.length-1],F.bl.length-1));const e=$('[data-bk="'+(F.bl.length-1)+':n"]');e.focus();e.scrollIntoView({block:'center'});},cam:()=>camera(),lAdd:e=>addI(e.i),lNew:()=>{const q=$('#iq').value.trim();newI(/^\d{6,}$/.test(lat(q))?{bc:lat(q)}:{name:q});},lDel:e=>{F.ln.splice(+e.i,1);F.rd=1;drawF();},
 lQ:e=>{const l=F.ln[+e.i],q=nOf(l.q)+ +e.v;if(q<=0){F.ln.splice(+e.i,1);F.rd=1;drawF();return;}l.q=gN(q);const n=$('[data-l="'+e.i+':q"]');if(n)n.value=l.q;liveF();},
 lU:e=>{const l=F.ln[+e.i],x=rec(l.i);if(l.u===e.v)return;l.u=e.v;if(F.ty==='op')l.p=gN(spOf(x,e.v)||'');else l.c=nOf(l.c)?gN(R(e.v==='s'?nOf(l.c)/itUn(l.i):nOf(l.c)*itUn(l.i),F.cu)):'';F.rd=1;drawF();},
 it:e=>show(()=>itSheet(e.i)),stb:e=>{S.stb=e.v;render();},goStb:e=>go('stk',{stb:e.v,sq:''})};
document.addEventListener('input',e=>{const el=e.target,ds=el.dataset;if(el.id==='iq')return iqShow();if(el.id==='sq'){S.sq=el.value;$('#sl').innerHTML=stkL();return;}
 if(ds.e){el.value=eFmt(el.value);if(ds.f&&F)F[ds.f]=el.value;}
 if(F&&F.ty==='bulk'&&ds.bk){const[i,k]=ds.bk.split(':');if(k!=='n')numT(el,e,F.cu==='IQD'||k==='q');F.bl[i][k]=el.value;if(+i===F.bl.length-1&&el.value){F.bl.push(bkR());$('#bkL').insertAdjacentHTML('beforeend',bkRow(F.bl[F.bl.length-1],F.bl.length-1));}liveF();return;}
 if(!F||!ds.l)return;const[i,k]=ds.l.split(':');if(!ds.e)numT(el,e);
 if(k==='rb'||k==='rs'){(F.rl[i]=F.rl[i]||{})[k[1]]=el.value;retLive();}else F.ln[i][k]=el.value;liveF();});
/* barkod okuyucu (tabanca) klavye gibi yazar ve Enter basar */
let KB='',KT=0;
document.addEventListener('keydown',e=>{const el=e.target;
 if(e.key==='Enter'&&el.id==='iq'){e.preventDefault();const v=el.value.trim();if(!v)return;const z=scanP(v),x=byBc(z.bc);if(x){addI(x.i,z.e);return;}const l=findI(v);if(l.length&&!/^\d{8,}/.test(lat(v)))addI(l[0].i);else if(!l.length&&F.ty!=='bret')newI(/^\d{6,}/.test(lat(v))?{bc:z.bc,e:z.e?eTx(z.e):''}:{name:v});return;}
 if(e.key==='Enter'&&el.dataset&&el.dataset.bk){e.preventDefault();const a=[...document.querySelectorAll('[data-bk]')],n=a[a.indexOf(el)+1];if(n)n.focus();return;}
 if(e.key==='Enter'&&(el.id==='f_bc'||el.dataset&&el.dataset.l)){e.preventDefault();return;}
 if(!isPh()||VU||RO||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||$('#gate'))return;const n=Date.now();if(n-KT>60)KB='';KT=n;if(e.key.length===1)KB+=e.key;else if(e.key==='Enter'&&KB.length>=8){e.preventDefault();const c=KB;KB='';if(F&&F.ln&&F.md==='l')scanned(c);else if(!CUR)gun(c);}});
/* pencere yokken okutulursa: satış açılır ve ilaç eklenir */
function gun(c){const x=byBc(scanP(c).bc);if(S.v==='stk'){if(x)show(()=>itSheet(x.i));else show(()=>openF('item',null,'',{bc:scanP(c).bc}));return;}show(()=>openF('op'));if(F.md!=='l'){F.md='l';drawF();}scanned(c);}
/* ---------- kamera ---------- */
/* bulanık karede çizgileri ayırır: yatayda k genişliğinde ortalamadan farkı büyütür */
function sharp(g,w,h,k){const y0=h*.2|0,H=h*.6|0,I0=g.getImageData(0,y0,w,H),d=I0.data,L=new Float32Array(w),n=k*4+1,q=k*2;for(let y=0;y<H;y++){const o=y*w*4;for(let x=0;x<w;x++)L[x]=(d[o+x*4]*3+d[o+x*4+1]*6+d[o+x*4+2])/10;let s=0;for(let x=-q;x<=q;x++)s+=L[x<0?0:x];for(let x=0;x<w;x++){const v=L[x]+(L[x]-s/n)*4;d[o+x*4]=d[o+x*4+1]=d[o+x*4+2]=v;s+=L[Math.min(w-1,x+q+1)]-L[Math.max(0,x-q)];}}g.putImageData(I0,0,y0);}
let CS0=null;
async function camera(){if(CS0)return;const one=!F||F.ty==='item',box=document.createElement('div');box.id='cam';box.innerHTML='<video playsinline muted autoplay></video><div class="ln"></div><div class="ft"><b id="cmT"></b><button type="button" class="btn p" id="cmX">'+t(one?'cancel':'k_ok')+'</button></div>';document.body.appendChild(box);
 const v=box.querySelector('video');let st=null,on=1,rd0=null,last='',lt=0;const end=()=>{on=0;CS0=null;try{if(rd0)rd0.reset();}catch(e){}if(st)st.getTracks().forEach(x=>x.stop());box.remove();};CS0=end;$('#cmX').onclick=end;
 const got=c=>{const n=Date.now();/* aynı kutu kameranın önünde durdukça bir kez sayılır */if(!on)return;const ag=c===last&&n-lt<1300;lt=n;if(ag)return;last=c;try{navigator.vibrate&&navigator.vibrate(60);}catch(e){}
  if(F&&F.ty==='item'){end();const z=scanP(c);F.bc=z.bc;if(z.e&&!F.id)F.e=eTx(z.e);F.rd=1;drawF();return;}
  if(!F){end();const x=byBc(scanP(c).bc);if(x)show(()=>itSheet(x.i));else show(()=>openF('item',null,'',{bc:scanP(c).bc}));return;}
  const nm=scanned(c,1);if(nm)$('#cmT').textContent='✓ '+nm;else if(F.ty==='bret')$('#cmT').textContent=t('none');else{end();scanned(c);}};
 try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});try{const k=st.getVideoTracks()[0];if((k.getCapabilities&&k.getCapabilities().focusMode||[]).includes('continuous'))k.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});}catch(e){}if(!on){st.getTracks().forEach(x=>x.stop());return;}v.srcObject=st;await v.play().catch(()=>{});
  let nat=null;try{if(window.BarcodeDetector){const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))nat=new BarcodeDetector({formats:f.filter(k=>/ean|upc|code_128|data_matrix|qr/.test(k))});}}catch(e){}
  if(nat){(async function lp(){if(!on)return;try{const r=await nat.detect(v);if(r[0])got(r[0].rawValue);}catch(e){}setTimeout(lp,120);})();}
  else{if(!window.ZXing)await js('zxing.js');if(!on)return;const Q=ZXing,h=new Map([[Q.DecodeHintType.POSSIBLE_FORMATS,[Q.BarcodeFormat.EAN_13,Q.BarcodeFormat.EAN_8,Q.BarcodeFormat.UPC_A,Q.BarcodeFormat.CODE_128,Q.BarcodeFormat.DATA_MATRIX,Q.BarcodeFormat.QR_CODE]],[Q.DecodeHintType.TRY_HARDER,true]]),m=new Q.MultiFormatReader();m.setHints(h);const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),rd=()=>{try{const r=m.decodeWithState(new Q.BinaryBitmap(new Q.HybridBinarizer(new Q.HTMLCanvasElementLuminanceSource(c))));return r&&r.getText();}catch(e){return'';}};let ps=0;
   /* her karede önce düz okunur; olmazsa sırayla döndürülmüş ve keskinleştirilmiş hâli denenir (eğik tutulan ya da netleşmeyen kutu) */
   const PS=[[45,0],[0,2],[22,0],[0,4],[-22,0]];
   (function lp(){if(!on)return;if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;g.drawImage(v,0,0);let r=rd();if(!r){const[a,k]=PS[ps++%PS.length];if(a){g.save();g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(a*Math.PI/180);g.drawImage(v,-c.width/2,-c.height/2);g.restore();}else sharp(g,c.width,c.height,k);r=rd();}if(r)got(r);}setTimeout(lp,90);})();}
 }catch(e){end();toast(t('k_eCam'),4500);}}

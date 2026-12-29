/* ---- Eczane: işlemi yapan kişi (iki vardiya) ----
   İsimler set.staff: [{i,n,s}] (s 'm' sabah, 'e' akşam). Her yeni kayda by = isim yazılır; değişiklik, silme ve geri almada Günlük kaydına by yazılır.
   Son seçilen isim cihazda durur; vardiya değişince (set.sh, saat) ya da 4 saat işlem olmayınca yeniden sorulur. */
const wOn=()=>!!(ME&&ME.role==='pharm'&&!RO&&!DB.demo),wL=()=>DB.set.staff||[],wH=()=>DB.set.sh||15,wS=n=>{const h=new Date(n).getHours();return h>=wH()||h<5?'e':'m';};
const WNO=['note','rem','appt','svc'],wNm=n=>n?' · 👤 '+n:'';
function whoN(){if(!wOn())return'';const w=rd('mahdi_who',null),n=Date.now();return w&&w.k===ME.id&&n-w.at<144e5&&wS(w.at)===wS(n)&&wL().some(x=>x.n===w.n)?w.n:'';}
const whoSet=n=>wr('mahdi_who',{k:ME.id,n,at:Date.now()});
/* bu vardiyanın isimleri başta */
const wSort=()=>{const s=wS(Date.now());return wL().slice().sort((a,b)=>(b.s===s)-(a.s===s));};
const wCh=(sel,act)=>'<div class="chips wch2">'+wSort().map(x=>'<button type="button" data-a="'+act+'" data-i="'+x.i+'" class="'+(x.n===sel?'on':'')+'"><b dir="auto">'+esc(x.n)+'</b><small>'+t(x.s==='e'?'h_ev':'h_mo')+'</small></button>').join('')+'<button type="button" data-a="wAdd"><b>+ '+t('h_nm')+'</b></button></div>';
const whoB=()=>wOn()&&!WNO.includes(F.ty)?'<div class="f" id="whB"><span class="lb">'+t('h_by')+'</span>'+wCh(F.by||'','wPick')+'</div>':'';
const whoI=x=>{if(wOn()&&!WNO.includes(F.ty))F.by=x?x.by||'':whoN();};
const whoE=()=>wOn()&&!WNO.includes(F.ty)&&!F.id&&!F.by?t('h_eB'):'';
/* put içinden: yeni kayda isim */
const whoP=(x,old)=>{if(wOn()&&!old&&!x.by&&!WNO.includes(x.t)){const n=whoN();if(n)x.by=n;}};
let WCB=null;function whPop(h,cb){WCB=cb||null;let p=$('#whPop');if(!p){p=document.createElement('div');p.id='whPop';document.body.appendChild(p);}p.innerHTML='<div role="dialog">'+h+'<button type="button" class="btn w" data-a="wX">'+t('cancel')+'</button></div>';}
const whX=()=>{const p=$('#whPop');if(p)p.remove();};
/* değiştirme / silme / geri alma: kim yapıyor belli değilse önce sorulur */
const whoNeed=cb=>{if(!wOn()||!wL().length||whoN())return false;whPop('<h1>'+t('h_who')+'</h1>'+wCh('','wNow'),cb);return true;};
let WE=null;const whEd=x=>{WE={x,s:x?x.s:wS(Date.now()),cb:WCB};whPop('<h1>'+t(x?'edit':'h_nm')+'</h1><div class="f"><label for="whN">'+t('name')+'</label><input id="whN" autocomplete="off" value="'+esc(x?x.n:'')+'"></div><div class="seg" style="margin-bottom:12px">'+[['m','h_mo'],['e','h_ev']].map(([v,l])=>'<button type="button" data-a="wSh" data-v="'+v+'" class="'+(WE.s===v?'on':'')+'">'+t(l)+'</button>').join('')+'</div><div class="err" id="whR"></div><button type="button" class="btn p w" data-a="wSv" style="margin-bottom:8px">'+t('save')+'</button>'+(x?'<button type="button" class="btn r w" data-a="wDl" style="margin-bottom:8px">'+t('del')+'</button>':''),WE.cb);$('#whN').focus();};
const whRe=()=>{const b=$('#whB');if(b&&F)b.outerHTML=whoB();};
const wUse=n=>{whoSet(n);if(F&&!F.id&&$('#whB')){F.by=n;whRe();liveF();}const cb=WCB;WCB=null;whX();if(cb)cb();};
const whC=()=>wOn()?'<div class="card"><h2>'+t('h_stf')+'</h2>'+wL().map(x=>'<div class="row"><div class="m"><b dir="auto">'+esc(x.n)+'</b><span class="sm mut">'+t(x.s==='e'?'h_ev':'h_mo')+'</span></div><button class="btn s" data-a="wEd" data-i="'+x.i+'">'+t('edit')+'</button></div>').join('')+'<button class="btn w" data-a="wAdd" style="margin:10px 0">'+I('plus')+t('h_nm')+'</button><div class="f"><label for="whH">'+t('h_sh')+'</label><select id="whH">'+[12,13,14,15,16,17,18,19,20].map(h=>'<option value="'+h+'"'+(h===wH()?' selected':'')+'>'+h+':00</option>').join('')+'</select></div></div>':'';
document.addEventListener('change',e=>{if(e.target.id==='whH'){DB.set.sh=+e.target.value;setS();toast(t('saved'));}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='whN'){e.preventDefault();e.stopPropagation();WHA.wSv();}},true);
const wBy=i=>wL().find(x=>x.i===i);
const WHA={wPick:e=>{const n=wBy(e.i).n;F.by=n;if(!F.id)whoSet(n);whRe();liveF();},wNow:e=>wUse(wBy(e.i).n),wAdd:()=>whEd(null),wEd:e=>{WCB=null;whEd(wBy(e.i));},wX:()=>{WCB=null;whX();},
 wSh:e=>{WE.s=e.v;document.querySelectorAll('#whPop [data-a=wSh]').forEach(b=>b.classList.toggle('on',b.dataset.v===e.v));},
 wSv:()=>{const n=$('#whN').value.trim().replace(/\s+/g,' ').slice(0,40),x=WE.x;if(!n){$('#whR').textContent=t('eName');return;}if(wL().some(y=>y!==x&&fold(y.n)===fold(n))){$('#whR').textContent=t('eDup');return;}
  if(x){Object.assign(wBy(x.i),{n,s:WE.s});whX();setS();return;}DB.set.staff=wL().concat({i:uid(),n,s:WE.s});const ed=F&&F.id&&$('#whB')&&!WCB;setS();if(ed){F.by=n;whX();whRe();}else if(F&&$('#whB')||WCB)wUse(n);else whX();},
 wDl:(e,b)=>{if(!ask(b))return;DB.set.staff=wL().filter(y=>y.i!==WE.x.i);whX();setS();}};
/* bu düğmeler hesabı değiştirir: isim belli değilse önce isim */
const whoWrap=A=>['del','fin','undo','rbGo','res','supDel'].forEach(k=>{const f=A[k];A[k]=(e,b)=>{const x=e.i&&rec(e.i);if(!(x&&!x.lg&&WNO.includes(x.t))&&whoNeed(()=>b.isConnected&&A[k](e,b)))return;f(e,b);};});

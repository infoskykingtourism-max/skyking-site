/* کلینیکێن مالتایێ — sunucu (Google Apps Script). Dosyada anahtar yok; anahtarlar Script Properties'te durur.
   kur() bir kez çalıştırılır: tabloyu, giriş anahtarını ve günlük yedeği hazırlar. */
var P=PropertiesService.getScriptProperties();
var SHILAN_URL='https://script.google.com/macros/s/AKfycbwOT0DZ3MePKVAXWcdApiXfh4QOJoEbQCrbZcrhPb2jg85lNWljGmLNZ6g_cXX2ze8/exec';
function kur(){
  if(!P.getProperty('SHEET')){var s=SpreadsheetApp.create('Malta Clinics - Dr. Mahdi');var h=s.getSheets()[0];h.setName('Data');h.appendRow(['id','date','type','updated','json','srv']);h.setFrozenRows(1);P.setProperty('SHEET',s.getId());}
  if(!P.getProperty('KEY_OWNER'))P.setProperty('KEY_OWNER','MAHDI-'+rastgele(16));
  if(!ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='yedek';}))ScriptApp.newTrigger('yedek').timeBased().everyDays(1).atHour(3).create();
  Logger.log('ANAHTAR: '+P.getProperty('KEY_OWNER'));
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
/* Herkese açık: yalnız sitelerin yazısı ve fotoğrafı (anahtarsız). Hesap verisi buradan hiç geçmez. */
function doGet(e){var p=(e&&e.parameter)||{};if(p.f)return out({f:fotoOku(String(p.f))});if(p.s)return out(siteAcik(String(p.s)));if(p.all)return out({l:siteListe()});return out({ok:1});}
function rastgele(n){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.getUuid()+Utilities.getUuid()),k='';for(var i=0;i<n;i++)k+=(i&&i%4===0?'-':'')+c.charAt((b[i]+256)%c.length);return k;}
/* Çalışanlar: {id:{role,name,key}} — her birinin kendi anahtarı ve kendi sekmesi (U_id) vardır */
function ekip(){return JSON.parse(P.getProperty('UNITS')||'{}');}
function doPost(e){
  var q;try{q=JSON.parse(e.postData.contents);}catch(x){return out({bad:1});}
  var k=String(q.key||'').toUpperCase(),own=!!P.getProperty('KEY_OWNER')&&k===P.getProperty('KEY_OWNER'),U=ekip(),me=null;
  if(!own)Object.keys(U).forEach(function(i){if(k&&U[i].key===k)me=i;});
  /* Dr. Şilan kendi programından bağlar / keser: anahtar onun sunucusunda geçerliyse kabul edilir */
  if(q.op==='posta')return out(postaIs(q));
  if(q.op==='shilan'){var a=String(q.k||'').trim();if(!a||!shilanOku(a)){Utilities.sleep(1500);return out({ok:false});}if(q.off)P.deleteProperty('SHILAN_KEY');else P.setProperty('SHILAN_KEY',a);return out({ok:true});}
  if(!own&&!me&&q.k&&String(q.op).indexOf('site')===0&&shilanOku(String(q.k).trim()))me='shilan';
  if(!own&&!me){Utilities.sleep(1500);return out({bad:1});}
  if(String(q.op).indexOf('site')===0)return out(siteIs(q,own,me,U));
  if(q.op==='mail')return out(mailIs(q,own?'mahdi':me));
  if(q.op==='skt')return out(sktYaz(q,me,U));
  var L=LockService.getScriptLock();L.waitLock(25000);var r;
  try{
    U=ekip();
    if(q.op==='unit'||q.op==='me'){
      var id=me||q.id,ad=String(q.name||'').trim().slice(0,60);if(!ad)return out({ok:false});
      if(me){U[me].name=ad;}
      else if(id){if(!U[id])return out({ok:false});U[id].name=ad;if(q.rekey)U[id].key='MALTA-'+rastgele(12);}
      else{id='u'+Date.now().toString(36);U[id]={role:String(q.role||'other').slice(0,12),name:ad,key:'MALTA-'+rastgele(12)};}
      P.setProperty('UNITS',JSON.stringify(U));CacheService.getScriptCache().removeAll(['all','s_'+id,'s_'+U[id].role]);return out({ok:true,id:id,unit:U[id]});
    }
    r=birlestir(own?'Data':'U_'+me,q.tx||[],q.set||{},q.since);
    if(own){r.units=U;r.docs={};Object.keys(U).forEach(function(i){var s=(q.ds||{})[i]||0,d=birlestir('U_'+i,[],{},s);r.docs[i]={places:d.set.places,sv:d.sv,part:s?1:0,tx:d.tx.filter(function(x){return (s||!x.del)&&['note','rem'].indexOf(x.t)<0;}).map(function(x){if(x.del)return {i:x.i,t:x.t,u:x.u,del:1};delete x.ph;delete x.note;return x;})};});}
    else r.me={id:me,role:U[me].role,name:U[me].name};
  }finally{L.releaseLock();}
  r.ml=1;
  if(own){var o=doktorlar();if(o.shilan)r.docs.shilan=o.shilan;}
  return out(r);
}
/* Aynı kaydın en son değişeni kalır; hiçbir satır silinmez (silinen kayıt del:1 olur). */
function sekme(ad){var s=SpreadsheetApp.openById(P.getProperty('SHEET')),h=s.getSheetByName(ad);if(!h){h=s.insertSheet(ad);h.appendRow(['id','date','type','updated','json','srv']);h.setFrozenRows(1);}return h;}
/* 6. sütun: kaydın sunucuya geldiği an. 'since' verilirse yalnız ondan sonra gelenler okunur ve döner (çok kayıtta hız). */
function birlestir(ad,tx,set,since){
  var sh=sekme(ad),n=sh.getLastRow()-1,now=Date.now(),at={},U=[],add=[],upd={},x,i,j;since=+since||0;
  var h=n>0?sh.getRange(2,1,n,4).getValues():[],v=since&&n>0?sh.getRange(2,6,n,1).getValues():[];
  for(i=0;i<n;i++){at[h[i][0]]=i;U[i]=+h[i][3]||0;}
  function row(x){return [x.i,x.d||'',x.t,x.u||0,JSON.stringify(x),now];}
  function one(x){if(!x||!x.i||!x.t)return;var k=at[x.i];if(k===undefined){k=at[x.i]=n+add.length;U[k]=x.u||0;add.push(x);}
    else if((x.u||0)>U[k]){U[k]=x.u||0;if(k<n){sh.getRange(k+2,1,1,6).setValues([row(x)]);upd[k]=x;}else add[k-n]=x;}}
  tx.forEach(one);if(set.su)one({i:'_set',t:'set',u:set.su,set:set});
  if(add.length)sh.getRange(n+2,1,add.length,6).setNumberFormat('@').setValues(add.map(row));
  var S={},o=[],lo=n,hi=-1,sk=at._set;
  for(i=0;i<n;i++)if(at[h[i][0]]===i&&(!since||(+v[i][0]||0)>=since||i===sk)){if(i<lo)lo=i;hi=i;}
  function put(x){if(!x)return;if(x.i==='_set')S=x.set;else o.push(x);}
  if(since&&sk!==undefined&&sk<n&&hi-lo>500){put(upd[sk]||JSON.parse(sh.getRange(sk+2,5).getValues()[0][0]));lo=n;hi=-1;for(i=0;i<n;i++)if(i!==sk&&at[h[i][0]]===i&&(+v[i][0]||0)>=since){if(i<lo)lo=i;hi=i;}}
  if(hi>=lo){j=sh.getRange(lo+2,5,hi-lo+1,1).getValues();for(i=lo;i<=hi;i++)if(at[h[i][0]]===i&&(!since||(+v[i][0]||0)>=since||i===sk)){if(i===sk&&S.places)continue;try{put(upd[i]||JSON.parse(j[i-lo][0]));}catch(e){}}}
  add.forEach(put);
  return {tx:o,set:S,sv:now};
}
/* Şilan'ın kaydı: yalnız OKUNUR. İşler, para, laboratuvar, mektep, randevu ve ayarlar gider.
   Telefon, not, reçete, alerji/hastalık bilgisi, hatırlatma ve eski hâller (içinde telefon olabilir) GİTMEZ. */
var GITMEZ_TUR=['rx','pmed','note','rem'],GITMEZ=['ph','note','al','other','by','pv','h','photo'],GITMEZ_AYAR=['syncKey','empPhoto','photo','wa'];
function suz(tx){return (tx||[]).filter(function(x){return x&&(!x.del||x.t==='reg')&&GITMEZ_TUR.indexOf(x.t)<0;}).map(function(x){var o={};Object.keys(x).forEach(function(k){if(GITMEZ.indexOf(k)<0)o[k]=x[k];});return o;});}
function ayar(s){var o={};Object.keys(s||{}).forEach(function(k){if(GITMEZ_AYAR.indexOf(k)<0)o[k]=s[k];});return o;}
function shilanOku(k){try{var j=JSON.parse(UrlFetchApp.fetch(SHILAN_URL+'?key='+encodeURIComponent(k),{muteHttpExceptions:true}).getContentText());return j&&Array.isArray(j.tx)?j:null;}catch(e){return null;}}
function doktorlar(){var o={},k=P.getProperty('SHILAN_KEY'),j=k?shilanOku(k):null;if(j)o.shilan={tx:suz(j.tx),set:ayar(j.set)};return o;}
/* ---- Hatırlatma e-postası ---- Herkes kendi programında hangi adrese, saat kaçta geleceğini seçer. Gönderen klinik Gmail hesabıdır (gonderen.gs).
   MAIL_<kim> = {to,h,l,on}; MS_<kim> = gönderilmiş hatırlatmalar (her biri bir kez gider). kurMail() editörden bir kez çalıştırılır (saatlik tetikleyici).
   Gönderen adres MAIL_FROM özelliğinde durur, dosyaya yazılmaz. */
function kurMail(){if(!ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='hatirGonder';}))ScriptApp.newTrigger('hatirGonder').timeBased().everyHours(1).create();}
/* Kuyruk (Posta sekmesi: [no, zaman, e-posta]). Gönderen ayrı program (gonderen.gs) op 'posta' ile alır, gönderince siler. İlk bağlananın anahtarı kaydedilir. */
function postaIs(q){var k=String(q.k||''),s=P.getProperty('MAIL_KEY'),L=LockService.getScriptLock();if(!/^[A-Z0-9]{40,80}$/.test(k))return {bad:1};if(k===s&&!q.bitti)try{hatirGonder(5000);}catch(e){Logger.log(e);}L.waitLock(25000);
  try{if(!s){s=P.getProperty('MAIL_KEY');if(!s)P.setProperty('MAIL_KEY',s=k);}if(k!==s)return {bad:1};
    var h=siteTab('Posta',['id','zaman','json']),n=h.getLastRow()-1,i;
    if(q.bitti){if(n>0){var a=h.getRange(2,1,n,1).getValues();for(i=n-1;i>=0;i--)if(a[i][0]===q.bitti)h.deleteRow(i+2);}return {ok:true};}
    return {ok:true,l:n>0?h.getRange(2,1,Math.min(n,20),3).getValues().map(function(v){var o=JSON.parse(v[2]);o.id=v[0];return o;}):[]};
  }finally{L.releaseLock();}}
function postala(o){siteTab('Posta',['id','zaman','json']).appendRow(['p'+Utilities.getUuid().replace(/-/g,''),String(Date.now()),JSON.stringify(o)]);}
function mailOku(id){try{return JSON.parse(P.getProperty('MAIL_'+id)||'null');}catch(e){return null;}}
function mailIs(q,id){
  var fr=P.getProperty('MAIL_FROM')||'';if(!fr||!P.getProperty('MAIL_KEY'))return {ok:false,yok:1};
  if(q.set){var L=LockService.getScriptLock();L.waitLock(25000);try{
    var to=String(q.set.to||'').trim().toLowerCase(),c={to:to,h:Math.min(23,Math.max(0,Math.round(+q.set.h)||0)),l:q.set.l==='ar'?'ar':'ku',on:q.set.on?1:0},e=mailOku(id)||{};
    if(!/^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(to)||to.length>120)return {ok:false,adr:1};
    if(c.on&&(e.to!==to||!e.on)){/* yeni adres: hemen deneme e-postası; günde en çok 5 */
      var g=Utilities.formatDate(new Date(),'Asia/Baghdad','yyyyMMdd'),d=(P.getProperty('MD_'+id)||'').split('|'),n=d[0]===g?+d[1]||0:0;if(n>=5)return {ok:false,cok:1};P.setProperty('MD_'+id,g+'|'+(n+1));
      try{mailAt(c,c.l==='ar'?'تم التفعيل ✓':'هاتە کارپێکرن ✓',[c.l==='ar'?'ستصل التذكيرات إلى هذا البريد في وقتها.':'بیرئینان دێ د دەمێ خوە دا بۆ ڤێ ئیمەیلێ هێن.']);}catch(x){return {ok:false,git:1};}}
    P.setProperty('MAIL_'+id,JSON.stringify(c));}finally{L.releaseLock();}}
  return {ok:true,from:fr,m:mailOku(id)};
}
/* Eczane: son kullanması yazılı partiler. SKT sekmesi: [kim, liste, gönderilenler]. Liste programdan gelir, her parti bir kez haber verilir. */
function sktYaz(q,id,U){if(!id||!U[id]||U[id].role!=='pharm'||!Array.isArray(q.l))return {ok:false};
  var l=q.l.filter(function(x){return Array.isArray(x)&&/^\d{4}-\d\d$/.test(x[2])&&+x[3]>0;}).map(function(x){return [String(x[0]).slice(0,24),String(x[1]).slice(0,60),x[2],+x[3],Math.min(36,Math.max(1,+x[4]||3))];}),j=JSON.stringify(l);while(j.length>48000){l.length=Math.floor(l.length*.8);j=JSON.stringify(l);}
  var L=LockService.getScriptLock();L.waitLock(25000);try{var h=siteTab('SKT',['id','liste','giden']),r=sktSat(h,id);h.getRange(r||h.getLastRow()+1,1,1,2).setNumberFormat('@').setValues([[id,j]]);}finally{L.releaseLock();}return {ok:true};}
function sktSat(h,id){var n=h.getLastRow()-1,r=0;if(n>0)h.getRange(2,1,n,1).getValues().forEach(function(v,i){if(v[0]===id)r=i+2;});return r;}
function sktGonder(s,id,c,g){var h=s.getSheetByName('SKT'),r=h&&sktSat(h,id);if(!r)return;var v=h.getRange(r,2,1,2).getValues()[0],l=JSON.parse(v[0]||'[]'),st=JSON.parse(v[1]||'{}'),ar=c.l==='ar',ay=+g.slice(0,4)*12+ +g.slice(5,7),
  no=function(e){return +e.slice(0,4)*12+ +e.slice(5,7);},b=l.filter(function(x){return no(x[2])-x[4]<=ay&&!st[x[0]+x[2]];}).slice(0,60);if(!b.length)return;
  mailAt(c,ar?'أدوية قريبة الانتهاء: '+b.length:'دەرمانێن نێزیکی بەسەرچوونێ: '+b.length,b.map(function(x){return x[1]+'\n'+(no(x[2])<ay?(ar?'منتهي الصلاحية: ':'بەسەرچوویە: '):(ar?'ينتهي: ':'بەسەرچوون: '))+x[2].slice(5)+'/'+x[2].slice(0,4)+' · '+x[3]+' '+(ar?'علبة':'پاکێت');}));
  var y={};l.forEach(function(x){var k=x[0]+x[2];if(st[k])y[k]=1;});b.forEach(function(x){y[x[0]+x[2]]=1;});h.getRange(r,3).setNumberFormat('@').setValue(JSON.stringify(y));}
function mailAt(c,bas,l){var es=function(s){return String(s).replace(/[&<>"]/g,function(k){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[k];});},ad=c.l==='ar'?'عيادات مالطا':'کلینیکێن مالتایێ';
  postala({to:c.to,name:ad,subject:'⏰ '+bas,body:bas+'\n\n'+l.join('\n')+'\n\nhttps://malta-clinics.github.io/',
    html:'<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #d5e5e1;border-radius:14px;overflow:hidden"><div style="background:#0E4F4A;color:#fff;padding:14px 18px;font-size:18px;font-weight:bold">'+ad+'</div><div style="padding:16px 18px;font-size:16px;color:#12302E"><b>⏰ '+es(bas)+'</b>'+l.map(function(x){return '<div style="margin-top:10px;padding:10px 12px;background:#F1F7F5;border-radius:10px;white-space:pre-wrap">'+es(x)+'</div>';}).join('')+'<p style="margin:18px 0 4px"><a href="https://malta-clinics.github.io/" style="background:#0E4F4A;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;display:inline-block">'+(c.l==='ar'?'افتح البرنامج':'بەرنامەی ڤەکە')+'</a></p></div></div>'});}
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
/* Beş dakikada bir (gönderen kuyruğu sorarken) ve saatte bir çalışır: saati gelen hatırlatma bir kez gider. Saatsiz eski kayıtlar ve ilaç tarihleri seçilen saatten sonra gider. */
function hatirGonder(ms){
  var L=LockService.getScriptLock();if(!L.tryLock(typeof ms==='number'?ms:60000))return;try{
  var n=new Date(),g=Utilities.formatDate(n,'Asia/Baghdad','yyyy-MM-dd'),H=+Utilities.formatDate(n,'Asia/Baghdad','H'),w=Date.UTC(+g.slice(0,4),+g.slice(5,7)-1,+g.slice(8,10),H,+Utilities.formatDate(n,'Asia/Baghdad','m')),es=new Date(w-3*864e5).toISOString().slice(0,10),U=ekip(),s=null;
  ['mahdi'].concat(Object.keys(U)).forEach(function(id){var c=mailOku(id);if(!c||!c.on||!c.to)return;s=s||SpreadsheetApp.openById(P.getProperty('SHEET'));
    if(H>=c.h&&U[id]&&U[id].role==='pharm')try{sktGonder(s,id,c,g);}catch(e){Logger.log('skt '+id+': '+e);}
    try{var h=s.getSheetByName(id==='mahdi'?'Data':'U_'+id),k=h?h.getLastRow()-1:0;if(k<1)return;var st={};try{st=JSON.parse(P.getProperty('MS_'+id)||'{}');}catch(x){}
      var l=[],v=h.getRange(2,3,k,1).getValues(),i,x,o,z;for(i=0;i<k;i++){if(v[i][0]!=='rem')continue;try{x=JSON.parse(h.getRange(i+2,5,1,1).getValues()[0][0]);}catch(e){continue;}if(x.del||x.done||!x.d)continue;
        if(x.s){if(x.em===0)continue;o=hsBul(x,w);if(!o.s||o.s<=(x.ak||0)||o.s<w-3*864e5)continue;z=new Date(o.s).toISOString().slice(0,16);if(st[x.i]===z)continue;o=new Date(o.sg).toISOString();l.push([x,z,'📅 '+o.slice(0,10).split('-').reverse().join('.')+'  '+o.slice(11,16)]);}
        else{if(H<c.h||x.ak||x.d>g||x.d<es||st[x.i]===x.d)continue;l.push([x,x.d,'📅 '+x.d.split('-').reverse().join('.')]);}}
      if(!l.length)return;l.sort(function(a,b){return a[1]<b[1]?-1:1;});
      mailAt(c,(c.l==='ar'?'تذكير: ':'بیرئینان: ')+(l.length===1?String(l[0][0].text||'').replace(/\s+/g,' ').slice(0,60):l.length),l.map(function(a){return (a[0].text||'')+(a[0].nt?'\n'+a[0].nt:'')+'\n'+a[2];}));
      var y={};Object.keys(st).forEach(function(i){if(st[i]>=es)y[i]=st[i];});l.forEach(function(a){y[a[0].i]=a[1];});P.setProperty('MS_'+id,JSON.stringify(y));
    }catch(e){Logger.log(id+': '+e);}});
  }finally{L.releaseLock();}}
/* Günlük yedek: her sekmenin gizli kopyası "Yedek tarih ad", son 14 gün. (Drive'ın tamamına izin istememek için ayrı dosya açmaz.) */
function yedek(){
  var s=SpreadsheetApp.openById(P.getProperty('SHEET')),g=Utilities.formatDate(new Date(),'Asia/Baghdad','yyyy-MM-dd'),kac=s.getSheets().some(function(h){return h.getLastRow()>15000;})?4:14,es=Utilities.formatDate(new Date(Date.now()-kac*864e5),'Asia/Baghdad','yyyy-MM-dd');
  s.getSheets().forEach(function(h){var n=h.getName(),m=/^Yedek (\d{4}-\d\d-\d\d) /.exec(n);
    if(m){if(m[1]<es)s.deleteSheet(h);}else if((n==='Data'||n==='Site'||n.indexOf('U_')===0)&&!s.getSheetByName('Yedek '+g+' '+n))h.copyTo(s).setName('Yedek '+g+' '+n).hideSheet();});
}
/* ---- Siteler ---- Site: [kimin|f veya kimin|p|no, zaman, json]. Foto: [no, kimin, zaman, parçalar]. Mahdi hepsine, herkes yalnız kendisine yazar. */
var ALAN=['tx','hr','ph','wa','ig','tt','mp','av'];
function kim(id,U){return id==='mahdi'?{name:'Dr. Mahdi',role:'ent'}:id==='shilan'?{name:'Dr. Shilan Fareeq',role:'dent'}:U[id]?{name:U[id].name,role:U[id].role}:null;}
function siteTab(ad,b){var s=SpreadsheetApp.openById(P.getProperty('SHEET')),h=s.getSheetByName(ad);if(!h){h=s.insertSheet(ad);h.appendRow(b);h.setFrozenRows(1);}return h;}
function siteOku(id){var h=siteTab('Site',['id','updated','json']),n=h.getLastRow()-1,o={f:{},p:[]};if(n>0)h.getRange(2,1,n,3).getValues().forEach(function(v){var a=String(v[0]).split('|');if(a[0]!==id)return;try{var j=JSON.parse(v[2]);if(a[1]==='f')o.f=j;else o.p.push(j);}catch(x){}});o.p.sort(function(a,b){return (b.o||0)-(a.o||0);});return o;}
function siteYaz(k,j){var h=siteTab('Site',['id','updated','json']),n=h.getLastRow()-1,at=-1;if(n>0)h.getRange(2,1,n,1).getValues().forEach(function(v,i){if(v[0]===k)at=i;});h.getRange(at<0?n+2:at+2,1,1,3).setNumberFormat('@').setValues([[k,String(Date.now()),JSON.stringify(j)]]);}
function yazi(v,n){return String(v==null?'':v).slice(0,n);}
function siteIs(q,own,me,U){
  var id=me||String(q.id||'mahdi');if(own&&q.op==='siteAll')return {l:['mahdi','shilan'].concat(Object.keys(U)).map(function(i){var k=kim(i,U);k.id=i;return k;})};
  var k=kim(id,U);if(!k)return {ok:false};
  if(q.op!=='site'){
    var L=LockService.getScriptLock();L.waitLock(25000);
    try{var now=Date.now(),c=siteOku(id);
      if(q.op==='siteF'){ALAN.forEach(function(a){if(q.f&&q.f[a]!==undefined)c.f[a]=yazi(q.f[a],a==='tx'?1500:a==='mp'?400:120);});siteYaz(id+'|f',c.f);}
      else if(q.op==='siteP'){var x=q.p||{},no=String(x.i||'');if(!/^[a-z0-9]{6,24}$/.test(no))return {ok:false};
        var e=c.p.filter(function(y){return y.i===no;})[0];if(!e&&c.p.filter(function(y){return !y.del;}).length>=80)return {ok:false,full:1};
        siteYaz(id+'|p|'+no,{i:no,tx:yazi(x.tx,1500),ph:(x.ph||[]).slice(0,6).map(String).filter(function(f){return /^[a-z0-9]{6,24}$/.test(f);}),o:+x.o||(e&&e.o)||now,del:x.del?1:0,u:now});}
      else if(q.op==='siteFo'){var d=String(q.d||''),f=String(q.f||'');if(!/^[a-z0-9]{6,24}$/.test(f)||d.length>380000||!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d))return {ok:false};
        var h=siteTab('Foto',['id','kimin','zaman','1','2','3','4','5','6','7','8']),r=[f,id,String(now)];for(var i=0;i<8;i++)r.push(d.substr(i*48000,48000));
        if(h.getLastRow()<2||!h.getRange(2,1,h.getLastRow()-1,1).getValues().some(function(v){return v[0]===f;}))h.getRange(h.getLastRow()+1,1,1,11).setNumberFormat('@').setValues([r]);return {ok:true};}
      SpreadsheetApp.flush();CacheService.getScriptCache().removeAll(['s_'+id,'s_'+k.role,'all']);
    }finally{L.releaseLock();}
  }
  var z=siteOku(id);return {ok:true,id:id,name:k.name,role:k.role,f:z.f,p:z.p};
}
function onbellek(k,f){var c=CacheService.getScriptCache(),v=c.get(k);if(v)return JSON.parse(v);v=f();try{c.put(k,JSON.stringify(v),21600);}catch(x){}return v;}
function siteAcik(s){return onbellek('s_'+s.slice(0,40),function(){var U=ekip(),id=kim(s,U)?s:Object.keys(U).filter(function(i){return U[i].role===s;})[0],k=id&&kim(id,U);if(!k)return {no:1};var z=siteOku(id);return {id:id,name:k.name,role:k.role,f:z.f,p:z.p.filter(function(x){return !x.del;})};});}
function siteListe(){return onbellek('all',function(){var U=ekip(),h=siteTab('Site',['id','updated','json']),n=h.getLastRow()-1,g={};if(n>0)h.getRange(2,1,n,1).getValues().forEach(function(v){g[String(v[0]).split('|')[0]]=1;});return Object.keys(g).map(function(i){var k=kim(i,U);if(k)k.id=i;return k;}).filter(Boolean);});}
function fotoOku(f){if(!/^[a-z0-9]{6,24}$/.test(f))return '';var c=CacheService.getScriptCache(),n=+c.get('f_'+f)||0,v='',i,ok=n>0;for(i=0;i<n;i++){var w=c.get('f_'+f+i);if(!w){ok=false;break;}v+=w;}if(ok)return v;
  var h=siteTab('Foto',['id','kimin','zaman','1','2','3','4','5','6','7','8']),t=h.getLastRow()-1;if(t<1)return '';var a=h.getRange(2,1,t,1).getValues(),at=-1;for(i=0;i<t;i++)if(a[i][0]===f)at=i;if(at<0)return '';
  v=h.getRange(at+2,4,1,8).getValues()[0].join('');try{var o={};for(i=0;i*90000<v.length;i++)o['f_'+f+i]=v.substr(i*90000,90000);o['f_'+f]=String(i);c.putAll(o,21600);}catch(x){}return v;}

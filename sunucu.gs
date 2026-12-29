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
  if(q.op==='shilan'){var a=String(q.k||'').trim();if(!a||!shilanOku(a)){Utilities.sleep(1500);return out({ok:false});}if(q.off)P.deleteProperty('SHILAN_KEY');else P.setProperty('SHILAN_KEY',a);return out({ok:true});}
  if(!own&&!me&&q.k&&String(q.op).indexOf('site')===0&&shilanOku(String(q.k).trim()))me='shilan';
  if(!own&&!me){Utilities.sleep(1500);return out({bad:1});}
  if(String(q.op).indexOf('site')===0)return out(siteIs(q,own,me,U));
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

/* کلینیکێن مالتایێ — sunucu (Google Apps Script). Dosyada anahtar yok; anahtarlar Script Properties'te durur.
   kur() bir kez çalıştırılır: tabloyu, giriş anahtarını ve günlük yedeği hazırlar. */
var P=PropertiesService.getScriptProperties();
var SHILAN_URL='https://script.google.com/macros/s/AKfycbwOT0DZ3MePKVAXWcdApiXfh4QOJoEbQCrbZcrhPb2jg85lNWljGmLNZ6g_cXX2ze8/exec';
function kur(){
  if(!P.getProperty('SHEET')){var s=SpreadsheetApp.create('Malta Clinics - Dr. Mahdi');var h=s.getSheets()[0];h.setName('Data');h.appendRow(['id','date','type','updated','json']);h.setFrozenRows(1);P.setProperty('SHEET',s.getId());}
  if(!P.getProperty('KEY_OWNER'))P.setProperty('KEY_OWNER','MAHDI-'+rastgele(16));
  if(!ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='yedek';}))ScriptApp.newTrigger('yedek').timeBased().everyDays(1).atHour(3).create();
  Logger.log('ANAHTAR: '+P.getProperty('KEY_OWNER'));
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return out({ok:1});}
function rastgele(n){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.getUuid()+Utilities.getUuid()),k='';for(var i=0;i<n;i++)k+=(i&&i%4===0?'-':'')+c.charAt((b[i]+256)%c.length);return k;}
/* Çalışanlar: {id:{role,name,key}} — her birinin kendi anahtarı ve kendi sekmesi (U_id) vardır */
function ekip(){return JSON.parse(P.getProperty('UNITS')||'{}');}
function doPost(e){
  var q;try{q=JSON.parse(e.postData.contents);}catch(x){return out({bad:1});}
  var k=String(q.key||'').toUpperCase(),own=!!P.getProperty('KEY_OWNER')&&k===P.getProperty('KEY_OWNER'),U=ekip(),me=null;
  if(!own)Object.keys(U).forEach(function(i){if(k&&U[i].key===k)me=i;});
  /* Dr. Şilan kendi programından bağlar / keser: anahtar onun sunucusunda geçerliyse kabul edilir */
  if(q.op==='shilan'){var a=String(q.k||'').trim();if(!a||!shilanOku(a)){Utilities.sleep(1500);return out({ok:false});}if(q.off)P.deleteProperty('SHILAN_KEY');else P.setProperty('SHILAN_KEY',a);return out({ok:true});}
  if(!own&&!me){Utilities.sleep(1500);return out({bad:1});}
  var L=LockService.getScriptLock();L.waitLock(25000);var r;
  try{
    U=ekip();
    if(q.op==='unit'||q.op==='me'){
      var id=me||q.id,ad=String(q.name||'').trim().slice(0,60);if(!ad)return out({ok:false});
      if(me){U[me].name=ad;}
      else if(id){if(!U[id])return out({ok:false});U[id].name=ad;if(q.rekey)U[id].key='MALTA-'+rastgele(12);}
      else{id='u'+Date.now().toString(36);U[id]={role:String(q.role||'other').slice(0,12),name:ad,key:'MALTA-'+rastgele(12)};}
      P.setProperty('UNITS',JSON.stringify(U));return out({ok:true,id:id,unit:U[id]});
    }
    r=birlestir(own?'Data':'U_'+me,q.tx||[],q.set||{});
    if(own){r.units=U;r.docs={};Object.keys(U).forEach(function(i){var d=birlestir('U_'+i,[],{});r.docs[i]={places:d.set.places,tx:d.tx.filter(function(x){return !x.del&&['note','rem'].indexOf(x.t)<0;}).map(function(x){delete x.ph;delete x.note;return x;})};});}
    else r.me={id:me,role:U[me].role,name:U[me].name};
  }finally{L.releaseLock();}
  if(own){var o=doktorlar();if(o.shilan)r.docs.shilan=o.shilan;}
  return out(r);
}
/* Aynı kaydın en son değişeni kalır; hiçbir satır silinmez (silinen kayıt del:1 olur). */
function sekme(ad){var s=SpreadsheetApp.openById(P.getProperty('SHEET')),h=s.getSheetByName(ad);if(!h){h=s.insertSheet(ad);h.appendRow(['id','date','type','updated','json']);h.setFrozenRows(1);}return h;}
function birlestir(ad,tx,set){
  var sh=sekme(ad),n=sh.getLastRow()-1,rows=n>0?sh.getRange(2,1,n,5).getValues():[],at={},all=[],add=[];
  rows.forEach(function(r,i){try{var x=JSON.parse(r[4]);at[r[0]]=i;all[i]=x;}catch(e){}});
  function row(x){return [x.i,x.d||'',x.t,x.u||0,JSON.stringify(x)];}
  function one(x){if(!x||!x.i||!x.t)return;var i=at[x.i];if(i===undefined){at[x.i]=rows.length+add.length;all[at[x.i]]=x;add.push(x);}
    else if((x.u||0)>((all[i]||{}).u||0)){all[i]=x;if(i<rows.length)sh.getRange(i+2,1,1,5).setValues([row(x)]);else add[i-rows.length]=x;}}
  tx.forEach(one);if(set.su)one({i:'_set',t:'set',u:set.su,set:set});
  if(add.length)sh.getRange(rows.length+2,1,add.length,5).setNumberFormat('@').setValues(add.map(row));
  var S={};var o=[];all.forEach(function(x){if(!x)return;if(x.i==='_set')S=x.set;else o.push(x);});
  return {tx:o,set:S};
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
  var s=SpreadsheetApp.openById(P.getProperty('SHEET')),g=Utilities.formatDate(new Date(),'Asia/Baghdad','yyyy-MM-dd'),es=Utilities.formatDate(new Date(Date.now()-14*864e5),'Asia/Baghdad','yyyy-MM-dd');
  s.getSheets().forEach(function(h){var n=h.getName(),m=/^Yedek (\d{4}-\d\d-\d\d) /.exec(n);
    if(m){if(m[1]<es)s.deleteSheet(h);}else if((n==='Data'||n.indexOf('U_')===0)&&!s.getSheetByName('Yedek '+g+' '+n))h.copyTo(s).setName('Yedek '+g+' '+n).hideSheet();});
}

/* کلینیکێن مالتایێ — sunucu (Google Apps Script). Dosyada anahtar yok; anahtarlar Script Properties'te durur.
   kur() bir kez çalıştırılır: tabloyu, giriş anahtarını ve günlük yedeği hazırlar. */
var P=PropertiesService.getScriptProperties();
function kur(){
  if(!P.getProperty('SHEET')){var s=SpreadsheetApp.create('Malta Clinics - Dr. Mahdi');var h=s.getSheets()[0];h.setName('Data');h.appendRow(['id','date','type','updated','json']);h.setFrozenRows(1);P.setProperty('SHEET',s.getId());}
  if(!P.getProperty('KEY_OWNER')){var c='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.getUuid()+Utilities.getUuid()),k='';for(var i=0;i<16;i++)k+=(i&&i%4===0?'-':'')+c.charAt((b[i]+256)%c.length);P.setProperty('KEY_OWNER','MAHDI-'+k);}
  if(!ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='yedek';}))ScriptApp.newTrigger('yedek').timeBased().everyDays(1).atHour(3).create();
}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return out({ok:1});}
function doPost(e){
  var q;try{q=JSON.parse(e.postData.contents);}catch(x){return out({bad:1});}
  var k=P.getProperty('KEY_OWNER');
  if(!k||String(q.key||'').toUpperCase()!==k){Utilities.sleep(1500);return out({bad:1});}
  var L=LockService.getScriptLock();L.waitLock(25000);var r;
  try{r=birlestir(q.tx||[],q.set||{});}finally{L.releaseLock();}
  r.docs=doktorlar();return out(r);
}
/* Aynı kaydın en son değişeni kalır; hiçbir satır silinmez (silinen kayıt del:1 olur). */
function birlestir(tx,set){
  var sh=SpreadsheetApp.openById(P.getProperty('SHEET')).getSheetByName('Data'),n=sh.getLastRow()-1,rows=n>0?sh.getRange(2,1,n,5).getValues():[],at={},all=[],add=[];
  rows.forEach(function(r,i){try{var x=JSON.parse(r[4]);at[r[0]]=i;all[i]=x;}catch(e){}});
  function row(x){return [x.i,x.d||'',x.t,x.u||0,JSON.stringify(x)];}
  function one(x){if(!x||!x.i||!x.t)return;var i=at[x.i];if(i===undefined){at[x.i]=rows.length+add.length;all[at[x.i]]=x;add.push(x);}
    else if((x.u||0)>((all[i]||{}).u||0)){all[i]=x;if(i<rows.length)sh.getRange(i+2,1,1,5).setValues([row(x)]);else add[i-rows.length]=x;}}
  tx.forEach(one);if(set.su)one({i:'_set',t:'set',u:set.su,set:set});
  if(add.length)sh.getRange(rows.length+2,1,add.length,5).setNumberFormat('@').setValues(add.map(row));
  var S={};var o=[];all.forEach(function(x){if(!x)return;if(x.i==='_set')S=x.set;else o.push(x);});
  return {tx:o,set:S};
}
/* Doktorların kaydı: yalnız OKUNUR ve yalnız iş/para/randevu gider. Telefon, reçete, sağlık bilgisi ve özel notlar gönderilmez. */
var IZIN={treat:['pat','treat','total','paid','cur'],pay:['ref','amt','cur'],labpay:['lab','amt','cur'],suppay:['sup','amt','cur'],exp:['desc','amt','cur'],jexp:['desc','amt','cur'],salary:['desc','amt','cur'],appt:['pat','time','done']};
function suz(tx){return (tx||[]).filter(function(x){return !x.del&&IZIN[x.t];}).map(function(x){var o={i:x.i,t:x.t,d:x.d,u:x.u};IZIN[x.t].forEach(function(k){if(x[k]!==undefined)o[k]=x[k];});return o;});}
function doktorlar(){
  var o={},u=P.getProperty('SHILAN_URL'),k=P.getProperty('SHILAN_KEY');if(!u||!k)return o;
  try{var j=JSON.parse(UrlFetchApp.fetch(u+'?key='+encodeURIComponent(k),{muteHttpExceptions:true}).getContentText());if(Array.isArray(j.tx))o.shilan={tx:suz(j.tx)};}catch(e){}
  return o;
}
function yedek(){
  var f=DriveApp.getFileById(P.getProperty('SHEET')),it=DriveApp.getFoldersByName('Malta Clinics Yedek'),d=it.hasNext()?it.next():DriveApp.createFolder('Malta Clinics Yedek');
  f.makeCopy('Malta '+Utilities.formatDate(new Date(),'Asia/Baghdad','yyyy-MM-dd'),d);
  var l=d.getFiles(),s=new Date(Date.now()-30*864e5);while(l.hasNext()){var x=l.next();if(x.getDateCreated()<s&&/^Malta \d{4}-/.test(x.getName()))x.setTrashed(true);}
}

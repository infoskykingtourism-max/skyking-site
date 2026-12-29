/* کلینیکێن مالتایێ — hatırlatma göndericisi (maltaimahdi hesabında ayrı Apps Script). Tek işi e-posta göndermek: gelen kutusunu okumaz.
   İlk bağlanan sunucunun anahtarı bir kez kaydedilir (op 'bag'), sonra yalnız o anahtarla gönderir. izin() editörden bir kez çalıştırılır. */
var P=PropertiesService.getScriptProperties();
function izin(){Logger.log('Kalan e-posta: '+MailApp.getRemainingDailyQuota());}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return out({ok:1});}
function doPost(e){
  var q;try{q=JSON.parse(e.postData.contents);}catch(x){return out({bad:1});}
  var k=String(q.k||''),L=LockService.getScriptLock();L.waitLock(20000);
  try{var s=P.getProperty('KEY');if(!s&&q.op==='bag'&&/^[A-Z0-9-]{24,80}$/.test(k)){P.setProperty('KEY',k);s=k;}}finally{L.releaseLock();}
  if(!s||k!==s){Utilities.sleep(1500);return out({bad:1});}
  if(q.op==='bag')return out({ok:true});
  if(q.op!=='gonder'||!/^[^\s,;@]+@[^\s,;@]+$/.test(String(q.to||'')))return out({ok:false});
  MailApp.sendEmail({to:String(q.to),name:String(q.name||'').slice(0,80),subject:String(q.subject||'').slice(0,200),body:String(q.body||''),htmlBody:String(q.html||'')});
  return out({ok:true});
}

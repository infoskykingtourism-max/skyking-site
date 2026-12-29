/* کلینیکێن مالتایێ — hatırlatma göndericisi (klinik Gmail hesabında ayrı Apps Script, web adresi yok).
   Beş dakikada bir sunucudan bekleyen e-postaları alıp gönderir; gelen kutusunu okumaz. Anahtarı kendisi üretir, sunucu ilk bağlananı kaydeder.
   izin() editörden bir kez çalıştırılır. */
var P=PropertiesService.getScriptProperties();
var SUNUCU='https://script.google.com/macros/s/AKfycby8xH0AQWXKBOuRop4PjufVMuAGIk5DlfPf18i7bdCg4nfjJP3x864E86KrgfBqPFM_NQ/exec';
function izin(){
  if(!P.getProperty('KEY'))P.setProperty('KEY',(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').toUpperCase());
  if(!ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='al';}))ScriptApp.newTrigger('al').timeBased().everyMinutes(5).create();
  Logger.log('Baglanti: '+al()+' · Kalan e-posta: '+MailApp.getRemainingDailyQuota());
}
function sor(o){o.op='posta';o.k=P.getProperty('KEY');return JSON.parse(UrlFetchApp.fetch(SUNUCU,{method:'post',contentType:'text/plain',payload:JSON.stringify(o),muteHttpExceptions:true}).getContentText());}
function al(){
  var L=LockService.getScriptLock();if(!L.tryLock(1000))return false;
  try{var r=sor({});if(!r||!r.ok)return false;var g=JSON.parse(P.getProperty('GITTI')||'[]');
    (r.l||[]).forEach(function(m){
      if(g.indexOf(m.id)<0){if(!/^[^\s,;@]+@[^\s,;@]+$/.test(String(m.to||'')))g.push(m.id);
        else try{MailApp.sendEmail({to:m.to,name:m.name,subject:m.subject,body:m.body,htmlBody:m.html});g.push(m.id);}catch(e){Logger.log(e);return;}
        P.setProperty('GITTI',JSON.stringify(g=g.slice(-200)));}
      sor({bitti:m.id});});
    return true;
  }finally{L.releaseLock();}
}

/**
 * Shilan Clinic — haftalık e-posta yedeği (her pazar 12:00, Bağdat saati)
 *
 * KURULUM (bir kez):
 * 1) Shilan'ın Apps Script projesini açın (adresi AKfycbwOT0… ile başlayan proje).
 * 2) Sol tarafta Dosyalar yanındaki + → Komut dosyası → adı: yedek
 * 3) Bu dosyanın tamamını yapıştırın, aşağıdaki ANAHTAR satırına sistemin
 *    anahtarını yazın, Kaydet (💾).
 * 4) Üstteki işlev listesinden "yedekKur" seçin → Çalıştır → izin verin
 *    (Google "doğrulanmamış uygulama" derse: Gelişmiş → … sayfasına git → İzin ver).
 *    Hemen bir deneme yedeği e-postanıza gelir; sonra her pazar kendiliğinden gelir.
 *
 * E-postadaki .json dosyası programa geri yüklenebilir:
 * Ayarlar → Yedek → İçe aktar.
 */

var ANAHTAR = 'shilan-47PB4C428J';   // sistemin erişim anahtarı (değişirse burayı da değiştirin)
var ALICI   = '';                    // boşsa bu Apps Script hesabının e-postasına gider
var WEBAPP  = 'https://script.google.com/macros/s/AKfycbwOT0DZ3MePKVAXWcdApiXfh4QOJoEbQCrbZcrhPb2jg85lNWljGmLNZ6g_cXX2ze8/exec';

function yedekKur() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'haftalikYedek') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('haftalikYedek').timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(12)
    .inTimezone('Asia/Baghdad').create();
  haftalikYedek();
}

function haftalikYedek() {
  var tarih = Utilities.formatDate(new Date(), 'Asia/Baghdad', 'yyyy-MM-dd');
  var res = UrlFetchApp.fetch(WEBAPP + '?key=' + encodeURIComponent(ANAHTAR), { muteHttpExceptions: true, followRedirects: true });
  var metin = res.getContentText();
  var db = null;
  try { db = JSON.parse(metin); } catch (e) {}
  var to = ALICI || Session.getEffectiveUser().getEmail();

  if (!db || !db.tx) {
    MailApp.sendEmail(to, '⚠️ Shilan Clinic – yedek ALINAMADI ' + tarih,
      'Sunucudan veri gelmedi. Büyük ihtimalle ANAHTAR yanlış ya da değişti.\n\nCevap:\n' + metin.slice(0, 500));
    return;
  }

  var kayit = db.tx.filter(function (x) { return !x.del; });
  var hasta = {};
  kayit.forEach(function (x) { if (x.pat) hasta[x.pat] = 1; });
  var dosyalar = [Utilities.newBlob(JSON.stringify(db), 'application/json', 'Shilan-yedek-' + tarih + '.json')];

  // Sunucu bir E-Tabloya bağlıysa onun Excel kopyası da eklenir
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      var x = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx',
        { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
      if (x.getResponseCode() === 200) dosyalar.push(x.getBlob().setName('Shilan-yedek-' + tarih + '.xlsx'));
    }
  } catch (e) {}

  MailApp.sendEmail({
    to: to,
    subject: '🦷 Shilan Clinic – haftalık yedek ' + tarih,
    body: 'Dr. Shilan Fareeq Clinic sisteminin haftalık yedeği ektedir.\n\n' +
          'Kayıt sayısı: ' + kayit.length + '\nHasta sayısı: ' + Object.keys(hasta).length + '\n\n' +
          'Geri yüklemek için: programda Ayarlar → Yedek → İçe aktar → bu .json dosyası.',
    attachments: dosyalar
  });
}

/* Sky King – fiyat sistemi (ortak kod)
   Yönetici: yonetim.html · Çalışan: index.html · Müşteri: teklif.html */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});

  /* ---------- Ayarlar ---------- */
  // 15.12.2026: eski skyking-tours sitesi kaldırıldı; şifreli veride kalan eski adresler yüklenirken skyking-site'a çevrilir
  SK.FIXURL = s => String(s == null ? '' : s).split('infoskykingtourism-max.github.io/skyking-tours/').join('infoskykingtourism-max.github.io/skyking-site/');
  SK.CFG = Object.assign({
    publicUrl: 'public.json',          // müşteri sayfasının okuduğu SATIŞ fiyatları (maliyet yok)
    empUrl: 'emp.enc.json',            // çalışan sayfasının verisi (şifreli, çalışan kodu ile açılır)
    adminUrl: 'admin.enc.json',        // şifreli yönetici verisi
    siteBase: 'https://infoskykingtourism-max.github.io/skyking-site/turkey/',   // istanbul.html vb. sayfaların yeri
    teklifPage: 'teklif.html',
    shortPage: '../g/',               // müşteriye giden kısa link: .../skyking-site/g/#kod
    nights: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], defNights: 6,   // fiyat tablosu (pt) bu gecelerle kayıtlı – değiştirme
    nightsUI: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]           // 05.12.2026: çalışan 2–14 gece seçebilir (2-3 gece tablodan hesaplanır)
  }, SK.CFG || {});

  /* ---------- Küçük yardımcılar ---------- */
  SK.$ = (s, r) => (r || document).querySelector(s);
  SK.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  SK.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  SK.num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
  SK.telTx = p => String(p || '').replace(/^964(\d{3})(\d{3})(\d{4})$/, '0$1 $2 $3');
  SK.tel = v => { let d = String(v || '').replace(/\D/g, '').replace(/^00/, ''); if (/^07\d{9}$/.test(d)) d = '964' + d.slice(1); else if (/^7\d{9}$/.test(d)) d = '964' + d; return d.length >= 11 && d.length <= 15 ? d : ''; };
  SK.uid = () => Math.random().toString(36).slice(2, 9);
  /* 26.12.2026: Beyrut otellerinin tam adı: [kısa ad, İngilizce tam ad, Arapça tam ad]. Bu adlarda "Hotel" silinmez, altında Arapçası da yazılır */
  SK.BEI = [["Caesars Park","Caesars Park Hotel","فندق سيزرز بارك"],["Le Marly","Le Marly Hotel","فندق لو مارلي"],["Orient Queen Homes","Orient Queen Homes Hotel","فندق أورينت كوين هومز"],["WH","WH Hotel Beirut","فندق دبليو إتش بيروت"],["Hildon","Hildon Hotel Beirut","فندق هيلدون بيروت"],["Plaza","Plaza Hotel Beirut","فندق بلازا بيروت"],["Vanda Boutique & Spa","Vanda Boutique Hotel & Spa","فندق فاندا بوتيك آند سبا"],["Madisson","Madisson Hotel","فندق ماديسون"],["The J Spa","The J Hotel & Spa","فندق ومنتجع جيه"],["Queens Suite","Queens Suite Hotel","فندق كوينز سويت"],["Gems","Gems Hotel","فندق جيمز"],["The Parisian","The Parisian Hotel","فندق باريزيان"],["Imperial Suites","Imperial Suites Hotel Beirut","فندق إمبريال سويتس بيروت"],["El Sheikh Suites","El Sheikh Suites Hotel","فندق الشيخ سويتس"],["Mediterranee","Mediterranee Hotel Beirut","فندق مديتراني بيروت"],["Princessa","Princessa Hotel","فندق برنسيسا"],["Reston","Reston Hotel","فندق ريستون"],["Bel Azur","Bel Azur Hotel & Beach Resort","فندق ومنتجع بيل أزور"],["Portaluna","Portaluna Hotel & Resort","فندق ومنتجع بورتالونا"],["Beverly Beach","Beverly Beach Hotel","فندق بيفرلي بيتش"],["Lancaster Raouche","Lancaster Hotel Raouche","فندق لانكستر الروشة"],["Crowne Plaza","Crowne Plaza Beirut by IHG","فندق كراون بلازا بيروت"],["Four Points by Sheraton","Four Points by Sheraton Le Verdun","فندق فور بوينتس باي شيراتون فردان"],["Warwick Palm Beach","Warwick Palm Beach Hotel","فندق وارويك بالم بيتش"],["Ramada Downtown","Ramada by Wyndham Downtown Beirut","فندق رمادا باي ويندام داون تاون بيروت"],["Raouche Arjaan by Rotana","Raouche Arjaan by Rotana Hotel","فندق روشة أرجان من روتانا"],["Coral Beach","Coral Beach Hotel & Resort Beirut","فندق ومنتجع كورال بيتش بيروت"],["Radisson Blu Martinez","Radisson Blu Martinez Hotel Beirut","فندق راديسون بلو مارتينيز بيروت"],["Gefinor Rotana","Gefinor Rotana Hotel","فندق جفينور روتانا"],["Radisson Blu Verdun","Radisson Blu Hotel Beirut Verdun","فندق راديسون بلو بيروت فردان"]];
  const FULL = {}; SK.BEI.forEach(([, e, a]) => FULL[e.toLowerCase()] = [e, a]);
  SK.arN = s => (FULL[String(s == null ? '' : s).trim().toLowerCase()] || [])[1] || '';
  SK.hnH = s => { const a = SK.arN(s); return SK.esc(SK.hname(s)) + (a ? `<span dir="rtl" style="display:block;font-size:.86em;font-weight:600;opacity:.85;white-space:normal;line-height:1.35">${SK.esc(a)}</span>` : ''); };
  SK.beiFull = h => { const x = SK.BEI.find(z => z[0].toLowerCase() === String(h.name || '').trim().toLowerCase()); if (x) { h.name = x[1]; h.site = x[1] + '|' + h.loc; } };
  // Otel adı: "Hotel/Otel" kelimesi çıkar, her kelimenin baş harfi büyük (yönetici nasıl yazarsa yazsın)
  SK.hname = s => { const o = String(s == null ? '' : s).trim(); if (!o) return o; if (FULL[o.toLowerCase()]) return FULL[o.toLowerCase()][0];
    let r = o.replace(/(^|[^\p{L}])(hotels?|hotell|otel|oteli|otelleri)(?=$|[^\p{L}])/giu, '$1').replace(/\s+/g, ' ')
      .replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\(\)/g, '').replace(/^[\s&|,.\-–]+|[\s&|,.\-–]+$/g, '').trim();
    if (!r) r = o;
    return r.replace(/(^|[\s(\-–\/&.])(\p{Ll})/gu, (m, a, b) => a + b.toLocaleUpperCase('tr')); };
  // uygundan pahalıya (fiyatı olmayan sonda)
  SK.byPrice = (rows, f) => rows.map((r, i) => [r, i]).sort((a, b) => { const x = f(a[0]), y = f(b[0]); return (x == null ? Infinity : x) - (y == null ? Infinity : y) || a[1] - b[1]; }).map(z => z[0]);
  const KU_DIG = '٠١٢٣٤٥٦٧٨٩';
  SK.kuNum = n => String(n);   // Kawar: bütün rakamlar İngilizce (0-9) olsun
  SK.today = (plus = 0) => { const t = new Date(); t.setDate(t.getDate() + plus); return t.getFullYear() + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0'); };
  SK.fmtD = d => d ? `${d.slice(6, 8)}/${d.slice(4, 6)}/${d.slice(0, 4)}` : '';
  SK.money = v => (v == null || v === '' || !isFinite(v)) ? '—' : '$' + Math.ceil(v).toLocaleString('en-US');

  /* ---------- Dil metinleri (müşteri ve çalışan) ---------- */
  SK.T = {
    ku: {
      pickT: 'گەشتا خۆ هەلبژێرە', pickS: 'ل سەر ئێکێ کلیک بکە دا هەمی زانیاریان ببینی', from: 'بها ژ', more: 'هەمی زانیاریان ببینە', back: 'هەمی گەشت', shareM: '✈️ *Skyking Tourism*\n{p}\n\nل سەر لینکی کلیک بکە و گەشتا خۆ هەلبژێرە 👇\n{u}', want: 'من ئەڤە دڤێت', wantM: 'سلاڤ، من ئەڤ هوتێلە دڤێت 👇', dep: 'چوون', ret: 'زڤڕین', pp: 'بها بۆ ئێک کەسی', opt: 'بژاردە',
      r_dbl: 'ژورا دو نەفەری – {n}', r_sgl: 'ژورا سینگل – {n}', r_tpl: 'ژورا سێ نەفەری – {n}', share_h: '✈️ *Skyking Tourism*\n{p}\n\nبۆ دیتنا هوتێلان و بهایێن وان ل سەر لینکی کلیک بکە 👇\n{u}',
      dbl: 'بهایێ ئێک کەس د ژورا دو نەفەریڤە', sgl: 'ژورا سینگل', inf: 'زاروک 0-2 سالی', c26: 'زاروک 2-6 سالی', c26s: '(بێ تەخت)',
      c612: 'زاروک 6-12 سالی', c612s: '(ب تەخت)', s_dbl: 'بهایێ ئێک کەس د ژورا دو نەفەریڤە', h_dbl: 'بهایێ ئێک کەس|د ژورا دو نەفەریڤە', s_sgl: 'ژورا سینگل', s_inf: 'زاروک 0-2', s_c26: 'زاروک 2-6', s_c612: 'زاروک 6-12', incTitle: 'بها پێکدهێت ژ',
      perPerson: 'بها بۆ ئێک کەسی', hotel: 'ناڤێ هوتێلێ', loc: 'جهێ هوتێلێ', no: 'ژمارە',
      prices: 'بها و هوتێل', pricesSub: 'بهایێ گروپی و هوتێلا ببینە', program: 'پرۆگرام', programSub: 'گەشتێن ڕۆژانە و بهایێن وان',
      video: 'ڤیدیۆ', map: 'نەخشە', social: 'پەیج', dateOf: 'بهایێن ڕۆژا {d}',
      invalid: 'ئەڤ لینکە نە دروستە. بۆ بهایان پەیوەندیێ ب مە بکە.', note: 'تێبینی: ئەڤ بهایێن تو د بینی یێن ئەڤروکەنە.',
      book: 'هیڤیە ب واتسئاپی زانیاریان بدە بۆ تۆمارکرنێ', s_vid: 'ڤیدیۆ', s_map: 'لوکەیشن', loading: '...چاڤەڕێ بە', free: 'بەلاش', allPhotos: 'هەمی هوتێل و وێنە و جهێن گەشتێ',
      pool: 'مسبح', kitchen: 'مطبخ', park: 'پارکینگ', h_inf: 'زاروک|0-2 سالی', h_c26: 'زاروک 2-6|(بێ تەخت)', h_c612: 'زاروک 6-12|(ب تەخت)',
      progEmpty: 'پرۆگرامێ تمام ل سەر لاپەڕێ مە یێ گەشتێ یە', vip: 'هوتێلێن VIP – لوکس', vipSub: 'بو حجزکرنا ڤان هوتێلا پێدڤیە وێنێ هوتێلێ ب واتساپی بو مە ڤرێکەی دا زانیاریێن بهای ب دەینە هەوەیێن بەرێز.',
      askPrice: 'بها بپرسە', vOn: 'دەنگی ب ڕاوەستینە', vOff: 'گوهداری بکە',
      share: '✈️ *Skyking Tourism*\n{p}\n\nبۆ دیتنا بها، هوتێل و پرۆگرامێ گەشتێ ل سەر لینکی کلیک بکە 👇\n{u}', bookMsg: 'سلاڤ، من دڤێت جهی بگرم: {p} – {h}'
    },
    ar: {
      pickT: 'اختر رحلتك', pickS: 'اضغط على إحداها لمشاهدة كل المعلومات', from: 'السعر من', more: 'شاهد كل المعلومات', back: 'كل الرحلات', shareM: '✈️ *Skyking Tourism*\n{p}\n\nاضغط على الرابط واختر رحلتك 👇\n{u}', want: 'أريد هذا', wantM: 'مرحباً، أريد هذا الفندق 👇', dep: 'الذهاب', ret: 'العودة', pp: 'السعر للشخص الواحد', opt: 'الخيار',
      r_dbl: 'غرفة لشخصين – {n}', r_sgl: 'غرفة سنغل – {n}', r_tpl: 'غرفة ثلاثية – {n}', share_h: '✈️ *Skyking Tourism*\n{p}\n\nاضغط على الرابط لمشاهدة الفنادق وأسعارها 👇\n{u}',
      dbl: 'سعر الشخص في غرفة لشخصين', sgl: 'غرفة سنغل', inf: 'طفل 0-2 سنة', c26: 'طفل 2-6 سنوات', c26s: '(بدون سرير)',
      c612: 'طفل 6-12 سنة', c612s: '(مع سرير)', s_dbl: 'سعر الشخص في غرفة لشخصين', h_dbl: 'سعر الشخص|في غرفة لشخصين', s_sgl: 'غرفة سنغل', s_inf: 'طفل 0-2', s_c26: 'طفل 2-6', s_c612: 'طفل 6-12', incTitle: 'السعر يشمل',
      perPerson: 'السعر للشخص الواحد', hotel: 'اسم الفندق', loc: 'موقع الفندق', no: 'رقم',
      prices: 'الأسعار والفنادق', pricesSub: 'شاهد أسعار المجموعة والفنادق', program: 'البرنامج', programSub: 'الرحلات اليومية وأسعارها',
      video: 'فيديو', map: 'الخريطة', social: 'الصفحة', dateOf: 'أسعار يوم {d}',
      invalid: 'هذا الرابط غير صحيح. تواصل معنا للحصول على الأسعار.', note: 'ملاحظة: هذه الأسعار هي أسعار اليوم.',
      book: 'يرجى إرسال معلوماتك عبر واتساب للتسجيل', s_vid: 'فيديو', s_map: 'الموقع', loading: '...يرجى الانتظار', free: 'مجاناً', allPhotos: 'كل الفنادق والصور وأماكن الرحلات',
      pool: 'مسبح', kitchen: 'مطبخ', park: 'موقف سيارات', h_inf: 'طفل|0-2 سنة', h_c26: 'طفل 2-6|(بدون سرير)', h_c612: 'طفل 6-12|(مع سرير)',
      progEmpty: 'البرنامج الكامل موجود على صفحتنا', vip: 'فنادق VIP – فاخرة', vipSub: 'لحجز هذه الفنادق يرجى إرسال صورة الفندق إلينا عبر واتساب لنزوّدكم بمعلومات الأسعار.',
      askPrice: 'اسأل عن السعر', vOn: 'إيقاف الصوت', vOff: 'استمع',
      share: '✈️ *Skyking Tourism*\n{p}\n\nاضغط على الرابط لمشاهدة الأسعار والفنادق وبرنامج الرحلة 👇\n{u}', bookMsg: 'مرحباً، أريد الحجز: {p} – {h}'
    }
  };
  SK.L = (lang, k, vars) => { let s = (SK.T[lang] || SK.T.ku)[k] || k; for (const [a, b] of Object.entries(vars || {})) s = s.replace('{' + a + '}', b); return s; };
  SK.tx = (o, lang) => (o && typeof o === 'object') ? (o[lang] || o.ku || o.tr || '') : (o || '');

  /* ---------- Gidiş şekilleri ve otomatik yazılar ---------- */
  SK.TYPES = {
    sirnak: { tr: 'Şırnak\'tan (uçak + Duhok–Şırnak otobüs)', ku: '✈️ ژ شرناخێ', useBus: true, useTr: true },
    erbil: { tr: 'Erbil\'den (uçak)', ku: '✈️ ژ هەولێرێ', useBus: false, useTr: true },
    // 25.12.2026: Mardin – İstanbul grubunda; oteller Şırnak ile aynı, Duhok–Mardin otobüs fiyatını çalışan yazar
    mardin: { tr: 'Mardin\'den (uçak + Duhok–Mardin otobüs)', ku: '✈️ ژ ماردینێ', useBus: true, useTr: true },
    bus: { tr: 'Otobüsle (Duhok–İstanbul)', ku: '🚌 ب پاسێ', useBus: false, useTr: false },
    // Yılbaşı: kendi otel fiyatları var (otel.ny), gidiş şekli yönetici sayfasından seçilir (rule.via)
    yilbasi: { tr: '🎄 Yılbaşı', ku: '🎄 سەرێ ساڵێ', season: 'ny', useBus: true, useTr: true },
    // Sadece otel: oda başı gecelik fiyat + oda başı komisyon (program yok, bilet yok)
    hotel: { tr: '🏨 Sadece otel', ku: '🏨 تنێ هوتێل', roomOnly: true, useBus: false, useTr: false },
    // Sadece otel – Yılbaşı: Yılbaşı oda fiyatları (otel.ny) + oda başı komisyon
    nyhotel: { tr: '🏨 Sadece otel – 🎄 Yılbaşı', ku: '🏨 تنێ هوتێل – 🎄 سەرێ ساڵێ', roomOnly: true, season: 'ny', useBus: false, useTr: false },
    // Antalya: Diyarbakır'dan uçak + Duhok–Diyarbakır otobüsü
    diyarbakir: { tr: 'Diyarbakır\'dan (uçak + Duhok–Diyarbakır otobüs)', ku: '✈️ ژ دیاربەکرێ', useBus: true, useTr: true }
  };
  SK.withMar = pub => { ((pub && pub.dests) || []).forEach(d => { if (d.id !== 'istanbul' || !d.rules) return; const i = d.rules.findIndex(r => r.type === 'sirnak' && r.active !== false);
    if (i < 0 || d.rules.some(r => r.type === 'mardin')) return; d.rules.splice(i + 1, 0, Object.assign({}, d.rules[i], { type: 'mardin' })); if (d.pt && d.pt.sirnak) d.pt.mardin = d.pt.sirnak; }); return pub; };
  SK.viaOf = (dest, type) => { if (!(SK.TYPES[type] || {}).season) return type; if (SK.TYPES[type].roomOnly) return 'hotel'; const r = ((dest && dest.rules) || []).find(x => x.type === type) || {}; return SK.TYPES[r.via] && !SK.TYPES[r.via].season ? r.via : 'sirnak'; };
  // Yılbaşı için otelin o sezona ait fiyatları; boş masraflar normal rakamdan gelir
  SK.SEASONK = ['sgl', 'dbl', 'tpl', 'fam', 'con', 'valid', 'bus', 'trD', 'com', 'trS'];
  SK.hotelFor = (h, type) => { const T = SK.TYPES[type] || {}; if (!T.season) return h; const z = h[T.season] || {}, r = Object.assign({}, h);
    // Yılbaşı: sadece yöneticinin Yılbaşı fiyatı yazdığı oteller görünür (normal fiyat kullanılmaz)
    ['sgl', 'dbl', 'tpl', 'fam', 'con', 'valid'].forEach(k => { r[k] = z[k] != null && z[k] !== '' ? z[k] : (k === 'valid' || k === 'fam' || k === 'con' ? '' : null); });
    ['bus', 'trD', 'com', 'trS'].forEach(k => { if (SK.num(z[k]) != null) r[k] = SK.num(z[k]); });
    return r; };
  SK.CITY = {
    istanbul: { tr: 'İstanbul', ku: 'ئیستەنبولێ', ku0: 'ئیستەنبول', ar: 'إسطنبول' },
    trabzon: { tr: 'Trabzon', ku: 'ترابزونێ', ku0: 'ترابزون', ar: 'طرابزون' },
    beirut: { tr: 'Beyrut', ku: 'بەیروتێ', ku0: 'بەیروت', ar: 'بيروت' },
    antalya: { tr: 'Antalya', ku: 'ئەنتالیایێ', ku0: 'ئەنتالیا', ar: 'أنطاليا' },
    'ist-tra': { tr: 'İstanbul + Trabzon', ku: 'ئیستەنبول و ترابزونێ', ku0: 'ئیستەنبول + ترابزون', ar: 'إسطنبول وطرابزون' },
    'ist-ant': { tr: 'İstanbul + Antalya', ku: 'ئیستەنبول و ئەنتالیایێ', ku0: 'ئیستەنبول + ئەنتالیا', ar: 'إسطنبول وأنطاليا' },
    'ant-tra': { tr: 'Antalya + Trabzon', ku: 'ئەنتالیا و ترابزونێ', ku0: 'ئەنتالیا + ترابزون', ar: 'أنطاليا وطرابزون' },
    'ist-ant-tra': { tr: 'İstanbul + Antalya + Trabzon', ku: 'ئیستەنبول و ئەنتالیا و ترابزونێ', ku0: 'ئیستەنبول + ئەنتالیا + ترابزون', ar: 'إسطنبول وأنطاليا وطرابزون' }
  };
  /* 26.12.2026: Beyrut (Lübnan) – sadece Erbil'den; 1–15 gece, hazır 7; hot = uçağın genelde olduğu geceler (yeşil) */
  SK.NUI = { beirut: { list: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], def: 7, hot: [2, 3, 4, 5, 7, 9, 10, 11, 12, 14] } };
  SK.nui = id => SK.NUI[id] || { list: SK.CFG.nightsUI || SK.CFG.nights, def: SK.CFG.defNights, hot: [] };
  SK.IMD = { istanbul: 'ism', beirut: 'bem' };   // "elle" bölümü olan hazır otelli gruplar ve link kodları
  SK.destCode = d => d.code || String(d.id).slice(0, 3);
  SK.isManual = d => !!(d && (d.mode === 'manual' || d.mode === 'multi'));   // Antalya, Trabzon, çok şehirli: fiyatı çalışan yazar
  /* İstanbul – elle: çalışan otel adı + 6 gecelik fiyat yazar; bilet, transfer, pas ve komisyon kendiliğinden eklenir (Antalya gibi).
     İstanbul grubunun kendi verisinden türetilir (otel listesi, masraflar, çocuk fiyatları); program ve sesler İstanbul'un kendisi. */
  SK.istMan = d => { if (!d || SK.isManual(d)) return null; const c = d.costs, nm = SK.num;
    return { id: d.id + '-m', code: SK.IMD[d.id], base: d.id, mode: 'manual', name: d.name, page: d.page, cities: [d.id],
      ...(c ? { costs: [{ tr: nm(c.trD) || 0, trS: nm(c.trS), bus: nm(c.bus) || 0 }], com: nm(c.com) || 0, legs: {} } : {}),
      rules: (d.rules || []).filter(r => ['sirnak', 'mardin', 'erbil', 'bus'].includes(r.type) && r.active !== false).map(r => ({ type: r.type, active: true, inf: r.inf, c26: r.c26, c612: r.c612 })),
      list: (d.hotels || []).filter(h => h.active !== false && h.name).map(h => ({ n: h.name, l: h.loc || '', c: d.id })) }; };
  SK.findDest = (dests, code) => (dests || []).find(d => d.id === code) || (dests || []).find(d => SK.destCode(d) === code)
    || (() => { const b = Object.keys(SK.IMD).find(k => SK.IMD[k] === code); return b ? SK.istMan((dests || []).find(d => d.id === b)) : null; })();
  // çalışanın yazdığı seçenekler: [{h:[liste no...], p: biletsiz fiyat}] → müşteri: otel(ler) + tek fiyat (p + bilet)
  // Antalya / Trabzon / çok şehirli: Şırnak 6 gece 7 gün · Erbil 7 gece 8 gün · Otobüs 6 gece 7 gün
  SK.NIGHTS_M = { sirnak: 6, erbil: 7, bus: 6, diyarbakir: 6 };
  // varsayılan [gece, gün] – çalışan değiştirebilir (Antalya Erbil: 7 gece 7 gün)
  SK.defND = (d, type) => { const nb = d && SK.NUI[d.base || d.id], v = nb ? [nb.def, nb.def + 1] : null; const n = (d && d.base ? null : SK.NIGHTS_M[type]) || SK.CFG.defNights; return v || [n, n + 1]; };   // İstanbul – elle: hep 6 gece
  // otel fiyatına eklenenler (çalışan sayfasında hesaplanır, linke toplam olarak yazılır):
  // Şırnak: Duhok–Şırnak pas + transfer (gidiş-dönüş) · Erbil: transfer · Otobüs: transfer   (+ bilet/otobüs fiyatı)
  /* Otobüs gidiş / dönüş (Antalya + çok şehirli gruplar; İstanbul ve Trabzon eskisi gibi):
     gidiş: s = Duhok→Şırnak, d = Duhok→Diyarbakır, x = yok · dönüş: s = Şırnak→Duhok, d = Diyarbakır→Duhok, x = yok
     fiyatlar yönetimde tek yerde (kişi başı): sg/sr Şırnak gidiş/dönüş, dg/dr Diyarbakır gidiş/dönüş */
  SK.MBUS = 40;   // Duhok–Mardin–Duhok kişi başı (yönetimde değişir: İstanbul costs.mbus)
  SK.LEG_DEF = { sg: 10, sr: 15, dg: 20, dr: 25 };
  SK.legOK = (d, type) => SK.isManual(d) && (type === 'bus' || (!d.base && (type === 'sirnak' || type === 'diyarbakir')));   // İstanbul (elle): sadece otobüs grubunda gidiş / dönüş seçilir
  SK.legDef = (d, type) => type === 'diyarbakir' ? 'dd' : type === 'bus' ? 'bb' : 'ss';
  SK.legOpts = (d, type) => type === 'bus' ? ['b', 'x'] : ['s', 'd', 'x'];   // b = Duhok ↔ şehir otobüsle (fiyatı otobüs biletinde)
  SK.legsOf = (d, type, bl) => { if (!SK.legOK(d, type)) return null; const o = SK.legOpts(d, type), b = String(bl || '');
    return b === 'cc' || (b.length === 2 && o.includes(b[0]) && o.includes(b[1])) ? b : SK.legDef(d, type); };   // cc = çalışanın kendi yazdığı otobüs (fiyatı elle)
  SK.legPrice = (d, k) => { if (k[0] === 'b') return 0; const L = Object.assign({}, SK.LEG_DEF, d.legs || {}); return SK.num(L[k]) || 0; };
  SK.busM = (d, type, bl, bp) => { const lg = SK.legsOf(d, type, bl);
    if (lg === 'cc') return SK.num(bp) || 0;
    if (lg) return (lg[0] !== 'x' ? SK.legPrice(d, lg[0] + 'g') : 0) + (lg[1] !== 'x' ? SK.legPrice(d, lg[1] + 'r') : 0);
    return type === 'sirnak' ? (SK.num(((d.costs || [])[0] || {}).bus) || 0) : type === 'diyarbakir' ? (SK.num(d.dbus) != null ? SK.num(d.dbus) : (SK.num(((d.costs || [])[0] || {}).bus) || 0)) : 0; };
  // transfer kişi başı (sg: sinGle oda → single transferi) + otobüs + komisyon (çalışan değiştirebilir)
  SK.trM = (d, sg) => (d.costs || []).reduce((a, c) => a + (sg && SK.num(c.trS) != null ? SK.num(c.trS) : (SK.num(c.tr) || 0)), 0);
  SK.addM = (d, type, bl, bp, sg, com) => (d.base && !(SK.TYPES[type] || {}).useTr ? 0 : SK.trM(d, sg)) + SK.busM(d, type, bl, bp) + (SK.num(com) || 0);   // İstanbul otobüsle: transfer yok (normal hesap gibi)
  SK.quoteM = function (dest, type, ticket, opts, nights, days, bl, bt) {
    const nd = SK.defND(dest, type), P = SK.pkgAuto(dest, type, +nights || nd[0], +days || (+nights ? +nights + 1 : nd[1]), bl, bt), t = +ticket || 0, L = dest.list || [];
    const rule = (dest.rules || []).find(r => r.type === type) || {};
    const kid = (r, D, minusOk) => { if (!r || !r.m || r.m === 'none') return null; if (r.m === 'minus' && minusOk) return D - (SK.num(r.v) || 0); return (SK.num(r.v) || 0) + (r.tk ? t : 0); };
    const rows = (opts || []).map(o => { const D = o.p == null ? null : +o.p + t; return { hs: (o.h || []).map(i => (i && typeof i === 'object') ? i : L[i]).filter(Boolean), p: o.p == null ? null : +o.p, v: D == null ? null : Math.ceil(D),
      k: [...(D == null ? [null, null, null] : [kid(rule.inf, D, false), kid(rule.c26, D, true), kid(rule.c612, D, true)]), o.s == null ? null : +o.s + t].map(x => x == null ? null : Math.ceil(x)) }; }).filter(r => r.hs.length && (r.p == null ? r.k[3] != null : !isNaN(r.p)));
    const hasS = rows.some(r => r.k[3] != null), hasP = rows.some(r => r.v != null);
    // sütunlar: kişi başı + çocuklar (yönetici sayfasında açık olanlar)
    const lab = [...(hasP || !hasS ? [[hasS ? 's_dbl' : 'pp', -1]] : []), ...(hasS ? [['s_sgl', 3]] : []), ...[['s_inf', 0], ['s_c26', 1], ['s_c612', 2]].filter(([, j]) => { const r = [rule.inf, rule.c26, rule.c612][j]; return r && r.m && r.m !== 'none'; })];
    return { P, rows: SK.byPrice(rows, r => r.v != null ? r.v : r.k[3]), lab, manual: true, multi: dest.mode === 'multi' };
  };
  const arNights = n => n == 1 ? 'ليلة واحدة' : n == 2 ? 'ليلتان' : n >= 3 && n <= 10 ? `${SK.kuNum(n)} ليالٍ` : `${SK.kuNum(n)} ليلة`;
  const arDays = n => n == 2 ? 'يومان' : n >= 3 && n <= 10 ? `${SK.kuNum(n)} أيام` : `${SK.kuNum(n)} يوماً`;
  SK.pkgAuto = function (dest, type, nights, days, bl, bt) {
    const n = +nights || SK.CFG.defNights, g = +days || n + 1, k = SK.kuNum, ny = !!(SK.TYPES[type] || {}).season, type0 = type;
    type = SK.viaOf(dest, type); const T = SK.TYPES[type] || SK.TYPES.sirnak;
    const c = SK.CITY[dest.id] || SK.CITY[dest.base] || { tr: dest.name.tr, ku: dest.name.ku || dest.name.tr, ku0: dest.name.ku || dest.name.tr, ar: dest.name.ar || dest.name.tr };
    const kuMid = type === 'bus' ? ' ب پاسێ' : type === 'mardin' ? ' ژ ماردینێ' : type === 'erbil' ? ' ژ هەولێرێ' : type === 'diyarbakir' ? ' ژ دیاربەکرێ' : ' ژ شرناخێ';   // 07.12.2026: nereden gittiği hep başlıkta
    const arMid = type === 'bus' ? ' بالباص' : type === 'mardin' ? ' من ماردين' : type === 'erbil' ? ' من أربيل' : type === 'diyarbakir' ? ' من ديار بكر' : ' من شرناخ';
    const trMid = type === 'bus' ? ' otobüsle' : type === 'mardin' ? ' Mardin\'den' : type === 'erbil' ? ' Erbil\'den' : type === 'diyarbakir' ? ' Diyarbakır\'dan' : ' Şırnak\'tan';
    const inc = {
      ku: { plane: 'پلێتا فڕۆکێ (چوون و هاتن)', vip: 'ترانسفێر ژ فڕۆکەخانێ بۆ هوتێلێ و بەروڤاژی ب مارسدسا VIP یا تایبەت', nights: `${k(n)} شەڤ و ${k(g)} ڕۆژ`, hotel: 'هوتێل دگەل تێشتێ', guide: 'رێبەرێ گەشتیاری یێ یاسایی', busS: 'پاس ژ دهۆکێ بۆ شرناخێ (چوون و هاتن)', busD: 'پاس ژ دهۆکێ بۆ دیاربەکرێ (چوون و هاتن)', busMr: 'پاس ژ دهۆکێ بۆ ماردینێ (چوون و هاتن)', busI: `پاس ژ دهۆکێ بۆ ${c.ku} (چوون و هاتن)` },
      ar: { plane: 'تذكرة الطيران (ذهاب وعودة)', vip: 'نقل من المطار إلى الفندق وبالعكس بسيارة مرسيدس VIP خاصة', nights: `${arNights(n)} و${arDays(g)}`, hotel: 'فندق مع الفطور', guide: 'مرشد سياحي مرخّص', busS: 'باص من دهوك إلى شرناخ (ذهاب وعودة)', busD: 'باص من دهوك إلى ديار بكر (ذهاب وعودة)', busMr: 'باص من دهوك إلى ماردين (ذهاب وعودة)', busI: `باص من دهوك إلى ${c.ar} (ذهاب وعودة)` }
    };
    const BEI = (dest.base || dest.id) === 'beirut';   // Beyrut: ortak transfer (VIP değil), rehber yazılmaz
    if (BEI) { inc.ku.vip = 'ترانسفێر ژ فڕۆکەخانێ بۆ هوتێلێ و بەروڤاژی'; inc.ar.vip = 'نقل من المطار إلى الفندق وبالعكس'; }
    if (T.roomOnly) return {
      type: type0, via: type, nights: n, roomOnly: true, useBus: false, useTr: false,
      name: ny
        ? { tr: `${c.tr} – Yılbaşı sadece otel ${n} gece`, ku: `هوتێلێن ${c.ku} – سەرێ ساڵێ ${k(n)} شەڤ`, ar: `فنادق ${c.ar} – رأس السنة ${arNights(n)}` }
        : { tr: `${c.tr} – sadece otel ${n} gece`, ku: `هوتێلێن ${c.ku} ${k(n)} شەڤ`, ar: `فنادق ${c.ar} ${arNights(n)}` },
      nTxt: { ku: `${k(n)} شەڤ`, ar: arNights(n) },
      ticketName: { tr: 'Bilet', ku: 'پلێت' },
      includes: { ku: [], ar: [] }
    };
    const lg = SK.legsOf(dest, type0, bl), multi = dest.mode === 'multi';
    const LEG = {
      ku: { b: c.ku, s: 'شرناخێ', d: 'دیاربەکرێ', rt: x => `پاس ژ دهۆکێ بۆ ${x} (چوون و هاتن)`, go: x => `چوون: پاس ژ دهۆکێ بۆ ${x}`, ret: x => `زڤڕین: پاس ژ ${x} بۆ دهۆکێ` },
      ar: { b: c.ar, s: 'شرناخ', d: 'ديار بكر', rt: x => `باص من دهوك إلى ${x} (ذهاب وعودة)`, go: x => `الذهاب: باص من دهوك إلى ${x}`, ret: x => `العودة: باص من ${x} إلى دهوك` }
    };
    const busL = l => { if (!lg) return [type === 'mardin' ? inc[l].busMr : type === 'diyarbakir' ? inc[l].busD : inc[l].busS]; const W = LEG[l];
      if (lg === 'cc') return String(bt || '').split('\n').map(x => x.trim()).filter(Boolean);
      if (lg[0] !== 'x' && lg[0] === lg[1]) return [W.rt(W[lg[0]])];
      return [lg[0] !== 'x' ? W.go(W[lg[0]]) : '', lg[1] !== 'x' ? W.ret(W[lg[1]]) : ''].filter(Boolean); };
    // çok şehirli: şehirler arası uçak + her şehirde havalimanı–otel VIP Mercedes
    const cn = l => (dest.cities || []).map(x => l === 'ar' ? (SK.CITY[x] || {}).ar : (SK.CITY[x] || {}).ku0).filter(Boolean).join(' – ');
    const mid = l => !multi ? [] : l === 'ar'
      ? [`التنقل بين المدن بالطائرة أيضاً (${cn(l)})`, 'في جميع المدن: نقل من المطار إلى الفندق وبالعكس بسيارة مرسيدس VIP خاصة']
      : [`ژ باژێرەکی بۆ باژێرەکێ دی ژی ب فڕۆکێیە (${cn(l)})`, 'ل هەمی باژێران: ترانسفێر ژ فڕۆکەخانێ بۆ هوتێلێ و بەروڤاژی ب مارسدسا VIP یا تایبەت'];
    const list = l => { const i = inc[l]; return type === 'bus' ? [...(lg ? busL(l) : [i.busI]), ...mid(l), i.nights, i.hotel, i.guide] : type === 'erbil' ? [i.plane, ...(multi ? mid(l) : [i.vip]), i.nights, i.hotel, ...(BEI ? [] : [i.guide])] : [...busL(l), i.plane, ...(multi ? mid(l) : [i.vip]), i.nights, i.hotel, i.guide]; };
    return {
      type: type0, via: type, nights: n, days: g, lg, useBus: T.useBus, useTr: T.useTr,
      name: ny
        ? { tr: `${c.tr} Yılbaşı ${n} gece ${g} gün`, ku: `گروپێ سەرێ ساڵێ ${c.ku}${kuMid} ${k(n)} شەڤ و ${k(g)} روژ`, ar: `مجموعة رأس السنة ${c.ar}${arMid} ${arNights(n)} و${arDays(g)}` }
        : { tr: `${c.tr}${trMid} ${n} gece ${g} gün`, ku: `گروپێ ${c.ku}${kuMid} ${k(n)} شەڤ و ${k(g)} روژ`, ar: `مجموعة ${c.ar}${arMid} ${arNights(n)} و${arDays(g)}` },
      ticketName: type === 'bus' ? { tr: 'Otobüs bileti', ku: 'پلێتا پاسێ' } : { tr: 'Uçak bileti', ku: 'پلێتا فڕۆکێ' },
      includes: { ku: list('ku'), ar: list('ar') }
    };
  };

  /* ---------- Hesap (Excel ile aynı) ----------
     Double (kişi başı) = komisyon + transfer + pas + oda(double)/2 × gece + bilet
     Single             = komisyon + transfer single + pas + oda(single) × gece + bilet
     0-2 yaş            = sabit (+ bilet, seçiliyse) · 2-6 / 6-12 yaş = double − indirim veya sabit   */
  /* ov: bu teklif için çalışanın değiştirdiği masraflar {com, bus, trD, trS} (kaydedilmez, sadece linkte) */
  /* 26.12.2026: Beyrut – transfer araç fiyatıdır: single hepsini öder, double ikiye bölünür, çocuk (2-12) varsa üçe bölünür.
     Çocuğun payı double payından küçükse aradaki fark çocuk fiyatından otomatik düşer (110/2 = 55, 110/3 = 37 → 18). 27.12.2026: bütün Beyrut otellerinde aynı (55 / 110). */
  SK.kidX = (dest, h) => { if (SK.num(h.kx) != null) return SK.num(h.kx); if (!dest || dest.id !== 'beirut') return 0;
    const D = SK.num(h.trD), S = SK.num(h.trS); if (D == null || S == null) return 0;
    return Math.max(0, D - Math.ceil(S / 3)); };
  SK.calc = function (dest, rule, h, nights, ticket, ov) {
    const c = dest.costs || {}, n = +nights || 0, T = SK.TYPES[SK.viaOf(dest, rule.type)] || SK.TYPES.sirnak;
    h = SK.hotelFor(h, rule.type);
    if (ov != null && typeof ov !== 'object') ov = { com: ov };
    if (T.roomOnly) {   // oda fiyatı (1 gece) + oda başı komisyon
      const rc = (ov && SK.num(ov.com) != null) ? SK.num(ov.com) : (SK.num(rule.com) || 0);
      const r = k => SK.num(h[k]) == null ? null : Math.ceil((SK.num(h[k]) + rc) * Math.max(1, n));   // (oda + komisyon) × gece
      return [r('dbl'), r('sgl'), r('tpl'), null, null];
    }
    const pick = k => (ov && SK.num(ov[k]) != null) ? SK.num(ov[k]) : SK.num(h[k]) != null ? SK.num(h[k]) : (SK.num(c[k]) || 0);
    const com = pick('com');
    const bus = T.useBus ? pick('bus') : 0, trD = T.useTr ? pick('trD') : 0, trS = T.useTr ? pick('trS') : 0;
    const dbl = SK.num(h.dbl), sgl = SK.num(h.sgl), t = +ticket || 0;
    const D = dbl == null ? null : com + trD + bus + dbl / 2 * n + t;
    const S = sgl == null ? null : com + trS + bus + sgl * n + t;
    const kid = (r, minusOk) => {
      if (!r || r.m === 'none' || D == null) return null;
      if (r.m === 'minus' && minusOk) return D - (SK.num(r.v) || 0) - SK.kidX(dest, h);
      return (SK.num(r.v) || 0) + (r.tk ? t : 0);
    };
    const v = [D, S, kid(rule.inf, false), kid(rule.c26, true), kid(rule.c612, true)];
    return v.map(x => x == null ? null : Math.ceil(x));
  };
  SK.cols = rule => [1, 1, rule.inf && rule.inf.m !== 'none' ? 1 : 0, rule.c26 && rule.c26.m !== 'none' ? 1 : 0, rule.c612 && rule.c612.m !== 'none' ? 1 : 0];
  SK.COSTK = ['com', 'bus', 'trD', 'trS'];
  SK.costsOf = (dest, h) => { const c = dest.costs || {}, r = {}; SK.COSTK.forEach(k => r[k] = SK.num(h[k]) != null ? SK.num(h[k]) : (SK.num(c[k]) || 0)); return r; };
  SK.comOf = (dest, h) => SK.num(h.com) != null ? SK.num(h.com) : (SK.num((dest.costs || {}).com) || 0);

  /* Bir teklifin tamamı: başlık, dahil olanlar, sütunlar, otel satırları */
  SK.quote = function (dest, type, nights, ticket, over) {
    const rule = (dest.rules || []).find(r => r.type === type) || { type };
    const P = SK.pkgAuto(dest, type, nights);
    let rows = dest.hotels.filter(h => h.active !== false).map(h => SK.hotelFor(h, type)).filter(h => SK.num(h.dbl) != null || SK.num(h.sgl) != null).map(h => {
      let own = over && over[h.id] != null ? over[h.id] : null;
      if (own != null && typeof own !== 'object') own = { com: own };
      const all = over && over['*'] ? over['*'] : null;   // pas / transfer: bütün oteller için
      const ov = (own || all) ? Object.assign({}, all || {}, own || {}) : null;
      const base = P.roomOnly ? { com: SK.num(rule.com) || 0, bus: 0, trD: 0, trS: 0 } : SK.costsOf(dest, h);
      const cur = Object.assign({}, base, ov || {});
      return { h, com: cur.com, cost: cur, base, changed: !!own && Object.keys(own).length > 0, v: SK.calc(dest, rule, h, P.nights, ticket, ov) };
    });
    rows = SK.byPrice(rows, R => R.v[0] != null ? R.v[0] : R.v[1]);
    if (P.roomOnly) { const tp = rows.some(R => R.v[2] != null);
      return { P, rule, cols: [1, 1, tp ? 1 : 0, 0, 0], lab: [['r_dbl', 0], ['r_sgl', 1], ...(tp ? [['r_tpl', 2]] : [])], rows }; }
    return { P, rule, cols: SK.cols(rule), rows };
  };

  /* Çalışan ve müşteri sayfasının okuduğu veri */
  /* 25.12.2026: elle yazılan otellerin komisyonu (kişi başı): teklifteki ilk otel a, sonrakiler b. Yönetimde kalıcı, çalışan teklifte geçici değiştirir. Müşteri verisine girmez. */
  SK.mcom = s => { const m = (s && s.mcom) || {}, a = SK.num(m.a), b = SK.num(m.b); return { a: a != null ? a : 50, b: b != null ? b : 100 }; };
  SK.buildPublic = function (A) {
    return {
      updated: new Date().toISOString(), ver: SK.stampNow(), progPrices: A.progPrices || {},
      settings: { logo: A.settings.logo, wa: A.settings.wa, pinHash: A.settings.pinHash, adminHash: A.settings.adminHash, siteBase: A.settings.siteBase || SK.CFG.siteBase, mcom: SK.mcom(A.settings) },
      dests: A.dests.filter(d => d.active !== false).map(d => SK.isManual(d) ? SK.manualPub(A, d) : ({
        id: d.id, name: d.name, page: d.page, costs: d.costs,
        rules: (d.rules || []).filter(r => r.active !== false),
        hotels: d.hotels.filter(h => h.active !== false && h.name).map(h => ({
          id: h.id, name: SK.hname(h.name), loc: h.loc, valid: h.valid || '', stars: h.stars || 0, tags: h.tags || [], band: h.band || 1, site: h.site || '',
          dbl: h.dbl, sgl: h.sgl, tpl: h.tpl ?? null, bus: h.bus, trD: h.trD, trS: h.trS, com: h.com,
          ...(h.ny ? { ny: h.ny } : {})
        }))
      }))
    };
  };
  // Antalya / Trabzon / çok şehirli grup: otel listesi (Excel'deki isimler) – fiyat yok, çalışan yazar
  SK.cityList = (A, c) => { const ist = A.dests.find(d => d.id === 'istanbul');
    if (c === 'istanbul' && ist) return ist.hotels.filter(h => h.active !== false && h.name).map(h => ({ n: SK.hname(h.name), l: h.loc || '' }));
    return ((A.cityLists || {})[c] || []).map(x => typeof x === 'string' ? { n: x, l: '' } : x).filter(x => x.n).map(x => Object.assign({}, x, { n: SK.hname(x.n) })); };
  SK.cityCost = (A, c) => { const ist = A.dests.find(x => x.id === 'istanbul');
    if (c === 'istanbul' && ist) return { tr: SK.num((ist.costs || {}).trD) || 0, trS: SK.num((ist.costs || {}).trS), bus: SK.num((ist.costs || {}).bus) || 0 };
    const k = (A.cityCosts || {})[c] || {}; return { tr: SK.num(k.tr) || 0, trS: SK.num(k.trS), bus: SK.num(k.bus) || 0 }; };
  SK.legsFor = (A, id) => id === 'trabzon' ? SK.traLegs(A) : Object.assign({}, SK.LEG_DEF, A.busLegs || {}, id === 'antalya' ? (A.busLegsA || {}) : {});
  SK.traLegs = A => { const b = SK.num(((A.cityCosts || {}).trabzon || {}).bus); return Object.assign({}, SK.LEG_DEF, b != null ? { sg: b / 2, sr: b / 2 } : {}, A.busLegsT || {}); };   // Trabzon: eski 40$ gidiş-dönüş = 20 + 20
  SK.manualPub = (A, d) => ({ id: d.id, code: d.code, mode: d.mode, name: d.name, page: d.page, cities: d.cities, prog: d.prog, voice: d.voice,
    costs: (d.cities || []).map(c => SK.cityCost(A, c)),   // sadece çalışan verisinde (müşteriye gitmez)
    dbus: SK.cityCost(A, 'antalya').bus,                    // (eski) Duhok–Diyarbakır otobüsü
    legs: SK.legsFor(A, d.id),   // otobüs gidiş/dönüş fiyatları (Trabzon ve Antalya kendi, çok şehirliler tek yer)
    com: SK.num(d.com) || 0,     // varsayılan komisyon (kişi başı) – çalışan değiştirebilir
    rules: (d.rules || []).filter(r => r.active !== false).map(r => ({ type: r.type, active: true, inf: r.inf, c26: r.c26, c612: r.c612 })),
    list: (d.cities || []).flatMap(c => SK.cityList(A, c).map(x => ({ n: x.n, l: x.l, c }))) });
  SK.buildEmp = SK.buildPublic;   // çalışan verisi (masraflar dahil) – şifreli dosyada durur: emp.enc.json

  /* ---------- Müşteri verisi: SADECE satış fiyatları (net otel fiyatı, komisyon, pas, transfer yok) ----------
     pt[tip][otel] = paket: gece başına [double kişi başı, single] (bilet hariç) · sadece otel: [double, single, triple] oda/gece
     Müşteri sayfası: fiyat = tablo + bilet + çalışanın linke yazdığı fark (+/−)                                    */
  SK.buildCustomer = function (E) {
    const N = SK.CFG.nights, r2 = x => x == null ? null : Math.round(x * 100) / 100;
    return {
      kind: 'c', updated: E.updated, ver: E.ver, progPrices: E.progPrices || {},
      settings: { logo: E.settings.logo, wa: E.settings.wa, siteBase: E.settings.siteBase },
      dests: E.dests.map(d => {
        if (SK.isManual(d)) { const { costs, dbus, legs, com, ...rest } = d; return rest; }   // masraflar müşteriye gitmez, sadece otel listesi
        const c = d.costs || {}, pt = {};
        (d.rules || []).forEach(rule => {
          const y = rule.type, T0 = SK.TYPES[y]; if (!T0) return;
          const T = SK.TYPES[SK.viaOf(d, y)] || SK.TYPES.sirnak, hs = {};
          d.hotels.forEach(h0 => {
            if (h0.active === false) return;
            const h = SK.hotelFor(h0, y), dbl = SK.num(h.dbl), sgl = SK.num(h.sgl);
            if (dbl == null && sgl == null) return;
            if (T0.roomOnly) { const rc = SK.num(rule.com) || 0; hs[h.id] = ['dbl', 'sgl', 'tpl'].map(k => SK.num(h[k]) == null ? null : r2(SK.num(h[k]) + rc)); return; }
            const pick = k => SK.num(h[k]) != null ? SK.num(h[k]) : (SK.num(c[k]) || 0);
            const com = pick('com'), bus = T.useBus ? pick('bus') : 0, trD = T.useTr ? pick('trD') : 0, trS = T.useTr ? pick('trS') : 0;
            hs[h.id] = N.map(n => [dbl == null ? null : r2(com + trD + bus + dbl / 2 * n), sgl == null ? null : r2(com + trS + bus + sgl * n)]);
          });
          pt[y] = hs;
        });
        return {
          id: d.id, name: d.name, page: d.page,
          rules: (d.rules || []).map(r => ({ type: r.type, active: r.active, via: r.via, inf: r.inf, c26: r.c26, c612: r.c612 })),
          hotels: d.hotels.filter(h => h.active !== false && h.name).map(h => ({ id: h.id, name: SK.hname(h.name), loc: h.loc, stars: h.stars || 0, tags: h.tags || [], band: h.band || 1, site: h.site || '', ...(SK.kidX(d, h) ? { kx: SK.kidX(d, h) } : {}) })),
          pt
        };
      })
    };
  };
  // Müşteri sayfasındaki teklif: tablo + bilet + farklar (dl: {otel|'*': {com,bus,trD,trS}} – dolar farkı)
  SK.quoteC = function (dest, type, nights, ticket, dl) {
    const rule = (dest.rules || []).find(r => r.type === type) || { type };
    const P = SK.pkgAuto(dest, type, nights), T = SK.TYPES[SK.viaOf(dest, type)] || SK.TYPES.sirnak, t = +ticket || 0;
    const tab = (dest.pt || {})[type] || {}, all = (dl && dl['*']) || {};
    const ce = x => x == null ? null : Math.ceil(Math.round(x * 100) / 100);
    let rows = dest.hotels.filter(h => tab[h.id]).map(h => {
      const dd = Object.assign({}, all, (dl && dl[h.id]) || {}), g = k => SK.num(dd[k]) || 0;
      if (P.roomOnly) { const n = Math.max(1, P.nights); return { h, v: tab[h.id].map(x => x == null ? null : ce((x + g('com')) * n)).concat([null, null]) }; }
      const ar = tab[h.id], i0 = P.nights - SK.CFG.nights[0];
      let pr = ar[i0];   // 05.12.2026: tabloda olmayan gece (2, 3): fiyat geceyle doğru orantılı → ilk iki geceden hesaplanır
      if (!pr && ar[0] && ar[1]) pr = [0, 1].map(k => ar[0][k] == null || ar[1][k] == null ? null : Math.round((ar[0][k] + i0 * (ar[1][k] - ar[0][k])) * 100) / 100);
      if (!pr) return null;
      const bus = T.useBus ? g('bus') : 0;
      const D = pr[0] == null ? null : pr[0] + g('com') + bus + (T.useTr ? g('trD') : 0) + t;
      const S = pr[1] == null ? null : pr[1] + g('com') + bus + (T.useTr ? g('trS') : 0) + t;
      const kid = (r, minusOk) => { if (!r || r.m === 'none' || D == null) return null; if (r.m === 'minus' && minusOk) return D - (SK.num(r.v) || 0) - SK.kidX(dest, h); return (SK.num(r.v) || 0) + (r.tk ? t : 0); };
      return { h, v: [D, S, kid(rule.inf, false), kid(rule.c26, true), kid(rule.c612, true)].map(ce) };
    }).filter(Boolean);
    rows = SK.byPrice(rows, R => R.v[0] != null ? R.v[0] : R.v[1]);
    if (P.roomOnly) { const tp = rows.some(R => R.v[2] != null); return { P, rule, cols: [1, 1, tp ? 1 : 0, 0, 0], lab: [['r_dbl', 0], ['r_sgl', 1], ...(tp ? [['r_tpl', 2]] : [])], rows }; }
    return { P, rule, cols: SK.cols(rule), rows };
  };
  // Çalışanın değişikliklerini (mutlak rakam) linke yazılacak farka çevirir; bütün otellerde aynı olan fark '*' olur
  SK.toDeltas = function (dest, type, o) {
    const Q = SK.quote(dest, type, SK.CFG.defNights, 0, o), per = {};
    Q.rows.forEach(R => { const d = {}; SK.COSTK.forEach(k => { const x = Math.round(((SK.num(R.cost[k]) || 0) - (SK.num(R.base[k]) || 0)) * 100) / 100; if (x) d[k] = x; }); per[R.h.id] = d; });
    const ids = Object.keys(per), out = {}, g = {};
    if (ids.length > 1) SK.COSTK.forEach(k => { const v0 = per[ids[0]][k]; if (v0 && ids.every(id => per[id][k] === v0)) { g[k] = v0; ids.forEach(id => delete per[id][k]); } });
    if (Object.keys(g).length) out['*'] = g;
    ids.forEach(id => { if (Object.keys(per[id]).length) out[id] = per[id]; });
    return out;
  };

  /* ---------- Müşteri linki (bilet fiyatı ve komisyon değişikliği linkin içinde, kaydedilmez) ---------- */
  SK.ck = s => { let h = 11; for (const ch of s + '|sky-king-teklif') h = (h * 31 + ch.charCodeAt(0)) % 999983; return h.toString(36); };
  const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ub64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
  SK.mkToken = (o) => {
    // otel:komisyon/pas/transfer/transfer-single (boş = değişmedi)
    const ov = Object.entries(o.o || {}).map(([k, v]) => { if (typeof v !== 'object') v = { com: v }; return k + ':' + SK.COSTK.map(x => v[x] != null ? v[x] : '').join('/'); }).join(';');
    const s = ['2', o.d, o.y, o.n, o.t, o.l || 'ku', o.i || SK.today(), ov].join('|');
    return b64u(s) + '.' + SK.ck(s);
  };
  /* Kısa kod (v3): ist s6(+a=Arapça) - 250 - gün - değişiklikler - kontrol   örn. ists6-250-jb-1c60_gb30d40-x7k2
     ist = şehir, s/e/b = Şırnak/Erbil/Otobüs, 6 = gece, 250 = bilet, gün = 2026-01-01'den beri gün (36'lık), a = Arapça,
     değişiklikler: otel no + c(komisyon) b(pas) d(transfer) s(transfer single); g = bütün oteller */
  const D0 = Date.UTC(2026, 0, 1), FK = { com: 'c', bus: 'b', trD: 'd', trS: 's' }, KF = { c: 'com', b: 'bus', d: 'trD', s: 'trS' };
  const day36 = ymd => Math.round((Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8)) - D0) / 864e5).toString(36);
  const ymdOf = d36 => { const t = new Date(D0 + parseInt(d36, 36) * 864e5); return t.getUTCFullYear() + String(t.getUTCMonth() + 1).padStart(2, '0') + String(t.getUTCDate()).padStart(2, '0'); };
  SK.stampNow = () => Math.floor((Date.now() - D0) / 6e4).toString(36);   // yayın sürümü: 2026'dan beri dakika
  const ymdOfStamp = st => { const t = new Date(D0 + parseInt(st, 36) * 6e4); return t.getUTCFullYear() + String(t.getUTCMonth() + 1).padStart(2, '0') + String(t.getUTCDate()).padStart(2, '0'); };
  /* 25.12.2026: gidiş / dönüş tarihi (isteğe bağlı) – linkin sonunda '.t<gidiş>-<dönüş>' (gün, 36'lık); müşteri sayfasında ve görselde görünür */
  const WD = { ku: ['ئێکشەمبی', 'دووشەمبی', 'سێشەمبی', 'چارشەمبی', 'پێنجشەمبی', 'ئەینی', 'شەمبی'], ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] };
  SK.dtOK = y => /^20(2[6-9]|[3-9]\d)\d{4}$/.test(String(y || ''));
  SK.dtAdd = (ymd, n) => ymdOf((parseInt(day36(ymd), 36) + n).toString(36));
  SK.dtDiff = (a, b) => parseInt(day36(b), 36) - parseInt(day36(a), 36);
  SK.dtList = (dt, lang) => !dt ? [] : [['a', 'dep'], ['b', 'ret']].filter(([k]) => dt[k]).map(([k, l]) => ({ k, lab: SK.L(lang, l), date: SK.fmtD(dt[k]), wd: (WD[lang] || WD.ku)[new Date(Date.UTC(+dt[k].slice(0, 4), +dt[k].slice(4, 6) - 1, +dt[k].slice(6, 8))).getUTCDay()] }));
  SK.dtText = (dt, lang) => SK.dtList(dt, lang).map(x => `${x.k === 'a' ? '🛫' : '🛬'} ${x.lab}: ${x.date} (${x.wd})`).join('\n');
  const dtTok = dt => dt && (dt.a || dt.b) ? (dt.a ? day36(dt.a) : '') + '-' + (dt.b ? day36(dt.b) : '') : '';
  SK.mkShort = (o) => {
    const code = o.code || String(o.d).slice(0, 3);
    const ov = Object.entries(o.o || {}).map(([k, v]) => { if (typeof v !== 'object') v = { com: v };
      const key = k === '*' ? 'g' : (k.startsWith(code) && /^\d+$/.test(k.slice(code.length)) ? k.slice(code.length) : k);
      const f = SK.COSTK.filter(x => v[x] != null).map(x => FK[x] + (v[x] < 0 ? 'n' : '') + Math.abs(v[x])).join(''); return f ? key + f : ''; }).filter(Boolean).join('_');
    const MH = [];   // 05.12.2026: listede olmayan, elle yazılan oteller: m0, m1… (adları linkin sonunda ~~…)
    const payload = o.opts ? o.opts.map(x => x.h.map(h => (h && typeof h === 'object') ? 'm' + (MH.push([h.c || '', String(h.n || '').trim().slice(0, 60)].concat(h.u ? [String(h.u).trim().slice(0, 400)] : [])) - 1) : h).join('x') + (x.p != null ? 'p' + (+x.p) : '') + (x.s != null ? 's' + (+x.s) : '')).join('_') : ov;   // çalışanın yazdığı oteller + fiyatlar
    const s = [code + String(o.y)[0] + o.n + (o.g ? 'g' + o.g : '') + (o.l === 'ar' ? 'a' : '') + (o.dm ? 'd' : '') + (o.bl ? 'b' + o.bl : ''), +(+o.t).toFixed(2), o.v || day36(o.i || SK.today()), payload].join('-');   // o.v: o anki fiyat sürümü (link hep o fiyatları gösterir)
    const e = o.bl === 'cc' ? b64u(String(o.bt || '')) : null;   // kendi yazdığı otobüs yazısı linkin sonunda
    // 05.12.2026: ek bilgiler '.x…' (otobüs yazısı) ve '.y…' (elle yazılan oteller) ile; '~' WhatsApp'ta linki bölüyordu
    // 10.12.2026: elle yazılan oteller artık '.n' ile ve kısa: satır başına şehir⇥ad(⇥site). Uzun JSON+site adresleri linki ~1000 harfe çıkarıyordu,
    // WhatsApp linki yarıda kesiyordu (müşteri sayfası açılmıyordu). Site adresleri sadece link LINKMAX harfi geçmeyecekse eklenir.
    const ln = x => (x[0] ? x[0] + '\t' : '\t') + SK.hname(String(x[1])).replace(/[\t\n]/g, ' ');
    let rows = MH.map(ln);
    const tail0 = s.length + (e != null ? 2 + e.length : 0) + 7, fit = r => tail0 + (dtTok(o.dt) ? 2 + dtTok(o.dt).length : 0) + (r.length ? 2 + b64u(r.join('\n')).length : 0) <= SK.LINKMAX;
    MH.forEach((x, i) => { if (!x[2]) return; const u = String(x[2]).replace(/^https?:\/\//i, '').replace(/\/+$/, ''); if (!u) return;
      const r2 = rows.slice(); r2[i] = ln(x) + '\t' + u; if (fit(r2)) rows = r2; });
    const mn = rows.length ? b64u(rows.join('\n')) : '';
    const dt = dtTok(o.dt), ag = o.ag ? b64u(String(o.ag.n || '').replace(/[\t\n]/g, ' ').trim().slice(0, 40) + '\t' + String(o.ag.p || '').replace(/\D/g, '')) : '';
    return s + '-' + SK.ck(s + (e != null ? '~' + e : '') + (mn ? '#n' + mn : '') + (dt ? '#t' + dt : '') + (ag ? '#a' + ag : '')).slice(0, 4) + (e != null ? '.x' + e : '') + (mn ? '.n' + mn : '') + (dt ? '.t' + dt : '') + (ag ? '.a' + ag : '');
  };
  /* 25.12.2026: tek linkte birden fazla teklif: '#kod1/kod2/…' → müşteri önce seçenekleri görür; '#kod1/kod2/1' = 1. seçenek açık */
  SK.BKMAX = 8;
  SK.bundleUrl = list => { const m0 = SK.LINKMAX; SK.LINKMAX = Math.min(m0, Math.floor(900 / list.length)); try { return new URL(SK.CFG.shortPage, location.href.split('#')[0]).href + '#' + SK.packB(list.map(SK.mkShort)).join('/'); } finally { SK.LINKMAX = m0; } };
  // aynı elle yazılan oteller birleşik linkte bir kez yazılır: '.z<k>' = k. grubun otel adları ('.n…')
  SK.packB = t => { const seen = []; return t.map(x => { const m = x.match(/\.n[^.]+/); const i = m ? seen.indexOf(m[0]) : -1; seen.push(i >= 0 ? null : m && m[0]); return i >= 0 ? x.replace(m[0], '.z' + (i + 1)) : x; }); };
  SK.unpackB = t => t.map(x => x.replace(/\.z(\d)/, (z, k) => ((t[k - 1] || '').match(/\.n[^.]+/) || [z])[0]));
  /* 25.12.2026: ajenta. Ajenta linki: ajenta/#m<1|2>c<pay_pay…>x<kontrol>/<kod>/<kod>… (m1: bilet ve tarih bizden, m2: ajenta yazar). Yolcu linki: tur/#<kod>.a… */
  const pg = (p, h) => new URL(p, location.href.split('#')[0]).href + '#' + h;
  SK.ajUrl = (list, mode, shares) => { const t = list.map(SK.mkShort), c = shares.map(x => +(+x || 0).toFixed(2)).join('_'), a = `m${mode}c${c}`; return pg('../ajenta/', a + 'x' + SK.ck('aj' + a + t.join('/')).slice(0, 4) + '/' + t.join('/')); };
  SK.parseAj = h => { const p = String(h || '').split('/'), a = p.shift(), m = String(a).match(/^(m([12])c([\d._]+))x([0-9a-z]{1,4})$/); if (!m || !p.length || SK.ck('aj' + m[1] + p.join('/')).slice(0, 4) !== m[4]) return null;
    const t = p.map(SK.parseShort), c = m[3].split('_').map(Number); return t.every(Boolean) && c.length === t.length ? { mode: +m[2], toks: t, shares: c, key: m[4] + m[1] } : null; };
  SK.turUrl = list => pg('../tur/', list.map(SK.mkShort).join('/'));
  SK.parseBundle = h => { const p = String(h || '').split('/'); let i = 0; if (p.length > 1 && /^\d$/.test(p[p.length - 1])) i = +p.pop(); return p.length > 1 ? { base: p.join('/'), pick: p[i - 1] && i > 0 ? i : 0, toks: SK.unpackB(p) } : null; };
  SK.LINKMAX = 380;   // linkin '#'den sonraki kısmı en fazla bu kadar harf (site adresi bu sınıra göre eklenir)
  SK.parseShort = (tok0) => {
    let tok = String(tok0), enc = null, me = null, mn = null, td = null, ae = null; const di = tok.search(/\.[xynta]/);
    if (di > 0) { tok.slice(di + 1).split('.').forEach(p => { if (p[0] === 'x') enc = p.slice(1); else if (p[0] === 'y') me = p.slice(1) || null; else if (p[0] === 'n') mn = p.slice(1) || null; else if (p[0] === 't') td = p.slice(1) || null; else if (p[0] === 'a') ae = p.slice(1) || null; }); tok = tok.slice(0, di); }
    else { const tp = tok.split('~'); if (tp.length > 1) { tok = tp[0]; enc = tp[1] ? tp[1] : (tp.length > 2 ? null : ''); me = tp[2] || null; } }   // eski linkler (~)
    const m0 = String(tok).match(/^([a-z]{3})([a-z])(\d+)(?:g(\d+))?(a?)(d?)(?:b([sdxb]{2}|cc))?-([\d.]+)-([0-9a-z]+)-([0-9a-z._]*)-([0-9a-z]{1,4})$/);
    if (!m0) return null;
    const m = [m0[0], m0[1], m0[2], m0[3], m0[5], m0[6], m0[8], m0[9], m0[10], m0[11]], bl = m0[7] || null, gd = m0[4] ? +m0[4] : null;   // gd: gün sayısı (yoksa gece+1)
    if (!m) return null;
    const s = String(tok).slice(0, String(tok).lastIndexOf('-'));
    if (SK.ck(s + (enc != null ? '~' + enc : '') + (me ? '#' + me : '') + (mn ? '#n' + mn : '') + (td ? '#t' + td : '') + (ae ? '#a' + ae : '')).slice(0, 4) !== m[9]) return null;
    let ag = null; if (ae) { try { const f = ub64u(ae).split('\t'); ag = { n: f[0] || '', p: f[1] || '' }; } catch (e) { return null; } }
    const tm = td && td.match(/^([0-9a-z]*)-([0-9a-z]*)$/), dt = tm && (tm[1] || tm[2]) ? { a: tm[1] ? ymdOf(tm[1]) : '', b: tm[2] ? ymdOf(tm[2]) : '' } : null;
    let ML = []; if (me) { try { ML = JSON.parse(SK.FIXURL(ub64u(me))) || []; } catch (e) { return null; } }
    if (mn) { try { ML = ub64u(mn).split('\n').map(r => { const f = r.split('\t'); return [f[0] || '', f[1] || '', f[2] ? 'https://' + SK.FIXURL(f[2]) : '']; }); } catch (e) { return null; } }
    let bt = null; if (enc != null) { try { bt = ub64u(enc); } catch (e) { return null; } }
    const y = Object.keys(SK.TYPES).find(k => k[0] === m[2]); if (!y) return null;
    const o = {};
    m[8].split('_').filter(Boolean).forEach(e => { const mm = e.match(/^(g|\d+|[a-z0-9.]+?)((?:[cbds]n?[\d.]+)+)$/); if (!mm) return;
      const id = mm[1] === 'g' ? '*' : (/^\d+$/.test(mm[1]) ? m[1] + mm[1] : mm[1]); const r = {};
      mm[2].replace(/([cbds])(n?)([\d.]+)/g, (_, f, neg, v) => { r[KF[f]] = neg ? -v : +v; }); o[id] = r; });
    const isV = m[7].length >= 4;
    const HM = h => h[0] === 'm' ? (ML[+h.slice(1)] ? { n: ML[+h.slice(1)][1], c: ML[+h.slice(1)][0] || undefined, l: '', man: 1, u: /^https?:\/\//i.test(ML[+h.slice(1)][2] || '') ? ML[+h.slice(1)][2] : '' } : null) : +h;
    const OE = /^(m?\d+(?:xm?\d+)*)(?:p([\d.]+))?(?:s([\d.]+))?$/, oe = m[8] ? m[8].split('_').map(e => e.match(OE)) : [];
    const opts = oe.length && oe.every(q => q && (q[2] || q[3])) ? oe.map(q => ({ h: q[1].split('x').map(HM).filter(v => v != null), p: q[2] ? +q[2] : null, s: q[3] ? +q[3] : null })) : null;
    return { d: m[1], dc: 1, opts, y, n: +m[3], g: gd, t: +m[6], l: m[4] ? 'ar' : 'ku', dm: !!m[5], bl, bt, dt, ag, i: isV ? ymdOfStamp(m[7]) : ymdOf(m[7]), v: isV ? m[7] : null, o };
  };
  SK.parseToken = (tok) => {
    const sh = SK.parseShort(tok); if (sh) return sh;
    try {
      const [a, k] = String(tok).split('.'); const s = ub64u(a);
      if (SK.ck(s) !== k) return null;
      const [ver, d, y, n, t, l, i, ov] = s.split('|');
      if (ver !== '2') return null;
      const o = {}; (ov || '').split(';').filter(Boolean).forEach(x => { const [id, v] = x.split(':'); const parts = String(v).split('/'); const r = {}; SK.COSTK.forEach((k, i) => { if (parts[i] != null && parts[i] !== '') r[k] = +parts[i]; }); o[id] = r; });
      return { d, y, n: +n, t: +t, l, i, o };
    } catch (e) { return null; }
  };
  SK.teklifUrl = (o) => {
    if (SK.DEMO) return new URL(SK.CFG.shortPage, SK.DEMO.liveBase).href + '#' + SK.mkShort(o);
    const tok = SK.mkShort(o), m = tok.match(/^([a-z]{3}[a-z]\d+)(?![\dg])/), sub = m && +o.n >= 1 && +o.n <= 21 ? m[1] + '/' : '';   // 03.12.2026: g/<paket>/ = WhatsApp önizlemesinde paketin adı (yoksa 404.html g/'ye yönlendirir)
    return new URL(SK.CFG.shortPage + sub, location.href.split('#')[0]).href + '#' + tok;
  };

  /* 26.12.2026: Duhok'tan otobüsle Şırnak / Mardin havalimanına giden gruplarda görselin altına ikinci not (özel araba).
     Gidiş ve dönüş havalimanı farklıysa havalimanı adı yazılmaz; otobüs yoksa not çıkmaz. */
  SK.carNote = (P, lang) => { if (!P || P.roomOnly) return ''; const y = P.via || P.type, g = P.lg; if (y !== 'sirnak' && y !== 'mardin') return ''; if (g && g !== 'cc' && g.includes('x')) return '';
    const own = !g || g === 'ss', ar = lang === 'ar', c = !own ? '' : y === 'mardin' ? (ar ? 'ماردين' : 'ماردینێ') : (ar ? 'شرناخ' : 'شرنەخێ');
    return ar ? `ملاحظة: يمكنكم حجز سيارة خاصة معنا من باب المنزل إلى ${c ? 'مطار ' + c : 'المطار'} ذهاباً وإياباً بدلاً من الباص وبسعر مناسب.`
      : `تێبینی: هوین دشێن ترومبێلا تایبەت ژ بەر دەروکێ مالێ تا ${c ? 'فروکەخانا ' + c : 'فروکەخانێ'} چون و هاتن د گەل مە حجز بکەن ل جهێ پاسێ ب بهایەکێ گونجای.`; };

  /* ---------- Veri yükleme ---------- */
  // çalışan sayfası: şifreli tam veri (kod: çalışan kodu)
  // Yönetimde kaydedilen dosya hemen: önce GitHub'daki en son hali (site yayını 1-2 dk gecikir), olmazsa sitedeki
  SK.CFG.gh = { owner: 'infoskykingtourism-max', repo: 'skyking-site', branch: 'gh-pages', dir: 'fiyat' };
  SK.ghRaw = async function (path) {
    if (SK.DEMO) return null;
    try { const g = SK.CFG.gh, r = await fetch(`https://api.github.com/repos/${g.owner}/${g.repo}/contents/${g.dir}/${path}?ref=${g.branch}&t=${Date.now()}`, { headers: { Accept: 'application/vnd.github.raw' }, cache: 'no-store' });
      return r.ok ? await r.json() : null; } catch (e) { return null; }
  };
  // 24.12.2026: Marmara Palace çıkarıldı. Şifreli çalışan verisi yönetim sayfası açılınca kendiliğinden yenilenir (_mig11); o zamana kadar
  // sadece 'ajgy' sürümünde otel burada ayıklanır (müşteri karşılığı: hist/b17w.json). Yeni sürümlerde bu kod hiçbir şey yapmaz.
  const noMP = E => { if (!E || E.ver !== 'ajgy') return E; const ok = n => !/^marmara palace$/i.test(String(n || '').trim());
    (E.dests || []).forEach(d => { if (d.hotels) d.hotels = d.hotels.filter(h => ok(h.name)); if (d.list) d.list = d.list.filter(x => ok(x.n)); });
    E.ver = 'b17w'; return E; };
  // 27.12.2026: Beyrut transferi bütün otellerde 55 / single 110. Yönetim sayfası açılınca kalıcı yazılır (_mig15); o zamana kadar
  // sadece 'b4fu' sürümünde burada düzeltilir (müşteri karşılığı: hist/b4fv.json). Yeni sürümlerde bu kod hiçbir şey yapmaz.
  SK.beiTr = d => { if (!d || d.id !== 'beirut') return; d.costs = Object.assign({}, d.costs, { trD: 55, trS: 110 }); (d.hotels || []).forEach(h => { h.trD = 55; h.trS = 110; }); };
  const beiFix = E => { if (E && E.ver === 'b4fu') { (E.dests || []).forEach(SK.beiTr); E.ver = 'b4fv'; } return E; };
  SK.loadEmp = async function (code) { return SK.withMar(beiFix(noMP(await loadEmp0(code)))); };
  const loadEmp0 = async function (code) {
    if (SK.DEMO) return SK.buildEmp(SK.DEMO.admin);
    const g = await SK.ghRaw(SK.CFG.empUrl); if (g) return SK.decrypt(g, code);
    const r = await fetch(SK.CFG.empUrl + '?v=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('emp ' + r.status);
    return SK.decrypt(await r.json(), code);
  };
  // müşteri sayfası: sadece satış fiyatları
  SK.loadPublic = async function () {
    if (SK.DEMO) return SK.buildCustomer(SK.buildEmp(SK.DEMO.admin));
    const r = await fetch(SK.CFG.publicUrl + '?v=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('public.json ' + r.status);
    return SK.withMar(JSON.parse(SK.FIXURL(await r.text())));
  };

  /* Mevcut şehir sayfasından (istanbul.html) otel fotoğrafı/videosu/sosyal medyası, tur programı ve ses kayıtları okunur */
  SK.siteCache = {};
  // Şehir sayfasında (turkey/) olmayan yeni oteller: site/extra-hotels.json → { "istanbul.html": [otel, ...] }
  const ME = (document.currentScript && document.currentScript.src) || location.href;
  SK.siteExtra = page => (SK._ex = SK._ex || fetch(new URL('site/extra-hotels.json?v=' + Date.now(), ME).href).then(r => r.ok ? r.json() : {}).catch(() => ({})))
    .then(x => { const e = (x && x[page]) || []; return Array.isArray(e) ? { hotels: e, LV: {}, IMG: {} } : { hotels: e.hotels || [], LV: e.LV || {}, IMG: e.IMG || {} }; });
  SK.loadSite = async function (page, base) {
    if (!page) return null;
    if (SK.DEMO && SK.DEMO.site) return SK.DEMO.site[page] || null;
    const url = new URL(SK.FIXURL(base || SK.CFG.siteBase) + page, location.href).href;
    if (SK.siteCache[url]) return SK.siteCache[url];
    const p = (async () => {
      const html = await (await fetch(url, { priority: 'low' })).text();   // ses ve logo önce gelsin
      const grab = (name, pre) => {
        const i = html.indexOf((pre || 'window.') + name + '=');
        if (i < 0) return null;
        let j = html.indexOf('=', i) + 1; while (/\s/.test(html[j])) j++;
        const open = html[j];
        if (open === '"' || open === "'") { const e = html.indexOf(open, j + 1); return html.slice(j + 1, e); }
        const close = open === '[' ? ']' : '}';
        let depth = 0, q = null, k = j;
        for (; k < html.length; k++) {
          const ch = html[k];
          if (q) { if (ch === '\\') { k++; continue; } if (ch === q) q = null; continue; }
          if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
          if (ch === open) depth++; else if (ch === close) { depth--; if (!depth) break; }
        }
        try { return Function('"use strict";return (' + html.slice(j, k + 1) + ')')(); } catch (e) { return null; }
      };
      const abs = u => u ? new URL(u, url).href : u;
      const abs2 = o => { if (!o) return null; const r = {}; for (const [k, l] of Object.entries(o)) r[k] = (l || []).map(v => [/\.mp4$/i.test(v[0]) ? abs(v[0]) : v[0], v[1]]); return r; };
      const IMG = grab('IMG') || {};
      const hotels = (grab('HOTELS') || []).map(h => ({ ...h, img: abs(h.img || IMG[h.ik]), v: h.v && h.v[0] === '#' ? url + h.v : h.v }));   // Trabzon/Antalya: fotoğraf IMG[ik]
      const tours = (grab('TOURS') || []).map(t => ({ ...t, img: IMG[t.img] ? abs(IMG[t.img]) : null }));
      const sights = (grab('SIGHTS') || []).map(t => ({ ...t, img: IMG[t.img] ? abs(IMG[t.img]) : null }));
      const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).filter(c => !/color-scheme:light\}body\{margin:0;padding:0;font:14px/.test(c)).join('\n')
        .replace(/url\((['"]?)(\.\.\/[^)'"]+)\1\)/g, (m, q, u) => `url(${q}${abs(u)}${q})`);
      const hs = html.indexOf('<div class="lg skl"'), he = html.indexOf('<h1 id="ttl"', hs);
      const hero = hs > 0 && he > hs ? html.slice(hs, he).replace(/src="(\.\.\/[^"]+)"/g, (m, u) => `src="${abs(u)}"`) : '';
      const DV = abs2(grab('DV', 'var '));
      const ex = await SK.siteExtra(page), have = new Set(hotels.map(SK.siteKey));
      ex.hotels.forEach(h => { if (!have.has(SK.siteKey(h))) hotels.push(h); });
      hotels.forEach(h => { const im = ex.IMG[SK.siteKey(h)]; if (im) h.img = im; });   // kapak fotoğrafı değişimi (otel adı yazılı ön cephe)
      const LV = Object.assign({}, abs2(grab('LV', 'var ')) || {}, ex.LV);   // yeni otellerin videoları (#v-...)
      return { url, hotels, tours, sights, css, hero, DV, LV, L: grab('L', 'const ') || {}, voice: { prices: grab('VOICE'), program: grab('VOICE2') } };
    })();
    SK.siteCache[url] = p;
    return p;
  };
  SK.siteKey = h => (h.name + '|' + h.loc);
  SK.cityUrl = (pub, dest) => { try { return new URL((pub.settings.siteBase || SK.CFG.siteBase) + (dest.page || ''), SK.DEMO ? SK.DEMO.liveBase : location.href).href; } catch (e) { return '#'; } };
  SK.matchSite = function (site, h) {
    if (!site) return null;
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
    if (h.site) { const m = site.hotels.find(x => SK.siteKey(x) === h.site); if (m) return m; }
    const n = norm(h.name).replace(/^hotel|hotel$/g, ''), l = norm(h.loc);
    const cands = site.hotels.filter(x => { const xn = norm(x.name).replace(/^hotel|hotel$/g, ''); return xn && (xn === n || xn.includes(n) || n.includes(xn)); });
    if (cands.length <= 1) return cands[0] || null;
    return cands.find(x => norm(x.loc).includes(l) || l.includes(norm(x.loc))) || cands[0];
  };
  SK.audioUrl = d => { if (!d) return null; if (!/^data:/.test(d)) return d; try { const i = d.indexOf(','); const bin = atob(d.slice(i + 1)); const u = new Uint8Array(bin.length); for (let n = 0; n < bin.length; n++) u[n] = bin.charCodeAt(n); return URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' })); } catch (e) { return d; } };

  /* ---------- Şifreleme (yönetici verisi) ---------- */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const toB64 = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function keyFrom(pass, salt) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  SK.encrypt = async (obj, pass) => {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(pass, salt), enc.encode(JSON.stringify(obj)));
    return { v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(ct) };
  };
  SK.decrypt = async (box, pass) => {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, await keyFrom(pass, fromB64(box.salt)), fromB64(box.data));
    return JSON.parse(SK.FIXURL(dec.decode(pt)));
  };
  SK.isAdmin = (pub) => !!(pub && pub.settings.adminHash && SK.ls.get('sk_admin') === pub.settings.adminHash);
  SK.sha = async s => toB64(await crypto.subtle.digest('SHA-256', enc.encode('sk|' + s)));

  /* ---------- GitHub'a kaydetme (yönetici) ---------- */
  SK.gh = {
    async put(cfg, path, text, message) {
      const api = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
      const h = { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' };
      let sha;
      const g = await fetch(api + '?ref=' + encodeURIComponent(cfg.branch || 'main'), { headers: h, cache: 'no-store' });
      if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404) throw new Error('GitHub ' + g.status + ': ' + (await g.text()).slice(0, 160));
      const body = { message, content: toB64(enc.encode(text)), branch: cfg.branch || 'main' }; if (sha) body.sha = sha;
      const r = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('GitHub ' + r.status + ': ' + (await r.text()).slice(0, 200));
      return r.json();
    }
  };

  /* ---------- Fiyat görseli (WhatsApp için PNG) ---------- */
  SK.loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  SK.drawCard = async function (pub, Q, lang, date, ag) {   // ag: ajenta (Sky King logosu yok, varsa ajentanın adı)
    const F = "'Noto Sans Arabic','Segoe UI',Tahoma,sans-serif";
    try { await Promise.all([document.fonts.load(`700 30px 'Noto Sans Arabic'`), document.fonts.load(`500 22px 'Noto Sans Arabic'`)]); } catch (e) { }
    const cols = Q.cols; let rows = Q.rows;
    const W = 1240;
    // 04.12.2026: başlık seçilene göre (nereden, kaç gece, fiyat neyin fiyatı) + çalışanın seçtiği dahil olanların hepsi + daha profesyonel logo
    const P = Q.P, ar = lang === 'ar', tyOf = k => { const T0 = SK.TYPES[k] || {}; return ar ? ({ sirnak: 'من شرناخ', erbil: 'من أربيل', bus: 'بالباص', yilbasi: 'رأس السنة', hotel: 'فنادق فقط', nyhotel: 'فنادق رأس السنة', diyarbakir: 'من ديار بكر' })[k] || '' : String(T0.ku || '').replace(/[^؀-ۿ\s–-]/g, '').trim(); };
    const nn0 = P.nights, dd0 = P.days || (P.nights + 1);
    const ndTxt = P.roomOnly ? (P.nTxt ? (P.nTxt[lang] || P.nTxt.ku) : (ar ? nn0 + ' ليالٍ' : nn0 + ' شەڤ')) : (ar ? `${nn0} ليالٍ و${dd0} أيام` : `${nn0} شەڤ و ${dd0} ڕۆژ`);
    const pills = [];
    if (P.type && P.roomOnly) { const t1 = tyOf(P.type); if (t1) pills.push(t1); if (P.via && P.via !== P.type && tyOf(P.via)) pills.push(tyOf(P.via)); }
    if (!String(SK.tx(P.name, lang)).includes(String(nn0))) pills.push(ndTxt);   // başlıkta gece sayısı varsa tekrar yazılmaz
    if (P.roomOnly) pills.push(P.roomOnly ? (ar ? `سعر الغرفة لكامل ${ndTxt}` : `بهایێ ژوورێ بۆ هەمی ${ndTxt}`) : (ar ? 'السعر للشخص الواحد – التذكرة مشمولة' : 'بها بۆ ئێک کەسی – ' + SK.tx(P.ticketName, lang) + ' تێدایە'));
    const nP = pills.length; SK.dtList(P.dt, lang).forEach(d => pills.push(`${d.lab}: ${d.date} – ${d.wd}`));   // 25.12.2026: gidiş / dönüş tarihi
    const incl = (P.includes[lang] || P.includes.ku || []).filter(t => !/^\d+\s*(شەڤ|ليال|ليلة)/.test(t));
    const mc = document.createElement('canvas').getContext('2d'); mc.font = `600 22px ${F}`; mc.direction = 'rtl';
    const incW = W - 370, chipL = []; let cl = [], cw0 = 0;
    incl.forEach(t => { const w = mc.measureText(t).width + 58; if (cl.length && cw0 + w > incW) { chipL.push(cl); cl = []; cw0 = 0; } cl.push([t, w]); cw0 += w + 10; }); if (cl.length) chipL.push(cl);
    const pOff = pills.length ? 0 : 56;   // 07.12.2026: grupta başlık altındaki çipler kaldırıldı (bilgi başlıkta)
    const headH = Math.max(305, 200 - pOff + (chipL.length ? 34 + chipL.length * 50 : 0) + 40);
    const AR2 = rows.some(R => R.h && SK.arN(R.h.name)), rowH = AR2 ? 76 : 58, legH = 0, thH = 74;
    const cnT = ag ? '' : SK.carNote(P, lang), cnL = []; mc.font = `700 27px ${F}`;   // özel araba notu, satırlara bölünür
    if (cnT) { let l = ''; cnT.split(' ').forEach(w => { const q = l ? l + ' ' + w : w; if (l && mc.measureText(q).width > W - 80) { cnL.push(l); l = w; } else l = q; }); cnL.push(l); }
    const footH = 100 + (cnL.length ? cnL.length * 42 + 8 : 0);
    const H = headH + legH + thH + rows.length * rowH + footH;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const NAVY = '#16202E', GOLD = '#1D5FD1';   // 30.12.2026: açık tema
    const rr = (X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
    x.fillStyle = '#f5f7fb'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, headH);
    const gl = x.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, GOLD); gl.addColorStop(1, GOLD);
    x.fillStyle = gl; x.fillRect(0, headH - 6, W, 6);
    // logo: Sky King kanatlı logo (04.12.2026)
    if (ag) { if (ag.n) { let fs = 44; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = GOLD; x.font = `700 ${fs}px ${F}`; while (fs > 18 && x.measureText(ag.n).width > 290) { fs -= 2; x.font = `700 ${fs}px ${F}`; } x.fillText(ag.n, 178, headH / 2 - (ag.p ? 18 : 6)); if (ag.p) { x.direction = 'ltr'; x.fillStyle = NAVY; x.font = `600 26px ${F}`; x.fillText(SK.telTx(ag.p), 178, headH / 2 + 34); } } }
    else try { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = new URL('../img/sk-logo-lacivert.png?v=1', ME).href; await im.decode();
      const lw = 300, lh = Math.round(lw * im.naturalHeight / im.naturalWidth), lx = 28, ly = Math.max(24, Math.round((headH - lh) / 2) - 6);
      x.drawImage(im, lx, ly, lw, lh);   // 07.12.2026: lacivert logo (siyah yerine)
    } catch (e) { }
    x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
    x.fillStyle = NAVY; { let fs = 46; x.font = `700 ${fs}px ${F}`; while (fs > 26 && x.measureText(SK.tx(P.name, lang)).width > W - 400) { fs -= 2; x.font = `700 ${fs}px ${F}`; } } x.fillText(SK.tx(P.name, lang), W - 40, 70);
    { let px = W - 40; x.font = `700 24px ${F}`; pills.forEach((t, i) => { const w = x.measureText(t).width + 40, last = i >= nP || i === nP - 1;
        rr(px - w, 116, w, 46, 23); x.fillStyle = last ? GOLD : '#E8F0FD'; x.fill(); if (!last) { x.strokeStyle = '#A9C4F2'; x.lineWidth = 2; x.stroke(); }
        x.fillStyle = last ? '#fff' : NAVY; x.fillText(t, px - 20, 140); px -= w + 12; }); }
    if (chipL.length) {
      x.fillStyle = GOLD; x.font = `700 22px ${F}`; x.fillText(SK.L(lang, 'incTitle') + ':', W - 40, 196 - pOff);
      x.font = `600 22px ${F}`; chipL.forEach((ln, r) => { let px = W - 40; const yy = 222 - pOff + r * 50;
        ln.forEach(([t, w]) => { rr(px - w, yy, w, 40, 20); x.fillStyle = '#F3F5F8'; x.fill(); x.strokeStyle = '#D5DDE8'; x.lineWidth = 1.5; x.stroke();
          x.fillStyle = '#0A7A3E'; x.fillText('✓', px - 16, yy + 21); x.fillStyle = NAVY; x.fillText(t, px - 42, yy + 21); px -= w + 10; }); });
    }
    x.direction = 'rtl'; x.textAlign = 'right';
    const defs = [
      { k: 'no', w: 60 }, { k: 'hotel', w: AR2 ? 345 : 280 }, { k: 'loc', w: AR2 ? 275 : 290 },
      { k: 'dbl', w: 150, i: 0, h: 'h_dbl' }, { k: 'sgl', w: 125, i: 1 }, { k: 'inf', w: 110, i: 2, h: 'h_inf' }, { k: 'c26', w: 125, i: 3, h: 'h_c26' }, { k: 'c612', w: 125, i: 4, h: 'h_c612' }
    ].filter(c => !Q.lab && (c.i == null || cols[c.i]));
    // Q.lab (sadece otel / elle gruplar, 03.12.2026): sütunlar [anahtar, değer sırası]
    if (Q.lab) { defs.push({ k: 'no', w: 60 }, { k: 'hotel', w: 330 }, { k: 'loc', w: 260 }); const H2 = Q.lab.some(([k]) => k === 's_sgl') ? { s_dbl: 'h_dbl', s_inf: 'h_inf', s_c26: 'h_c26', s_c612: 'h_c612' } : {}; Q.lab.forEach(([k, i]) => H2[k] ? defs.push({ k, i, w: 165, h: H2[k] }) : defs.push({ k, i, w: 165, t: SK.L(lang, k, { n: Q.P.nTxt ? (Q.P.nTxt[lang] || Q.P.nTxt.ku || '') : '' }) })); }
    // 04.12.2026: renk fiyata göre otomatik – en ucuz %20 uygun, sonraki %50 daha pahalı, en pahalı %30
    const pk = R => { const v = R.v || []; for (const c of defs) if (c.i != null && v[c.i] != null && v[c.i] !== '') return +String(v[c.i]).replace(/,/g, ''); const f = v.find(a => a != null && a !== ''); return f == null ? null : +String(f).replace(/,/g, ''); };
    rows = SK.byPrice(rows, pk);   // 04.12.2026: ucuzdan pahalıya, renkler karışmasın
    const pr = rows.map(pk), srt = pr.filter(v => v != null && !isNaN(v)).sort((a, b) => a - b), nn = srt.length;
    const n1 = nn < 3 ? (nn ? 1 : 0) : Math.max(1, Math.round(nn * 0.2)), n3 = nn < 3 ? (nn > 1 ? 1 : 0) : Math.max(1, Math.round(nn * 0.3));
    const tierOf = v => { if (v == null || isNaN(v) || !nn) return 2; const i = srt.indexOf(v); return i < n1 ? 1 : i >= nn - n3 ? 3 : 2; };
    const TC = { 1: { bg: '#E6F5EC', bar: '#0A7A3E', fg: NAVY, pr: '#0A6B36', ln: '#C6E5D2' }, 2: { bg: '#FFF6E0', bar: '#E0A526', fg: NAVY, pr: '#16202E', ln: '#F0DFB4' }, 3: { bg: '#E8F0FD', bar: '#1D5FD1', fg: NAVY, pr: '#174FB0', ln: '#C6D8F7' } };
    const total = defs.reduce((a, c) => a + c.w, 0); const scale = (W - 40) / total;
    let cx = W - 20; defs.forEach(c => { c.w *= scale; c.r = cx; cx -= c.w; c.c = c.r - c.w / 2; });
    let y = headH;
    x.fillStyle = GOLD; x.fillRect(20, y + 8, W - 40, thH - 8);
    x.fillStyle = '#fff'; x.textAlign = 'center';
    defs.forEach(c => {
      if (c.t) { const p = String(c.t).split(' – '); x.font = `700 20px ${F}`; if (p.length > 1) { x.fillText(fitT(x, p[0], c.w - 8), c.c, y + 32); x.font = `600 17px ${F}`; x.fillText(fitT(x, p.slice(1).join(' – '), c.w - 8), c.c, y + 58); } else x.fillText(fitT(x, p[0], c.w - 8), c.c, y + 42); }
      else if (c.h) { const [a, b] = SK.L(lang, c.h).split('|'); x.font = `700 21px ${F}`; x.fillText(a, c.c, y + 32); x.font = `600 17px ${F}`; x.fillText(b, c.c, y + 58); }
      else { x.font = `700 22px ${F}`; x.fillText(SK.L(lang, c.k), c.c, y + 42); }
    });
    y += thH;
    rows.forEach((R, idx) => {
      const h = R.h, vals = R.v, b = tierOf(pr[idx]), T = TC[b], dark = false;
      x.fillStyle = T.bg; x.fillRect(20, y, W - 40, rowH);
      x.fillStyle = T.bar; x.fillRect(W - 28, y, 8, rowH);
      x.fillStyle = T.ln; x.fillRect(20, y + rowH - 1, W - 40, 1);
      defs.forEach(c => {
        x.textAlign = 'center'; x.direction = 'ltr';
        if (c.k === 'no') { x.fillStyle = dark ? '#fff' : '#33415c'; x.font = `500 20px ${F}`; x.fillText(String(idx + 1), c.c, y + rowH / 2); }
        else if (c.k === 'hotel' && SK.arN(h.name)) { const ft = (t, z, yy, wt) => { do x.font = `${wt} ${z}px ${F}`; while (x.measureText(t).width > c.w - 14 && --z > 13); x.fillText(t, c.c, yy); };
          x.fillStyle = dark ? '#fff' : NAVY; ft(SK.hname(h.name), 22, y + 25, 700); x.direction = 'rtl'; ft(SK.arN(h.name), 20, y + 54, 600); x.direction = 'ltr'; }
        else if (c.k === 'hotel') { x.fillStyle = dark ? '#fff' : NAVY; x.font = `700 22px ${F}`; x.fillText(fitT(x, h.name, c.w - 14), c.c, y + rowH / 2); }
        else if (c.k === 'loc') {
          const extra = [h.stars ? h.stars + ' ★' : '', (h.tags || []).includes('pool') ? SK.L(lang, 'pool') : '', (h.tags || []).includes('kitchen') ? SK.L(lang, 'kitchen') : ''].filter(Boolean).join(' · ');
          x.fillStyle = dark ? '#dfe6f7' : '#33415c'; x.font = `500 19px ${F}`; x.fillText(fitT(x, h.loc + (extra ? '  ·  ' + extra : ''), c.w - 14), c.c, y + rowH / 2);
        } else { const v = vals[c.i]; x.fillStyle = T.pr; x.font = `700 25px ${F}`; x.fillText(v == null ? '—' : '$' + v, c.c, y + rowH / 2); }
        x.direction = 'rtl';
      });
      y += rowH;
    });
    x.fillStyle = '#FFFFFF'; x.fillRect(0, y + 18, W, H - y - 18);
    x.fillStyle = gl; x.fillRect(0, y + 18, W, 4);
    x.textAlign = 'right'; x.direction = 'rtl'; x.fillStyle = '#B3261E'; x.font = `700 22px ${F}`; x.fillText(SK.L(lang, 'note'), W - 40, y + 58);
    x.fillStyle = GOLD; x.font = `700 27px ${F}`; cnL.forEach((l, i) => x.fillText(l, W - 40, y + 106 + i * 42));
    // 07.12.2026: altta sadece not kalır (tarih, Sky King yazısı ve WhatsApp numaraları kaldırıldı)
    return cv;
    function fitT(ctx, s, w) { s = String(s); if (ctx.measureText(s).width <= w) return s; while (s.length > 3 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  };

  /* 30.12.2026: açık tema – eski şehir sayfasının lacivert stilinin üstüne yazılır */
  SK.LIGHT = `.cty button.on{color:#fff!important}.t .p2,.p2{background:#E9EEF5;color:#16202E}a.vsoc.vig{background:linear-gradient(45deg,#C13584,#8134af)!important}.pnote{color:#6B4E00;background:#FFF9E8;border-color:#E3C56A}.g-sea,.g-near,.g-city,.g-uz{background:#E8F0FD;border-color:#A9C4F2}:host,:root{color-scheme:light;--bg:#F3F5F8;--bg2:#F6F8FB;--card:#FFFFFF;--line:#D5DDE8;--gold:#1D5FD1;--gold2:#1D5FD1;--tx:#16202E;--txt:#16202E;--mu:#55606F;--mut:#55606F;--ok:#0A7A3E}:host{color:#16202E}.h,.t,.mopt,.grp,.fol,.mgr,.xb,.faqb{box-shadow:0 1px 3px rgba(20,32,46,.07)}.skp b{color:#16202E}.skp .m{background:#E8F0FD}.skp .m b{color:#1D5FD1}.hi,.tags span,.gi{background:#E9EEF5}.chip.on,.chip.back,.vbtn.on,.vbtn.need,.h .rib{color:#fff}.fhead{background:#E6F5EC;border-color:#0A7A3E}.fhead p{color:#24563A}.fd.y{background:#E6F5EC;color:#0A6B36}.fd.n{background:#FDECEC;color:#B3261E}.t .p{background:#E8F0FD;color:#1D5FD1}.free{border-color:#0A7A3E;box-shadow:none}.vd.off{background:#E9EEF5!important;color:#55606F!important}.viph{background:#FFF9E8;border-color:#E3C56A}.viph h2{color:#6B4E00}.viph p{color:#4A3B12}.h.hvip{background:#fff;box-shadow:0 1px 3px rgba(20,32,46,.07)}.acts a:not(.vd):not(.hsoc):not(.wa):not(.vsoc):not(.vig):not(.vfb){background:#fff;border-color:#C5CEDA}`;
  SK.ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  // 15.12.2026: kod/şifre bu cihazda kalıcı: sadece şifre gerçekten yanlışsa (çözülemezse) silinir, internet hatasında silinmez
  /* 25.12.2026: rakam kutuları sadece yazarak değişir – fare tekerleği / trackpad, ok tuşları ve küçük oklar rakamı değiştirmez */
  const numEl = el => el && el.tagName === 'INPUT' && el.type === 'number';
  document.addEventListener('wheel', () => { if (numEl(document.activeElement)) document.activeElement.blur(); }, { capture: true, passive: true });
  document.addEventListener('keydown', e => { if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && numEl(e.target)) e.preventDefault(); }, true);
  { const st = document.createElement('style'); st.textContent = 'input[type=number]{-moz-appearance:textfield;appearance:textfield}input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}'; document.head.appendChild(st); }
  const CWD = ['ش', 'ئێک', 'دوو', 'سێ', 'چار', 'پێنج', 'ئەینی'];
  SK.calOpen = function(D, re){
    let a = '', el = document.createElement('div'); const t0 = SK.today(), Y = +t0.slice(0, 4), M = +t0.slice(4, 6) - 1, two = x => String(x).padStart(2, '0');
    el.id = 'cal'; let ms = '';
    for (let k = 0; k < 15; k++) { const f = new Date(Date.UTC(Y, M + k, 1)), y = f.getUTCFullYear(), m = f.getUTCMonth(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), sp = (f.getUTCDay() + 1) % 7;   // hafta cumartesi başlar
      ms += `<div class="cm" data-m="${y}${two(m + 1)}"><h4>هەیڤا ${m + 1} – ${y}</h4><div class="cg">${'<i></i>'.repeat(sp)}${Array.from({ length: n }, (_, q) => { const d = `${y}${two(m + 1)}${two(q + 1)}`; return `<button type="button" data-c="${d}" ${d < t0 ? 'disabled' : ''}>${q + 1}</button>`; }).join('')}</div></div>`; }
    el.innerHTML = `<div class="cb"><div class="ch"><b id="cT"></b><button type="button" class="btn sm ghost" id="cX">✕</button></div><div class="cg cw">${CWD.map(x => `<span>${x}</span>`).join('')}</div><div class="cs">${ms}</div></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    const paint = () => { const A = a || D.a, B = a ? '' : D.b; el.querySelector('#cT').textContent = a ? '🛬 نوکە ڕۆژا زڤڕینێ هەلبژێرە' : '🛫 ڕۆژا چوونێ هەلبژێرە';
      el.querySelectorAll('[data-c]').forEach(b => { const d = b.dataset.c; b.className = d === A ? 'sa' : d === B ? 'sb' : A && B && d > A && d < B ? 'in' : ''; if (a) b.disabled = d < a || d < t0; }); };
    const close = () => { document.removeEventListener('keydown', esc1); el.remove(); document.body.style.overflow = ''; re(); };
    const esc1 = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc1);
    el.onclick = e => { if (e.target === el || e.target.closest('#cX')) return close(); const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; const d = b.dataset.c;
      if (!a) { a = D.a = d; D.b = ''; D.own = false; return paint(); }
      if (d === a) return; D.b = d; D.own = true; paint(); close(); };
    paint(); if (D.a) { const m = el.querySelector(`[data-m="${D.a.slice(0, 6)}"]`); if (m) el.querySelector('.cs').scrollTop = m.offsetTop - el.querySelector('.cs').offsetTop; }
  };
  SK.badKey = e => !!e && (e.name === 'OperationError' || e.message === 'pw');
  SK.sleep = ms => new Promise(r => setTimeout(r, ms));
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) { }
  // yönetici dosyası: önce GitHub'daki en son hali, olmazsa yayındaki kopya
  SK.loadAdminBox = async function () {
    const g = await SK.ghRaw(SK.CFG.adminUrl); if (g) return g;
    const r = await fetch(SK.CFG.adminUrl + '?v=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('Yönetici dosyası bulunamadı (' + r.status + ')');
    return r.json();
  };
  // bu cihazda yönetici şifresi kayıtlıysa çalışan kodu ayrıca sorulmaz
  SK.empFromAdmin = async function () {
    const ap = SK.ls.get('sk_ap'); if (!ap) return null;
    try { const A = await SK.decrypt(await SK.loadAdminBox(), ap); const c = A && A.settings && A.settings.empCode; if (c) SK.ls.set('sk_emp', c); return c || null; } catch (e) { return null; }
  };
  SK.ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } } };
  SK.ask = (msg, def) => { if (SK.DEMO) return def === undefined ? true : def; return def === undefined ? confirm(msg) : prompt(msg, def); };
  SK.saveBlob = (blob, name) => {
    if (SK.DEMO) { const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:200;overflow:auto;padding:20px;text-align:center;cursor:pointer'; o.innerHTML = '<p style="color:#fff">' + name + ' – kapatmak için dokunun</p>'; const im = new Image(); im.style.maxWidth = '100%'; im.src = URL.createObjectURL(blob); o.appendChild(im); o.onclick = () => o.remove(); document.body.appendChild(o); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  };
  SK.toBlob = cv => new Promise(r => { try { cv.toBlob(b => r(b), 'image/png'); } catch (e) { r(null); } });
  SK.toast = (msg, ms = 2200) => { let t = SK.$('#sk-toast'); if (!t) { t = document.createElement('div'); t.id = 'sk-toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); };
  SK.copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { } ta.remove(); return ok; } };
})();

/* 03.12.2026: çalışan sayfası – teklif görseli (🖼️ وێنە): telefonda paylaş, bilgisayarda indir */
(function () { const SK = window.SK; if (!SK) return;
  /* 10.12.2026: müşteriye giden link her zaman otomatik kısaltılır (is.gd, olmazsa v.gd). WhatsApp'ta sadece kısa link + önizleme (grup adı ve logo) görünür. */
  SK._sh = {};
  SK.shorten = function (url) {
    if (!url || SK.DEMO) return Promise.resolve(url);
    if (SK._sh[url]) return SK._sh[url];
    const jp = host => new Promise((res, rej) => {
      const cb = '_skS' + Math.random().toString(36).slice(2), sc = document.createElement('script');
      let t; const done = () => { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } sc.remove(); };
      t = setTimeout(() => { window[cb] = () => {}; sc.remove(); rej(new Error('timeout')); }, 8000);
      window[cb] = d => { done(); (d && d.shorturl) ? res(d.shorturl) : rej(new Error((d && d.errormessage) || 'err')); };
      sc.onerror = () => { done(); rej(new Error('net')); };
      sc.src = 'https://' + host + '/create.php?format=json&logstats=0&callback=' + cb + '&url=' + encodeURIComponent(url);
      document.head.appendChild(sc);
    });
    const p = jp('is.gd').catch(() => jp('v.gd')).catch(() => url);
    SK._sh[url] = p; p.then(u => { if (u === url) delete SK._sh[url]; });
    return p;
  };
  // WhatsApp / لینک / وێنە butonları: hep kısa link kullanır
  SK.wireShare = function (url, mkMsg, imgFn) {
    const key = url, wa = SK.$('#bWa'), cp = SK.$('#bCopy'), im = SK.$('#bImg'); SK._cur = key; let U = url;
    const waOf = u => 'https://wa.me/?text=' + encodeURIComponent(mkMsg(u));
    const setU = u => { if (SK._cur !== key) return; U = u; if (wa) wa.href = waOf(U); };
    setU(url);
    clearTimeout(SK._shT); SK._shT = setTimeout(() => SK.shorten(url).then(setU), 500);
    const get = async () => { if (U !== url) return U; const u = await SK.shorten(url); setU(u); return u; };
    if (wa) wa.onclick = async e => { if (U !== url) return; e.preventDefault(); const w = window.open('', '_blank'); const h = waOf(await get()); if (w) w.location.href = h; else location.href = h; };
    if (cp) cp.onclick = async () => { const u = await get(); SK.toast((await SK.copy(u) ? 'لینک هاتە کۆپیکرن ✓ ' : '🔗 ') + u, 8000); };
    if (im) im.onclick = async () => imgFn(mkMsg(await get()));
  };
  SK.imgSend = async function (pub, Q, name, msg) {
    const b = await SK.toBlob(await SK.drawCard(pub, Q, 'ku', SK.today())); if (!b) return SK.toast('وێنە نەهاتە چێکرن');
    const file = new File([b], name.replace(/[^\w\-.]+/g, '_') + '.png', { type: 'image/png' });
    const mob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!SK.DEMO && mob && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: msg }); return; } catch (e) { } }
    SK.saveBlob(b, file.name); SK.toast('وێنە هاتە داگرتن ✓');
  };
})();

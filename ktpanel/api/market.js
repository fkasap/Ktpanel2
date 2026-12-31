// Küresel + BIST piyasa köprüsü — Yahoo Finance (CORS'suz, sunucu tarafı).
// 3 aylık günlük seriden 1G/1H/1A/3A değişimleri hesaplar; sektör ısı haritası
// ve model portföy sicili bu endpoint'ten CANLI beslenir.

// Asya-Pasifik piyasa modu: Twelve Data'dan endeks+forex+tahvil (batch, tek istek).
// API key process.env.TWELVEDATA_KEY (Vercel env var, koda gömülü DEĞİL).
// Ucretsiz tier: 800/gun, 8/dk. Batch endpoint 1 istek = limite rahat.
// Sembol formatlari degisebilir; donmeyeni atlar. Veri ~gecikmeli (ucretsiz tier).
async function asyaModu(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
  const key = process.env.TWELVEDATA_KEY;
  if(!key) return res.status(200).json({ ok:false, err:'TWELVEDATA_KEY tanımlı değil (Vercel env var)' });
  // Sembol seti (geniş kapsam). ad = gösterim adı.
  // SADECE Yahoo'da OLMAYAN eksikler (endekslerin çoğu market.js Yahoo'dan geliyor).
  // Bu, Twelve Data 8/dk limitini korur ve mükerrer çekimi önler.
  // Twelve Data ucretsiz tier: endeksler (STI/SENSEX) ve tahvil YOK — sadece forex geliyor.
  // Asya endeksleri zaten market.js Yahoo'dan cekiliyor (Nikkei/KOSPI/HangSeng/...).
  // Bu mod Yahoo'nun vermedigi Asya FOREX'i ekler (4 pariteler, dogrulandi).
  const SEMBOL = [
    {s:'USD/JPY',ad:'USD/JPY',grup:'forex', ulke:'Japon Yeni'},
    {s:'USD/CNH',ad:'USD/CNH',grup:'forex', ulke:'Çin Yuanı (offshore)'},
    {s:'USD/KRW',ad:'USD/KRW',grup:'forex', ulke:'Kore Wonu'},
    {s:'USD/INR',ad:'USD/INR',grup:'forex', ulke:'Hint Rupisi'},
  ];
  const semboller = SEMBOL.map(x=>x.s).join(',');
  try{
    const url = 'https://api.twelvedata.com/quote?symbol='+encodeURIComponent(semboller)+'&apikey='+key;
    const bas={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36','Accept':'application/json,*/*'};
    let r = null;
    try{ r = await fetch(url, { headers:bas, signal: AbortSignal.timeout(20000) }); }
    catch(e1){ await new Promise(x=>setTimeout(x,800));
      try{ r = await fetch(url, { headers:bas, signal: AbortSignal.timeout(20000) }); }catch(e2){ r=null; } }
    if(!r) throw new Error('HKMA yanıt vermedi (iki deneme)');
    const j = await r.json();
    // Batch yanıtı: { "N225": {...}, "HSI": {...} } ya da tek sembolse düz obje
    const out = [];
    SEMBOL.forEach(meta=>{
      const d = j[meta.s] || (j.symbol===meta.s ? j : null);
      if(d && !d.code && (d.close!=null || d.price!=null)){
        const fiyat = parseFloat(d.close!=null?d.close:d.price);
        const chg = d.percent_change!=null ? parseFloat(d.percent_change) : null;
        if(isFinite(fiyat)){
          out.push({ sembol:meta.s, ad:meta.ad, grup:meta.grup, ulke:meta.ulke,
            fiyat:+fiyat.toFixed(meta.grup==='forex'?4:2),
            degisim: chg!=null&&isFinite(chg) ? +chg.toFixed(2) : null });
        }
      }
    });
    return res.status(200).json({ ok:true, kaynak:'Twelve Data', gecikmeli:true,
      tarih:new Date().toISOString().slice(0,16).replace('T',' '),
      veri:out, istenenSayi:SEMBOL.length, gelenSayi:out.length,
      ham: out.length===0 ? j : undefined });   // hiç veri yoksa ham yanıtı debug için döndür
  }catch(e){
    return res.status(200).json({ ok:false, err:'Twelve Data: '+String(e.message||e).slice(0,120) });
  }
}

// §119 HAM SERİ — teknik analiz ekranının veri kaynağı.
// Diğer modlar ÖZET döndürür (p, chg, h1, a1, q3); teknik göstergeler HAM seriye
// ihtiyaç duyar. TATİL BARI SÜZGECİ: Yahoo kapalı günleri düz barla doldurur
// (açılış=yüksek=düşük=kapanış, hacim 0). İKİSİ BİRDEN olmalı — yalnız hacim 0
// yetmez (likit olmayan isimde gerçek olabilir), yalnız düz OHLC de yetmez
// (limitli gün gerçektir).
async function seriModu(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  /* §526: küresel semboller de (^GSPC ^TNX GC=F DX-Y.NYB TRY=X) — taktik duruş modeli trend/faiz/kur geçmişi ister.
     Nokta, ^ ya da = içeren kod Yahoo sembolüdür (.IS eklenmez); düz kod BIST hissesi/endeksidir. */
  const kod = String((req.query && req.query.kod) || '').toUpperCase().replace(/[^A-Z0-9.^=-]/g, '').slice(0, 14);
  if (!kod) return res.status(200).json({ ok:false, err:'kod gerekli' });
  const gun = Math.min(Math.max(parseInt(req.query && req.query.gun) || 365, 60), 1825);
  const aralik = gun <= 95 ? '3mo' : gun <= 200 ? '6mo' : gun <= 400 ? '1y' : gun <= 800 ? '2y' : '5y';
  const sembol = /[.^=]/.test(kod) ? kod : (kod + '.IS');
  try{
    const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' +
      encodeURIComponent(sembol) + '?interval=1d&range=' + aralik;
    const r = await fetch(url, { headers:{ 'User-Agent':'Mozilla/5.0 (KtPanel/1.0)' },
      signal: AbortSignal.timeout(12000) });
    if(!r.ok) return res.status(200).json({ ok:false, err:'Yahoo HTTP '+r.status, bar:[] });
    const j = await r.json();
    const d = j && j.chart && j.chart.result && j.chart.result[0];
    if(!d) return res.status(200).json({ ok:false, err:'sembol \u00e7\u00f6z\u00fclemedi: '+sembol, bar:[] });
    const q = ((d.indicators||{}).quote||[])[0] || {};
    const T = d.timestamp || [];
    const bar = [], atlanan = [];
    for(let i=0;i<T.length;i++){
      const o=q.open&&q.open[i], h=q.high&&q.high[i], l=q.low&&q.low[i], c=q.close&&q.close[i];
      const v=(q.volume&&q.volume[i])||0;
      if(![o,h,l,c].every(x=>typeof x==='number'&&isFinite(x)&&x>0)) continue;
      if((o===h && h===l && l===c) && v===0){ atlanan.push(1); continue; }
      bar.push({ t:new Date(T[i]*1000).toISOString().slice(0,10),
                 o:+o.toFixed(4), h:+h.toFixed(4), l:+l.toFixed(4), c:+c.toFixed(4), v:v });
    }
    const meta = d.meta || {};
    return res.status(200).json({ ok: bar.length>20, kod, sembol, aralik,
      adet: bar.length, atlananTatilBari: atlanan.length,
      sonFiyat: (typeof meta.regularMarketPrice==='number') ? meta.regularMarketPrice : (bar.length?bar[bar.length-1].c:null),
      paraBirimi: meta.currency || null, bar,
      ...(bar.length>20 ? {} : { err:'seri k\u0131sa: '+bar.length+' bar' }) });
  }catch(e){
    return res.status(200).json({ ok:false, err:'Yahoo seri: '+String(e.message||e).slice(0,110), bar:[] });
  }
}

// Hafif toplu fiyat modu: portföy + değerleme için 141 hisse SON fiyatı (seri yok).
// ?mod=fiyat&kodlar=AAA,BBB,... → { fiyat:{AAA:12.3,...}, tarih }
async function fiyatModu(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=180, stale-while-revalidate=600');
  const kodlar = String(req.query.kodlar||'').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean).slice(0,200);
  if(!kodlar.length) return res.status(400).json({ ok:false, err:'kodlar boş' });
  const ONCEKI={};
  const sonFiyat = async (kod) => {
    try{
      const url='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(kod+'.IS')+'?interval=1d&range=1d';
      const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (KtPanel/1.0)'},signal:AbortSignal.timeout(8000)});
      if(!r.ok) return null;
      const j=await r.json();
      const res0=j&&j.chart&&j.chart.result&&j.chart.result[0];
      if(!res0) return null;
      const m=res0.meta||{};
      /* §590: önceki kapanış da alınır (ısı haritası günlük değişimi). Yanıt GERİYE UYUMLU: 'fiyat' aynı, 'degisim' eklendi. */
      const onc=(typeof m.chartPreviousClose==='number'&&m.chartPreviousClose>0)?m.chartPreviousClose:((typeof m.previousClose==='number'&&m.previousClose>0)?m.previousClose:null);
      if(typeof m.regularMarketPrice==='number'){ if(onc) ONCEKI[kod]=onc; return m.regularMarketPrice; }
      const c=(((res0.indicators||{}).quote||[])[0]||{}).close||[];
      for(let i=c.length-1;i>=0;i--) if(typeof c[i]==='number'&&isFinite(c[i])) return c[i];
      return null;
    }catch(e){ return null; }
  };
  // 10'lu havuz (Yahoo'ya nazik, Vercel süresine sığar)
  const out={}; let i=0;
  const isci=async()=>{ while(i<kodlar.length){ const k=i++; const v=await sonFiyat(kodlar[k]); if(v!=null) out[kodlar[k]]=+v.toFixed(2); } };
  await Promise.all(Array.from({length:Math.min(10,kodlar.length)}, isci));
  const degisim={}; for(const k in out){ const o=ONCEKI[k]; if(o){ const d=(out[k]/o-1)*100; if(isFinite(d)&&Math.abs(d)<=25) degisim[k]=+d.toFixed(2); } }   /* ±%25 üstü: bölünme/bedelli günü — renklendirilmez */
  return res.status(200).json({ ok:true, fiyat:out, degisim, tarih:new Date().toISOString().slice(0,10), adet:Object.keys(out).length });
}


// ═══ FRED modu — ABD tahvil getirileri + enflasyon beklentisi (canlı) ═══
// Key: env FRED_KEY (https://fred.stlouisfed.org). Seriler: DGS2/5/10/30 (tahvil),
// T5YIE/T10YIE (breakeven enflasyon bekl.), DFF (efektif fed funds).
/* §615 FRED GEÇMİŞ — aralık çubuğu ve dünya matrisi için ~2 yıllık AYLIK seri (ay sonu). fredModu yalnız son değeri döndürür; "kendi
   geçmişine göre nerede" sorusu için geçmiş gerekir. ?ids=A,B (≤16) · ?yillik=X,Y → o seriler yıllık % değişim (FRED units=pc1) olarak gelir.
   Yanıt: seriler[id] = { v:[...eski→yeni], t0, t1 } ya da null (seri yok / boş). 12 saat önbellek: aylık veri gün içinde değişmez. */
async function fredGecmisModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=86400');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const KEY = process.env.FRED_KEY; if(!KEY) return res.status(200).json({ ok:false, err:'FRED_KEY tanımlı değil', seriler:{} });
  const temiz = s => String(s||'').split(',').map(x=>x.trim().toUpperCase()).filter(x=>/^[A-Z0-9_]{2,30}$/.test(x));
  const ids = temiz(req.query.ids).slice(0,16), yil = new Set(temiz(req.query.yillik));
  if(!ids.length) return res.status(200).json({ ok:false, err:'ids boş', seriler:{} });
  const d = new Date(); d.setMonth(d.getMonth()-25); const bas = d.toISOString().slice(0,10); const out = {};
  const bir = async id => { try{
      const u='https://api.stlouisfed.org/fred/series/observations?series_id='+id+'&api_key='+KEY+'&file_type=json&observation_start='+bas+'&frequency=m&aggregation_method=eop'+(yil.has(id)?'&units=pc1':'');
      const r = await fetch(u, { signal: AbortSignal.timeout(9000) }); if(!r.ok){ out[id]=null; return; }
      const j = await r.json(); const G = (j.observations||[]).filter(o=>o.value&&o.value!=='.').map(o=>[o.date, +parseFloat(o.value).toFixed(4)]).filter(x=>isFinite(x[1]));
      out[id] = G.length>=6 ? { v:G.map(x=>x[1]), t0:G[0][0], t1:G[G.length-1][0] } : null;
    }catch(e){ out[id]=null; } };
  for(let i=0;i<ids.length;i+=3){ await Promise.all(ids.slice(i,i+3).map(bir)); if(i+3<ids.length) await new Promise(r=>setTimeout(r,350)); }   /* §616: 3'erli, araya nefes — hız sınırı */
  if(Object.values(out).filter(Boolean).length < ids.length/2) res.setHeader('Cache-Control','no-store');   /* §616: boş yanıt 12 saat yapışmasın */
  return res.status(200).json({ ok:true, kaynak:'FRED (aylık, ay sonu)', seriler:out });
}
async function fredModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const KEY = process.env.FRED_KEY;
  if(!KEY) return res.status(200).json({ ok:false, err:'FRED_KEY tanımlı değil (Vercel env var)', seriler:{} });
  // tip: 'seviye' = son değer + fark · 'yillik' = endeksten yıllık % hesabı (12 ay geriye)
  const SERILER = [
    ['DGS2','seviye'],['DGS5','seviye'],['DGS10','seviye'],['DGS30','seviye'],
    ['T5YIE','seviye'],['T10YIE','seviye'],['DFF','seviye'],
    /* §174: POLİTİKA FAİZİ. Panelde yalnız DFF (EFEKTİF fed funds) vardı — o,
       aralığın içinde yüzen piyasa oranıdır. Fed'in AÇIKLADIĞI şey HEDEF ARALIK:
       DFEDTARL (alt) – DFEDTARU (üst). 29 Tem 2026 kararı %3,50–3,75.
       İkisini karıştırmak TCMB tarafındaki AOFM/politika faizi ayrımının aynısı
       (§125): biri kurulun ilan ettiği, diğeri piyasada oluşan. Panel ikisini de
       gösterir ve aradaki farkı yazar. */
    ['DFEDTARL','seviye'],['DFEDTARU','seviye'],
    /* §440 DE/JP eğri uçları (aylık OECD serileri, FRED): 3A bankalararası + 10Y devlet — eğri görseli DE·JP için canlı kısa/uzun uç */
    ['IR3TIB01DEM156N','seviye'],['IRLTLT01DEM156N','seviye'],['IR3TIB01JPM156N','seviye'],['IRLTLT01JPM156N','seviye'],
    ['DFII10','seviye'],['BAMLH0A0HYM2','seviye'],['DTWEXBGS','seviye'],
    ['VIXCLS','seviye'],['ICSA','seviye'],['UNRATE','seviye'],
    /* Enflasyon kırılımı (endeks → yıllık %)
       §271 SA -> NSA. Manşet ve çekirdek TÜFE için MEVSİMSELLİKTEN ARINDIRILMAMIŞ
       (NS) seriler kullanılır. ÖLÇÜM (12 Ağu, BLS Temmuz yayını):
         BLS manşet %3,4 · çekirdek %2,5   (NSA, 12 aylık değişim — dünyanın
                                            konuştuğu ve haberlere giren rakam)
         panel   %3,54 · %2,79             (CPIAUCSL/CPILFESL = SA serilerinden
                                            hesaplanmış y/y)
       Hesap DOĞRUYDU, SERİ YANLIŞTI. BLS 12 aylık değişimi HER ZAMAN NSA
       yayınlar; SA seri aylık değişim içindir. İkisinden y/y çıkarınca
       manşette 0,14, çekirdekte 0,29 puan sapma oluşuyordu.
       CPIAUCNS = manşet NSA · CPILFENS = çekirdek NSA.
       DİĞERLERİ SA KALDI: enerji/barınma/hizmet kalemleri kırılım içindir ve
       panelde ivme (fark) ile okunur; orada SA daha stabil. PCEPILFE zaten
       Fed'in kendi pusulası ve SA yayınlanır. */
    ['CPIAUCNS','yillik'],['CPILFENS','yillik'],['CPIENGSL','yillik'],
    ['CUSR0000SAH1','yillik'],['CUSR0000SASLE','yillik'],['PCEPILFE','yillik'],
    // Fed bilançosu (seviye, mlr$)
    ['WALCL','seviye'],['RRPONTSYD','seviye'],['WRESBAL','seviye'],
    /* §280 GSYH — ABD ve EURO BÖLGESİ, ikisi de FRED'den.
       ECB'nin MNA akışı da var ama anahtar yapısı §275'te gördüğümüz gibi
       degisken; FRED Eurostat verisini zaten tasiyor ve bu uc CALISIYOR.
       Tek kaynak, tek bicim, tahmin yok.
       A191RL1Q225SBEA : ABD reel GSYH, ceyreklik YILLIKLANDIRILMIS % —
                         "ekonomi %X buyudu" dendiginde kastedilen MANSET rakam.
                         Zaten yuzde, o yuzden 'seviye'.
       CLVMNACSCAB1GQEA19 : Euro bolgesi reel GSYH SEVIYESI (zincirlenmis).
                         'yillik' ile y/y buyumeye cevrilir — §272'deki tarih
                         eslemesi ceyreklik seride de calisir (12 ay geri =
                         ayni ceyrek, gecen yil). */
    ['A191RL1Q225SBEA','seviye'],['CLVMNACSCAB1GQEA19','yillik'],
    // Konjonktür & resesyon radarı
    ['T10Y3M','seviye'],['SAHMREALTIME','seviye'],['GDPNOW','seviye'],
    ['NFCI','seviye'],['PAYEMS','seviye'],['RSAFS','yillik'],['UMCSENT','seviye'],
    /* §354 İŞGÜCÜ + ENERJİ STOKLARI (20 Ağu, kullanıcı isteği: "petrol, JOLTS,
       PMI verileri Actions'ta görebilir miyiz").
       ÖLÇÜM: ForexFactory takvimi (§319) bu olayların TARİHİNİ ve BEKLENTİSİNİ
       veriyor ama GERÇEKLEŞEN değeri YOK (alanlar: title/country/date/impact/
       forecast/previous — "actual" yok). Gerçekleşen için FRED doğru kaynak.
       JTSJOL  : JOLTS açık pozisyon (bin kişi) — işgücü talebinin önden
                 göstergesi; Fed'in yakından izlediği gevşeme ölçüsü.
       JTSQUR  : istifa oranı — işçi güveni; ücret baskısıyla birlikte okunur.
       WCESTUS1: ABD ham petrol stokları (bin varil, haftalık EIA) — takvimdeki
                 "Crude Oil Inventories" olayının GERÇEKLEŞEN karşılığı.
       WGTSTUS1: benzin stokları · WPULEUS3: rafineri kapasite kullanımı %
       DCOILWTICO: WTI spot — stok/talep okumasının fiyat ayağı.
       PMI NOTU: ISM ve S&P Global PMI serileri FRED'de LİSANSLI DEĞİL (telif
       nedeniyle kaldırıldı). O yüzden PMI için takvimdeki beklenti/önceki
       kullanılmaya devam edilir; uydurma seri eklenmez. */
    ['JTSJOL','seviye'],['JTSQUR','seviye'],
    ['WCESTUS1','seviye'],['WGTSTUS1','seviye'],['WPULEUS3','seviye'],['DCOILWTICO','seviye'],
    // Euro bölgesi 10Y tahvil getirileri (OECD serisi — ECB ağı kapalıyken sunucu yolu)
    ['IRLTLT01DEM156N','seviye'],['IRLTLT01ITM156N','seviye'],['IRLTLT01FRM156N','seviye']
  ];
  const bir = async ([id, tip])=>{
    try{
      const limit = tip==='yillik' ? 26 : 10; // yıllık hesap için 13+ ay gözlem
      const u='https://api.stlouisfed.org/fred/series/observations?series_id='+id+
        '&api_key='+KEY+'&file_type=json&sort_order=desc&limit='+limit;
      const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
      if(!r.ok) return [id, null];
      const j = await r.json();
      const gozlemler = (j.observations || []).filter(o=>o.value && o.value!=='.');
      if(!gozlemler.length) return [id, null];
      if(tip==='yillik'){
        /* §272 HAM GÖZLEM TEŞHİSİ. 12 Ağu: panel CPIAUCNS için %3,52 hesapladı,
           BLS manşeti %3,4. Hesap yöntemi doğru görünüyor (0 ÷ 12) ama
           doğrulamak için HAM SEVİYELERİ görmek gerekti; tarayıcıdan FRED'e
           CORS yüzünden gidilemiyor. ?hamSeri=CPIAUCNS ile ilk 14 gözlem
           döndürülür — tahmin etmek yerine ÖLÇMEK için. */
        if(String((req.query && req.query.hamSeri) || '').toUpperCase() === id){
          globalThis.__hamGozlem = { id, gozlemler: gozlemler.slice(0,14).map(o=>[o.date,o.value]) };
        }
        // Yıllık %: son gözlem vs 12 ay öncesi (aylık seri → index 12); bir önceki ayın yıllığı da (trend farkı)
        if(gozlemler.length < 14) return [id, null];
        /* §272 TARİHE GÖRE EŞLE — İNDEKS SAYMA.
           BULGU (12 Ağu): panel CPIAUCNS için %3,52 hesapladı, BLS %3,4.
           SEBEP: gozlemler[0] ÷ gozlemler[12] yapılıyordu. Ama FRED listesinde
           2025-10 GÖZLEMİ YOKTU (boş/'.'	 değer süzülmüş) ve indeks 12,
           Temmuz 2025 yerine HAZİRAN 2025'e denk geldi:
             333.918 / 322.561 (Haz'25) - 1 = 3,52%   ← panel, YANLIŞ ay
             333.918 / 323.048 (Tem'25) - 1 = 3,37%   ← BLS ile aynı
           İndeks sayarak geriye gitmek, seride TEK BİR boşluk olsa bile hesabı
           SESSİZCE kaydırır. Artık tarih hesaplanıp o tarihli gözlem ARANIYOR;
           bulunamazsa hesap YAPILMAZ (yanlış ay yerine değer yok).
           §252z'nin aynı ailesi: iki ucun hangi zamana ait olduğunu ne
           garanti ediyor? */
        const _ayGeri = (tarih, n) => {
          const [y,m] = String(tarih).split('-').map(Number);
          const t = m - n; const yy = y + Math.floor((t-1)/12); const mm = ((t-1)%12+12)%12 + 1;
          return yy + '-' + String(mm).padStart(2,'0');
        };
        const _bul = (yyyymm) => gozlemler.find(o => String(o.date).slice(0,7) === yyyymm);
        const yil = (birinci, geriAy) => {
          const a = gozlemler[birinci]; if(!a) return null;
          const b = _bul(_ayGeri(a.date, geriAy)); if(!b) return null;
          const va = parseFloat(a.value), vb = parseFloat(b.value);
          if(!isFinite(va) || !isFinite(vb) || vb === 0) return null;
          return +(((va/vb)-1)*100).toFixed(2);
        };
        const simdiki = yil(0,12), onceki = yil(1,12);
        /* §558 (15 Kas): Eki26 için 12 aylık değişim YOK — BLS, Eki25 verisini 2025 kapanmasında TOPLAMADI ve Eki26
           yayınında (10 Kas) 12 aylık değişimi resmen yayımlamadı (bls.gov/cpi/notices/2026/12m-changes-202610). Panel
           tarih-eşleme kuralı (§272) sayesinde yanlış ay yerine null döndürdü — doğru; ama kart "boş" göründü ve bekçi uyardı.
           Artık değer yoksa SEBEBİ ile birlikte döner: bir önceki ayın yıllığı (Eyl26, resmî) ve son aylık değişim (NSA a/a). */
        if(simdiki == null){
          const a = gozlemler[0], b12 = _bul(_ayGeri(a.date, 12));
          if(!b12 && gozlemler.length >= 2){
            const mm = (gozlemler[1] && isFinite(+gozlemler[1].value)) ? +(((+a.value / +gozlemler[1].value) - 1) * 100).toFixed(2) : null;
            return [id, { deger:null, tarih:a.date, tip:'yillik', fark:null,
                          yillik_yok:'12 ay önceki gözlem (' + _ayGeri(a.date, 12) + ') kaynakta yok — BLS 2025 kapanmasında Eki25 TÜFE toplamadı; 12 aylık değişim resmî olarak yayımlanmadı',
                          onceki:(onceki==null?null:{ deger:onceki, tarih:gozlemler[1].date }), aylik:mm, aylik_tarih:gozlemler[1].date }];
          }
          return [id, null]; }
        return [id, { deger:simdiki, tarih:gozlemler[0].date,
                      fark: (onceki==null ? null : +(simdiki - onceki).toFixed(2)), tip:'yillik' }];
      }
      const obs = gozlemler[0];
      const onceki = gozlemler[1];
      return [id, { deger:+obs.value, tarih:obs.date,
                    fark: onceki ? +(+obs.value - +onceki.value).toFixed(2) : null }];
    }catch(e){ return [id, null]; }
  };
  try{
    /* §616 (29 Ara, OLAY): 45 seri AYNI ANDA isteniyordu. §615'in geçmiş modu aynı dakikaya ~30 istek daha ekleyince FRED hız sınırı (120/dk)
       aşıldı, 45 serinin 41'i boş döndü ve bu BOŞ yanıt CDN'de 1 saat önbelleğe girdi (ABD sekmesi boşaldı). İki önlem:
       (1) istekler 8'erli gruplarla gider; (2) serilerin yarısından fazlası boşsa yanıt ÖNBELLEĞE ALINMAZ (aşağıda). */
    const ciftler = []; for (let i = 0; i < SERILER.length; i += 8) ciftler.push(...await Promise.all(SERILER.slice(i, i + 8).map(bir)));
    const sonuc = {};
    ciftler.forEach(([k,v])=>{ sonuc[k]=v; });
    /* §582 (4 Ara) EIA YEDEĞİ. WCESTUS1 / WPULEUS3 FRED'de seri DEĞİL — Ağustos'tan beri null dönüyordu, §572'de "veri yok" satırı yazdırdım,
       bekçi bunu 7 gündür ekran uyarısı sayıyor. EIA'nın anahtarsız geçmiş sayfası (dnav LeafHandler) ölçüldü: haftalık değerler
       <td class='B5'>AA/GG</td><td class='B3'>değer</td> çiftleri hâlinde, ay satırı <td class='B6'>YYYY-Ay</td>. Son iki gözlem alınır. */
    await Promise.all(['WCESTUS1','WPULEUS3','WGTSTUS1'].map(async id=>{ if(sonuc[id]) return; try{ const v=(await eiaApi(id).catch(()=>null)) || (await eiaLeaf(id)); if(v) sonuc[id]=v; }catch(e){} }));
    /* §272: ?hamSeri=<ID> verilirse o serinin ham gözlemleri de döner */
  const _ham = globalThis.__hamGozlem; globalThis.__hamGozlem = null;
  try{ const dolu = Object.values(sonuc).filter(Boolean).length; if (dolu < SERILER.length / 2) res.setHeader('Cache-Control', 'no-store'); }catch(e){}   /* §616: bozuk yanıt yapışmasın */
  return res.status(200).json({ ok:true, kaynak:'FRED (St. Louis Fed)', alinma:new Date().toISOString(), eia:EIA_TANI,
    hamGozlem: (_ham && req.query && req.query.hamSeri) ? _ham : undefined, seriler:sonuc });
  }catch(e){
    return res.status(200).json({ ok:false, err:'FRED: '+String((e&&e.message)||e).slice(0,100), seriler:{} });
  }
}


function eiaAyikla(html){
  const G=[]; const reSatir=/<td class='B6'>(?:&nbsp;|\s)*(\d{4})-[A-Za-z]{3}<\/td>([\s\S]*?)<\/tr>/g; let m;
  while((m=reSatir.exec(html))){ const yil=m[1]; const reCift=/<td class='B5'>\s*(\d{2})\/(\d{2})(?:&nbsp;|\s)*<\/td>\s*<td class='B3'>\s*([\d,.\-]+)(?:&nbsp;|\s)*<\/td>/g; let c;
    while((c=reCift.exec(m[2]))){ const v=parseFloat(c[3].replace(/,/g,'')); if(isFinite(v)) G.push([yil+'-'+c[1]+'-'+c[2], v]); } }
  G.sort((a,b)=>a[0]<b[0]?-1:1);
  if(G.length<2) return null;
  const son=G[G.length-1], once=G[G.length-2];
  return { deger:son[1], fark:+(son[1]-once[1]).toFixed(3), tarih:son[0], kaynak:'EIA' };
}
/* §601 (28 Ara): EIA GitHub Actions'ı engelliyor (rapor: 'API HTTP 403 — HTML yanıt', anahtar 40 karakter = geçerli uzunluk; engel IP düzeyinde).
   Son deneme Vercel üzerinden resmî API: ortam değişkeni EIA_KEY varsa api.eia.gov/v2/seriesid kullanılır. Yanıt 'kaynak' alanıyla işaretlenir. */
const EIA_TANI={};   /* §602: anahtar görünüyor mu, servis ne döndü — değer ASLA yazılmaz; fred yanıtına 'eia' alanı olarak eklenir */
async function eiaApi(id){
  const KEY=String(process.env.EIA_KEY||'').trim(); if(!KEY){ EIA_TANI.anahtar=false; return null; } EIA_TANI.anahtar=true;
  const r=await fetch('https://api.eia.gov/v2/seriesid/PET.'+encodeURIComponent(id)+'.W?api_key='+encodeURIComponent(KEY), { headers:{'Accept':'application/json'}, signal:AbortSignal.timeout(9000) });
  if(!r.ok){ let g=''; try{ const t=await r.text(); const m=t.match(/"code"\s*:\s*"([A-Z_]+)"/); g=m?m[1]:(/<html|<!doctype/i.test(t)?'HTML engel sayfası':''); }catch(e){} EIA_TANI.durum='HTTP '+r.status+(g?' '+g:''); return null; }
  EIA_TANI.durum='200';
  const j=await r.json(); const A=((j&&j.response&&j.response.data)||[]).map(x=>[String(x.period||'').slice(0,10),parseFloat(x.value)]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x[0])&&isFinite(x[1])).sort((x,y)=>x[0]<y[0]?-1:1);
  if(A.length<2) return null; const son=A[A.length-1], once=A[A.length-2];
  return { deger:son[1], fark:+(son[1]-once[1]).toFixed(3), tarih:son[0], kaynak:'EIA API v2' };
}
async function eiaLeaf(id){
  const r=await fetch('https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s='+encodeURIComponent(id)+'&f=W', { headers:{'User-Agent':'Mozilla/5.0 (KTPanel)','Accept':'text/html'}, signal:AbortSignal.timeout(9000) });
  if(!r.ok) return null;
  return eiaAyikla(await r.text());
}
// ═══ BoJ modu — Japonya makro (key GEREKMEZ, herkese açık API) ═══
// Kaynak: stat-search.boj.or.jp/api/v1. Yanıt ASC sıralı, null=tatil.
// Seriler kılavuz örneklerinden doğrulandı (26 Tem test edildi).
async function bojModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=7200, stale-while-revalidate=14400');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const simdi=new Date();
  const ay=(geriAy)=>{const d=new Date(simdi.getFullYear(),simdi.getMonth()-geriAy,1);
    return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0');};
  // Çeyreklik seriler YYYYQQ ister (QQ: 01-04) — YYYYMM GEÇERSİZ olur (TANKAN bug'ı)
  const ceyrek=(geriCeyrek)=>{const q=Math.floor(simdi.getMonth()/3)+1; let y=simdi.getFullYear(), c=q-geriCeyrek;
    while(c<1){c+=4;y--;} return y+String(c).padStart(2,'0');};
  const cek = async (db, code, startDate)=>{
    try{
      const u='https://www.stat-search.boj.or.jp/api/v1/getDataCode?format=json&lang=en&db='+db+'&code='+code+'&startDate='+startDate;
      const r=await fetch(u,{signal:AbortSignal.timeout(9000)});
      if(!r.ok) return null;
      const j=await r.json();
      if(j.STATUS!==200 || !j.RESULTSET || !j.RESULTSET[0]) return null;
      const v=j.RESULTSET[0].VALUES;
      // ASC sıralı, null'ları ayıkla → [tarih, değer] çiftleri
      const seri=[];
      for(let i=0;i<v.VALUES.length;i++)
        if(v.VALUES[i]!=null) seri.push([String(v.SURVEY_DATES[i]), +v.VALUES[i]]);
      return seri.length?seri:null;
    }catch(e){ return null; }
  };
  /* §635 (30 Ara 2026) — kullanıcı: "Japonya API'sinden bunları çıkaramaz mıyız?" (karşılaştırma tablosunda Japonya enflasyonu ve reel
     faizi boştu, 10 yıllık aylıktı). BoJ veri tabanında TÜFE ve JGB getirisi YOK (TÜFE'yi İstatistik Bürosu, getiriyi Maliye Bakanlığı
     yayımlar). İkisi de resmî ve anahtarsız:
       TÜFE  → Japonya İstatistik Panosu API (dashboard.e-stat.go.jp) · 2020 bazlı, yıllık % · ülke geneli (RegionalRank=2)
       JGB   → Maliye Bakanlığı günlük getiri dosyası (jgbcme.csv, içinde bulunulan ay) — ay başında boşsa alan gelmez, istemci aylığa düşer */
  const estat = async (kod)=>{
    try{
      const d=new Date(simdi.getFullYear(),simdi.getMonth()-27,1), tf=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+'00';
      const r=await fetch('https://dashboard.e-stat.go.jp/api/1.0/Json/getData?Lang=EN&IndicatorCode='+kod+'&Cycle=1&RegionalRank=2&TimeFrom='+tf,{signal:AbortSignal.timeout(9000)});
      if(!r.ok) return null; const j=await r.json(); const O=(((j.GET_STATS||{}).STATISTICAL_DATA||{}).DATA_INF||{}).DATA_OBJ||[];
      const G=O.map(o=>o.VALUE).filter(v=>v&&v['@regionCode']==='00000'&&/^\d{6}00$/.test(String(v['@time']))&&isFinite(parseFloat(v['$']))).map(v=>[String(v['@time']).slice(0,4)+'-'+String(v['@time']).slice(4,6), parseFloat(v['$'])]).sort((x,y)=>x[0]<y[0]?-1:1);
      return G.length>=2?G:null;
    }catch(e){ return null; }
  };
  const mofJgb = async ()=>{
    try{
      const r=await fetch('https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/jgbcme.csv',{headers:{'User-Agent':'Mozilla/5.0 (KTPanel)'},signal:AbortSignal.timeout(9000)});
      if(!r.ok) return null; const L=(await r.text()).split(/\r?\n/).map(x=>x.split(',')); const bi=L.findIndex(x=>/^Date$/i.test((x[0]||'').trim())); if(bi<0) return null;
      const i10=L[bi].findIndex(x=>/^10Y$/i.test((x||'').trim())), i2=L[bi].findIndex(x=>/^2Y$/i.test((x||'').trim())); if(i10<0) return null;
      const G=L.slice(bi+1).map(x=>{ const m=(x[0]||'').trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/); const v=parseFloat(x[i10]); return (m&&isFinite(v))?[m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0'), v, i2>=0?parseFloat(x[i2]):null]:null; }).filter(Boolean);
      return G.length?G:null;
    }catch(e){ return null; }
  };
  try{
    const [call, tankan, cgpi, cpiG, cpiC, jgb] = await Promise.all([
      cek('FM01','STRDCLUCON', ay(2)),                 // günlük call rate, son ~2 ay (YYYYMM)
      cek('CO','TK99F1000601GCQ01000', ceyrek(7)), // çeyreklik: YYYYQQ formatı (7 çeyrek geri)
      cek('PR01','PRCG20_2200000000', ay(16)),         // aylık CGPI, yıllık hesap için 14+ ay
      estat('0703010501010030000'), estat('0703010501010030010'), mofJgb()   /* §635 */
    ]);
    const seriler={};
    const cpiYaz=(ad,G,et)=>{ if(!G) return; const n=G.length; seriler[ad]={ deger:G[n-1][1], tarih:G[n-1][0], fark:+(G[n-1][1]-G[n-2][1]).toFixed(2), tip:'yillik', gecmis:G.slice(-25).map(x=>x[1]), etiket:et, kaynak:'Japonya İstatistik Bürosu (e-Stat pano API)' }; };
    cpiYaz('cpi',cpiG,'TÜFE manşet'); cpiYaz('cpiCekirdek',cpiC,'TÜFE taze gıda hariç (BoJ çekirdeği)');
    if(jgb){ const n=jgb.length, son=jgb[n-1]; seriler.jgb10={ deger:son[1], tarih:son[0], fark:n>=2?+(son[1]-jgb[n-2][1]).toFixed(3):null, kaynak:'Japonya Maliye Bakanlığı (günlük)' }; if(isFinite(son[2])) seriler.jgb2={ deger:son[2], tarih:son[0] }; }
    if(call && call.length>=2){
      const son=call[call.length-1], once=call[call.length-2];
      seriler.callRate={ deger:son[1], tarih:son[0], fark:+(son[1]-once[1]).toFixed(3) };
    }
    if(tankan && tankan.length>=2){
      const son=tankan[tankan.length-1], once=tankan[tankan.length-2];
      seriler.tankan={ deger:son[1], tarih:son[0], fark:+(son[1]-once[1]).toFixed(0) };
    }
    if(cgpi && cgpi.length>=14){
      const n=cgpi.length;
      const yillik=(i)=>+(((cgpi[i][1]/cgpi[i-12][1])-1)*100).toFixed(2);
      const simdiki=yillik(n-1), onceki=yillik(n-2);
      seriler.cgpi={ deger:simdiki, tarih:cgpi[n-1][0], fark:+(simdiki-onceki).toFixed(2), tip:'yillik' };
    }
    const ok=Object.keys(seriler).length>0;
    return res.status(200).json({ ok, kaynak:'BoJ Time-Series · e-Stat (TÜFE) · MoF (JGB)', alinma:new Date().toISOString(), seriler,
      err: ok?undefined:'BoJ serileri alınamadı' });
  }catch(e){
    return res.status(200).json({ ok:false, err:'BoJ: '+String((e&&e.message)||e).slice(0,100), seriler:{} });
  }
}


// ═══ HKMA modu — Hong Kong makro (key GEREKMEZ, açık API) ═══
// Yanıt DESC sıralı (en yeni ilk); 'YYYY-00' kayıtları YILLIK özet → atlanır.
async function hkmaModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=43200');
  res.setHeader('Access-Control-Allow-Origin', '*');
  try{
    const u='https://api.hkma.gov.hk/public/market-data-and-statistics/monthly-statistical-bulletin/financial/monetary-statistics';
    /* §509c: bekçi iki turda HKMA'dan 405 ve 502 gördü, dakikalar sonra sağlam — kaynak ARALIKLI reddediyor. Önceden yalnız
       bağlantı HATASINDA yeniden deneniyordu; artık HTTP 4xx/5xx yanıtında da üç deneme (0,8 sn · 2 sn arayla). */
    let r=null;
    for(const bekle of [0, 800, 2000]){
      if(bekle) await new Promise(x=>setTimeout(x,bekle));
      try{ r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (KTPanel)','Accept':'application/json'},signal:AbortSignal.timeout(12000)}); if(r.ok) break; }catch(e){ r=null; }
    }
    /* §516 İKİNCİ YOL: bekçi üç turdur (ABD çıkışından) HKMA 405/502 görüyor; TR'den aynı uç sağlam → HKMA, Vercel'in çıkış IP'sini
       ARALIKLI reddediyor. Bülten AYLIK — canlı çağrıya bağımlı kalmak gereksiz. Actions her akşam aynı bülteni kendi sunucusundan
       çekip hkma.json'a yazar (tazele §516); canlı yol düşerse o dosya döner ve yanıt `yedek:true` + tarih taşır. */
    const yedekDon=async(sebep)=>{
      try{ const kok='https://'+(req.headers['x-forwarded-host']||req.headers.host);
        const h=process.env.CRON_SECRET?{authorization:'Bearer '+process.env.CRON_SECRET}:{};
        const y=await fetch(kok+'/hkma.json',{headers:h,signal:AbortSignal.timeout(6000)}); const Y=y.ok?await y.json():null;
        if(Y&&Y.veri) return res.status(200).json({ok:true,kaynak:'HKMA Monthly Bulletin · Actions yedeği ('+(Y.guncelleme||'?')+')',yedek:true,canliHata:sebep,alinma:Y.alinma||null,veri:Y.veri});
      }catch(e){}
      return res.status(200).json({ok:false,err:'HKMA: '+sebep+' · yedek (hkma.json) da yok',veri:null});
    };
    if(!r) return yedekDon('bağlantı kurulamadı (3 deneme)');
    if(!r.ok) return yedekDon('HTTP '+r.status);
    const j=await r.json();
    if(!(j.header&&j.header.success&&j.result&&j.result.records)) return yedekDon('yanıt yapısı beklenmedik');
    // Aylık kayıtlar (YYYY-MM), yıllık '-00' özetleri atla
    const aylik=j.result.records.filter(x=>x.end_of_month && !/-00$/.test(x.end_of_month));
    if(aylik.length<2) return res.status(200).json({ok:false,err:'yeterli aylık kayıt yok',veri:null});
    const son=aylik[0], once=aylik[1];
    const f=(a,b)=>a!=null&&b!=null?+(a-b).toFixed(3):null;
    const veri={
      ay: son.end_of_month,
      hkdUsd:{ deger:son.exrate_hkd_usd, fark:f(son.exrate_hkd_usd,once.exrate_hkd_usd),
        bandKonum: son.exrate_hkd_usd!=null?+(((son.exrate_hkd_usd-7.75)/0.10)*100).toFixed(0):null },
      aggrBalance:{ deger:son.aggr_balance, fark:f(son.aggr_balance,once.aggr_balance) }, // mn HKD
      hiborON:{ deger:son.hibor_fixing_overnight, fark:f(son.hibor_fixing_overnight,once.hibor_fixing_overnight) },
      hibor3M:{ deger:son.hibor_fixing_3m, fark:f(son.hibor_fixing_3m,once.hibor_fixing_3m) },
      y10:{ deger:son.yield_govbond_10y, fark:f(son.yield_govbond_10y,once.yield_govbond_10y) },
      bazFaiz:{ deger:son.discount_window_base_rate }
    };
    return res.status(200).json({ok:true,kaynak:'HKMA Monthly Bulletin',alinma:new Date().toISOString(),veri});
  }catch(e){
    return res.status(200).json({ok:false,err:'HKMA: '+String((e&&e.message)||e).slice(0,100),veri:null});
  }
}


// ═══ §432 ECOS modu — Güney Kore makro (BOK, ECOS_KEY env ile) ═══
// Kullanıcı 9 Eyl'de ECOS_KEY aldı (27 Tem §53'te karta "key alırsan bağlarız"
// notu düşülmüştü). ECOS = BOK'un FRED'i (ecos.bok.or.kr, 100.000+ seri).
// URL kalıbı: /api/StatisticSearch/{KEY}/json/kr/1/{N}/{STAT}/{CYCLE}/{BAS}/{SON}/{ITEM}
// SERİLER (kod hafızadan — İLK KOŞU ÖLÇER, gelmeyeni kart söyler, uydurmaz):
//   722Y001/D/0101000  BOK politika faizi (günlük)
//   731Y001/D/0000001  USD/KRW alış-satış ortası (günlük)
//   901Y009/M/0        TÜFE endeksi (aylık) → YoY burada hesaplanır
async function ecosModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=10800, stale-while-revalidate=21600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const KEY = process.env.ECOS_KEY;
  if(!KEY) return res.status(200).json({ok:false, err:'ECOS_KEY env yok — Vercel Settings > Environment Variables', seriler:null});
  /* §432b KEŞİF KAPISI: ?mod=ecos&kesif=721Y001 -> o tablonun kalem listesi
     (StatisticItemList) anahtar SUNUCUDA kalarak döner. Yeni seri eklerken
     ITEM_CODE'lar buradan okunur; kullanıcı anahtarı hiç görmez/taşımaz. */
  /* §432f TABLO KİMLİĞİ SORGUSU: ?mod=ecos&tablolar=403 -> kodu bu önekle
     başlayan tabloların RESMİ ADLARI (StatisticTableList). Canlı ders: 403Y001
     için "ihracat değer endeksi" varsayımı bileşen tutarlılık testinden düştü
     (toplam +64 iken en büyük bileşen +4,6 olamaz) — tablo adı tahmin edilmez,
     SORULUR. */
  if(req.query.tablolar){
    const on=String(req.query.tablolar).replace(/[^0-9A-Za-z]/g,'').slice(0,8);
    try{
      const r=await fetch('https://ecos.bok.or.kr/api/StatisticTableList/'+KEY+'/json/kr/1/1000/'+(on.length>=7?on:''),
        {signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Mozilla/5.0 (KTPanel)'}});
      const j=await r.json();
      if(j.RESULT) return res.status(200).json({ok:false, err:(j.RESULT.CODE||'')+' '+(j.RESULT.MESSAGE||'')});
      let rows=(j.StatisticTableList&&j.StatisticTableList.row)||[];
      if(on.length<7) rows=rows.filter(x=>String(x.STAT_CODE||'').startsWith(on));
      return res.status(200).json({ok:true, onek:on, adet:rows.length,
        tablolar: rows.map(x=>({kod:x.STAT_CODE, ad:x.STAT_NAME, periyot:x.CYCLE, aranabilir:x.SRCH_YN}))});
    }catch(e){ return res.status(200).json({ok:false, err:String((e&&e.message)||e).slice(0,100)}); }
  }
  if(req.query.kesif){
    const tablo=String(req.query.kesif).replace(/[^0-9A-Za-z]/g,'').slice(0,10);
    try{
      const r=await fetch('https://ecos.bok.or.kr/api/StatisticItemList/'+KEY+'/json/kr/1/'+(req.query.n?Math.min(500,parseInt(req.query.n)||200):200)+'/'+tablo,
        {signal:AbortSignal.timeout(14000),headers:{'User-Agent':'Mozilla/5.0 (KTPanel)'}});
      const j=await r.json();
      if(j.RESULT) return res.status(200).json({ok:false, tablo, err:(j.RESULT.CODE||'')+' '+(j.RESULT.MESSAGE||'')});
      const rows=(j.StatisticItemList&&j.StatisticItemList.row)||[];
      return res.status(200).json({ok:true, tablo, adet:rows.length,
        kalemler: rows.map(x=>({kod:x.ITEM_CODE, ad:x.ITEM_NAME, periyot:x.CYCLE, bas:x.START_TIME, son:x.END_TIME}))});
    }catch(e){ return res.status(200).json({ok:false, tablo, err:String((e&&e.message)||e).slice(0,100)}); }
  }
  const TANI=[];
  const gun = d => d.toISOString().slice(0,10).replace(/-/g,'');
  const ay  = d => d.toISOString().slice(0,7).replace('-','');
  const simdi=new Date(), eski=new Date(Date.now()-420*86400000);
  const cek = async (stat, cyc, bas, son, item, n) => {
    const u='https://ecos.bok.or.kr/api/StatisticSearch/'+KEY+'/json/kr/1/'+n+'/'+stat+'/'+cyc+'/'+bas+'/'+son+'/'+item;
    try{
      const r=await fetch(u,{signal:AbortSignal.timeout(14000),headers:{'User-Agent':'Mozilla/5.0 (KTPanel)'}});
      if(!r.ok){ TANI.push(stat+': HTTP '+r.status); return null; }
      const j=await r.json();
      if(j.RESULT){ TANI.push(stat+': '+(j.RESULT.CODE||'')+' '+String(j.RESULT.MESSAGE||'').slice(0,60)); return null; }
      let rows=j.StatisticSearch && j.StatisticSearch.row;
      if(!Array.isArray(rows)||!rows.length){ TANI.push(stat+': satır yok'); return null; }
      /* §432d: '*AA' gibi kodları ECOS JOKER sayıp TÜM kalemleri döndürebiliyor
         (canlı: ihracat +%64 "yıllık" — farklı mal gruplarının satırları
         üst üste binmişti, büyüklük testi yakaladı). Yanıt her zaman istenen
         kalemle SÜZÜLÜR; süzgeç boş bırakırsa süzgeçsiz kullanılır (bazı
         tablolar ITEM_CODE1 alanını doldurmaz). */
      const suz=rows.filter(x=>String(x.ITEM_CODE1||'')===String(item));
      if(suz.length) rows=suz; else if(rows.some(x=>x.ITEM_CODE1)) { TANI.push(stat+'/'+item+': kalem süzgeci 0 satır ('+rows.length+' ham)'); return null; }
      /* §432e (canlı: ihracat +%64 süzgece rağmen): aynı kalem ITEM_CODE2/3 ile
         ALT-VARYANTLARA ayrılabiliyor (orijinal/arındırılmış, tutar/miktar);
         ay-bazlı tekilleştirme iki varyantı karıştırıp oranı bozuyordu.
         En çok satırı olan alt-varyant seçilir; birden fazlaysa TANI'ya yazılır. */
      const altKey=x=>String(x.ITEM_CODE2||'')+'|'+String(x.ITEM_CODE3||'');
      const gruplar={}; rows.forEach(x=>{ (gruplar[altKey(x)]=gruplar[altKey(x)]||[]).push(x); });
      const anahtarlar=Object.keys(gruplar);
      if(anahtarlar.length>1){ anahtarlar.sort((a,b)=>gruplar[b].length-gruplar[a].length); rows=gruplar[anahtarlar[0]];
        TANI.push(stat+'/'+item+': '+anahtarlar.length+' alt-varyant, baskın seçildi ('+anahtarlar[0]+', '+rows.length+' satır)'); }
      const map={}; rows.forEach(x=>{ map[x.TIME]={t:x.TIME, v:parseFloat(x.DATA_VALUE)}; });
      return Object.values(map).filter(x=>isFinite(x.v)).sort((a,b)=>String(a.t)<String(b.t)?-1:1);
    }catch(e){ TANI.push(stat+': '+String((e&&e.message)||e).slice(0,60)); return null; }
  };
  const S={};
  const faiz = await cek('722Y001','D',gun(eski),gun(simdi),'0101000',5000);
  if(faiz&&faiz.length){ const a=faiz[faiz.length-1], degisimIdx=[...faiz].reverse().findIndex(x=>x.v!==a.v);
    S.faiz={deger:a.v, tarih:a.t, oncekiSeviye: degisimIdx>0?faiz[faiz.length-1-degisimIdx].v:null,
      sonDegisimTarihi: degisimIdx>0?faiz[faiz.length-degisimIdx].t:null}; }
  const kur = await cek('731Y001','D',gun(new Date(Date.now()-40*86400000)),gun(simdi),'0000001',60);
  if(kur&&kur.length){ const a=kur[kur.length-1], b=kur.length>21?kur[kur.length-22]:kur[0];
    S.usdkrw={deger:a.v, tarih:a.t, aylikYuzde:+(100*(a.v/b.v-1)).toFixed(2)}; }
  const cpi = await cek('901Y009','M',ay(eski),ay(simdi),'0',30);
  if(cpi&&cpi.length>=13){ const a=cpi[cpi.length-1], b=cpi[cpi.length-13];
    S.tufe={yoy:+(100*(a.v/b.v-1)).toFixed(2), ay:a.t}; }
  else if(cpi) TANI.push('901Y009: '+cpi.length+' ay — YoY için 13 gerek');
  /* §432c KEŞİFLE DOĞRULANMIŞ EK SERİLER (9 Eyl — kalem kodları kullanıcının
     kesif çıktısından okundu, tahmin değil):
     721Y001/M/5050000 국고채(10년) 10Y hazine · 732Y001/M/99 합계 rezerv toplamı ·
     403Y001/M/*AA ihracat DEĞER ENDEKSİ toplamı (dolar tutarı DEĞİL — YoY'si
     büyümeyi verir, kartta öyle etiketlenir). Çip: 반도체 kalemi ilk 200'de
     yoktu; üç aday sırayla denenir, gelen etiketiyle döner. */
  const y10 = await cek('721Y001','M',ay(eski),ay(simdi),'5050000',20);
  if(y10&&y10.length>=2){ const a=y10[y10.length-1], b=y10[y10.length-2];
    S.y10={deger:a.v, ay:a.t, aylikFarkBp:+((a.v-b.v)*100).toFixed(0)}; }
  const rez = await cek('732Y001','M',ay(eski),ay(simdi),'99',20);
  if(rez&&rez.length>=2){ const n=v=> v>1e8 ? v/1e6 : v>1e5 ? v/1e3 : v;   /* bin$/mn$ -> mlr$ sezgisel ölçek */
    const a=rez[rez.length-1], b=rez[rez.length-2];
    S.rezerv={mlrUsd:+n(a.v).toFixed(1), ay:a.t, aylikFark:+(n(a.v)-n(b.v)).toFixed(1)}; }
  /* §432g İHRACAT NİHAİ KAYNAK: 901Y118 "수출입 총괄" (gümrük, dolar tutarı) —
     kalemler keşifle doğrulandı: T002 ihracat · T004 ithalat. 403Y001 macerasının
     dersi BAKIM'da: bileşen tutarlılık testi (parça +4,6 iken bütün +64 olamaz)
     tablo kimliği yanlışını yakaladı; kimlik SORULDU (tablolar=901), bulundu.
     Ölçek: bin$ -> mlr$ sezgisel (rezervdekiyle aynı). Kapı (±%40) korunur. */
  const olcek = v => v>1e8 ? v/1e6 : v>1e5 ? v/1e3 : v;
  const exp = await cek('901Y118','M',ay(eski),ay(simdi),'T002',30);
  const imp = await cek('901Y118','M',ay(eski),ay(simdi),'T004',30);
  if(exp&&exp.length>=13){ const a=exp[exp.length-1], b=exp[exp.length-13];
    const yoy=+(100*(a.v/b.v-1)).toFixed(1);
    if(Math.abs(yoy)<=40){
      S.ihracat={yoy, ay:a.t, mlrUsd:+olcek(a.v).toFixed(1)};
      if(imp&&imp.length){ const i2=imp.find(x=>x.t===a.t); if(i2) S.ihracat.dengeMlr=+(olcek(a.v)-olcek(i2.v)).toFixed(1); }
    } else TANI.push('901Y118 büyüklük testi: yoy %'+yoy+' — YAYINLANMADI · son='+a.v+' ('+a.t+') 12ay önce='+b.v);
  } else if(exp) TANI.push('901Y118: '+exp.length+' ay');
  for(const [kod,ad] of [['308111AA','yarı iletken'],['3081AA','bilgisayar-elektronik-optik'],['308AA','elektrik-elektronik']]){
    const cip = await cek('403Y001','M',ay(eski),ay(simdi),kod,30);
    if(cip&&cip.length>=13){ const a=cip[cip.length-1], b=cip[cip.length-13];
      S.cip={yoy:+(100*(a.v/b.v-1)).toFixed(1), ay:a.t, etiket:ad, kod}; break; }
  }
  if(!S.cip) TANI.push('çip kalemi: 3 aday da boş (308111AA/3081AA/308AA) — kesif&n=500 ile 반도체 aranmalı');
  const ok=Object.keys(S).length>0;
  return res.status(200).json({ok, kaynak:'BOK ECOS', alinma:new Date().toISOString(),
    seriler: ok?S:null, tani: TANI.length?TANI:undefined, err: ok?undefined:'hiçbir seri gelmedi — tani alanına bak'});
}

// ═══ ECB modu — Euro bölgesi makro (key GEREKMEZ, SDMX csvdata) ═══
// Yanıt ASC sıralı CSV; TIME_PERIOD/OBS_VALUE kolon indeksi dataflow'a göre DEĞİŞİR
// → header'dan dinamik bulunur (FM:8/9, ICP:7/8, ILM:7/8 — ölçüldü, 27 Tem test).
// HICP: Eurostat 4 Şub 2026 metodoloji değişimi → eski ICP dataset'i durdu (son 2025-12),
// yeni 'HICP' dataflow'u denenir, boşsa ICP'ye düşülür.
async function ecbModu(req, res){
  res.setHeader('Cache-Control', 's-maxage=10800, stale-while-revalidate=21600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const TANI=[];
  /* §593 (25 Ara): KESİN SÜRE SINIRI. Bekçi bu ucu 45 sn bekliyor; ECB portalı Vercel'den yavaş yanıt verdiğinde (her istek 8 sn + yedek 8 sn
     + tekrar) toplam süre 45 sn'yi aşıp 'operation aborted' uyarısı üretiyordu. Artık işlev 33 sn'de eldekiyle DÖNER: her isteğin zaman aşımı
     kalan süreye göre kısalır, süre bitince yeni istek açılmaz. Eksik yanıt zaten 120 sn önbelleğe alınıyor (§553). */
  const SON_AN=Date.now()+33000; const kalan=()=>SON_AN-Date.now(); const zs=()=>Math.max(500,Math.min(8000,kalan()));
  /* §553 (5 Kas, canlı tarama): ECB data-api tek tek serilerde rastgele düşüyor (8 sn zaman aşımı) — bilanço ve DFR bir çağrıda geldi,
     bir sonrakinde gelmedi; ok:true döndüğü için EKSİK yanıt CDN'de 3 saat kaldı → kart "Bilanço verisi alınamadı". İki önlem:
     (1) seri düşerse 600 ms sonra TEK tekrar; (2) çekirdek seriler (DFR, bilanço, manşet) eksikse önbellek 120 sn'ye iner. */
  const cekCsv = async (flow, key, n, tekrar)=>{
    const r0 = await cekCsv1(flow, key, n);
    if(r0 || tekrar || kalan()<4000) return r0;
    await new Promise(x=>setTimeout(x,600)); TANI.push({flow, key, asama:'tekrar'});
    return cekCsv1(flow, key, n);
  };
  const cekCsv1 = async (flow, key, n)=>{
    if(kalan()<1500){ TANI.push({flow, key, asama:'sure-bitti'}); return null; }
    try{
      const u='https://data-api.ecb.europa.eu/service/data/'+flow+'/'+key+'?lastNObservations='+n+'&format=csvdata';
      const bas={ 'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
                  'Accept':'text/csv,application/vnd.sdmx.data+csv,*/*' };
      const yedekU='https://sdw-wsrest.ecb.europa.eu/service/data/'+flow+'/'+key+'?lastNObservations='+n+'&format=csvdata';
      let r=null;
      try{ r=await fetch(u,{headers:bas, signal:AbortSignal.timeout(zs())}); }
      catch(e1){ TANI.push({flow, asama:'ana', hata:String(e1.name||'')+': '+String(e1.message||e1).slice(0,70)}); }
      if((!r||!r.ok) && kalan()<1500) return null;
      if(!r||!r.ok){                                // YEDEK UÇ (legacy SDW host)
        try{ r=await fetch(yedekU,{headers:bas, signal:AbortSignal.timeout(zs())}); TANI.push({flow, asama:'yedek', durum:r.status}); }
        catch(e2){ TANI.push({flow, asama:'yedek', hata:String(e2.name||'')+': '+String(e2.message||e2).slice(0,70)}); return null; }
      }
      if(!r) return null;
      if(!r.ok){ TANI.push({flow, key, durum:r.status, not:(await r.text().catch(()=>'')).slice(0,120)}); return null; }
      const metin=await r.text();
      const satirlar=metin.split(/\r?\n/).filter(x=>x.trim());
      TANI.push({flow, key, durum:r.status, satir:satirlar.length});
      if(satirlar.length<2) return null;
      const h=satirlar[0].split(',');
      const it=h.indexOf('TIME_PERIOD'), iv=h.indexOf('OBS_VALUE');
      if(it<0||iv<0) return null;
      const seri=[];
      for(let i=1;i<satirlar.length;i++){
        const p=satirlar[i].split(','); // tırnaklı virgüller iv'den SONRA → ilk kolonlar güvenli
        if(p.length>iv){ const v=parseFloat(p[iv]); if(!isNaN(v)) seri.push([p[it], v]); }
      }
      return seri.length?seri:null;
    }catch(e){ TANI.push({flow, asama:'islem', hata:String(e.name||'')+': '+String(e.message||e).slice(0,90)}); return null; }
  };
  const sonFark = (seri)=>{
    if(!seri||!seri.length) return null;
    const son=seri[seri.length-1], once=seri.length>1?seri[seri.length-2]:null;
    return { deger:son[1], tarih:son[0], fark: once?+(son[1]-once[1]).toFixed(2):null };
  };
  try{
    /* §245u YARIM KALMIŞ DÜZELTME TAMAMLANDI. Önceki hali yorumunda "yeni
       dataflow denenir" diyordu ama İKİ DAL DA aynı eski 'ICP'yi çekiyordu —
       ve ilk dal 'akis:HICP' etiketi basıyordu: YALAN ETİKET. Kod çalışıyor
       görünüyor, etiket taze akış söylüyor, veri 2025-12'de donmuş duruyordu.
       Yeni anahtar doğrulandı: dataflow 'HICP', sağlayıcı '4D0'
       (HICP.M.U2.N.000000.4D0.ANR — portalda 17 Haz 2026 canlı). */
    const hicpCek = async (item)=>{
      const yeni=await cekCsv('HICP','M.U2.N.'+item+'.4D0.ANR',3);
      if(yeni) return { ...sonFark(yeni), akis:'HICP' };
      const eski=await cekCsv('ICP','M.U2.N.'+item+'.4.ANR',3);
      return eski? { ...sonFark(eski), akis:'ICP-arşiv (2025-12 son)' } : null;
    };
    /* §246e: kırılım SUNUCUDAN. Client'ın ECB fetch'i tarayıcı ortamına
       bağımlı (CORS/engelleyici) ve sahada iki gündür doğrulanamadı; Vercel
       çıkışı bu bağımlılıkların hiçbirine takılmaz. */
    /* §591 (23 Ara): 11 İSTEK AYNI ANDA → ÜÇERLİ. Canlı tanı (debug=1): eşzamanlı 11 istekten ilk 3'ü 200 döndü, kalan 8'i 8 sn'de
       zaman aşımına düştü — ECB portalı aynı anda yaklaşık üç bağlantıya yanıt veriyor (evds2.js §275b aynı dersi Ağustos'ta almıştı).
       Sıra korunur; üçerli gruplar art arda çekilir. Toplam süre Vercel bütçesinin içinde kalır. */
    const ISLER=[
      ()=>cekCsv('FM','B.U2.EUR.4F.KR.DFR.LEV',3),
      ()=>cekCsv('ILM','W.U2.C.T000000.Z5.Z01',6),
      ()=>hicpCek('000000'), ()=>hicpCek('XEF000'), ()=>hicpCek('NRGY00'),
      ()=>hicpCek('FOOD00'), ()=>hicpCek('SERV00'), ()=>hicpCek('IGXE00'),
      ()=>cekCsv('IRS','M.DE.L.L40.CI.0000.EUR.N.Z',3),  // Almanya 10Y (Maastricht, aylık)
      ()=>cekCsv('IRS','M.IT.L.L40.CI.0000.EUR.N.Z',3),  // İtalya 10Y
      ()=>cekCsv('IRS','M.FR.L.L40.CI.0000.EUR.N.Z',3),  // Fransa 10Y
      /* §636 (30 Ara 2026) GÜNLÜK EĞRİ. Ülke 10Y'leri (yukarıdaki üçü) Maastricht yakınsama serisi — AYLIK ORTALAMA, ~1 ay gecikmeli.
         ECB'nin kendi günlük getiri eğrisi (YC akışı, Svensson, 10 yıl spot): AAA ihraççılar ve TÜM ihraççılar. Fark = çevre ülke primi. */
      ()=>cekCsv('YC','B.U2.EUR.4F.G_N_A.SV_C_YM.SR_10Y',3),
      ()=>cekCsv('YC','B.U2.EUR.4F.G_N_C.SV_C_YM.SR_10Y',3)
    ];
    const SON=new Array(ISLER.length).fill(null);
    const BAS=Date.now();   /* işlev bütçesi 45 sn: 28 sn'yi geçtiyse kalan gruplar denenmez (eksik yanıt, zaman aşımından iyidir) */
    for(let b=0;b<ISLER.length;b+=3){ if(kalan()<3000){ TANI.push({asama:'butce',atlanan:ISLER.length-b}); break; } const dilim=ISLER.slice(b,b+3); const r=await Promise.all(dilim.map(f=>f().catch(()=>null))); r.forEach((x,k)=>{ SON[b+k]=x; }); }
    let [dfr, bilanco, manset, cekirdek, enerji, gida, hizmet, sanayi, bund, btp, oat, ycAAA, ycTum] = SON;
    /* §586 (22 Ara): KARIŞIK DÖNEM YASAK. Yeni 'HICP' akışı bir kalemde zaman aşımına düşünce o kalem 'ICP' arşivine
       (son 2025-12) düşüyor, ötekiler 2026-11 geliyordu: kart "manşet çekirdeğin altında" diye BİR YIL ARAYLA iki rakamı
       kıyaslıyordu. Kural: kalemlerden biri taze akıştan geldiyse arşivden gelenler ATILIR (boş satır, yanlış kıyastan iyidir). */
    { const H=[manset,cekirdek,enerji,gida,hizmet,sanayi]; if(H.some(x=>x&&x.akis==='HICP')){
        const at=x=>(x&&x.akis!=='HICP')?null:x; manset=at(manset); cekirdek=at(cekirdek); enerji=at(enerji); gida=at(gida); hizmet=at(hizmet); sanayi=at(sanayi); } }
    if(req.query.debug) return res.status(200).json({ tani:TANI, ozet:{dfr:!!dfr, bilanco:!!bilanco, manset:!!manset, bund:!!bund, btp:!!btp, oat:!!oat} });
    if(!dfr||!bilanco||!manset) res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=120');   /* §553: eksik yanıt 3 saat saklanmasın */
    const seriler={};
    if(dfr){ const s0=sonFark(dfr); if(s0) seriler.dfr=s0; } // değişim-tarihleri serisi: son=güncel faiz, fark=son adım
    if(bilanco){
      const s0=sonFark(bilanco);
      if(s0){ s0.zirveMlr=8836; s0.mlr=+(s0.deger/1000).toFixed(0); s0.qtMlr=+(8836-s0.deger/1000).toFixed(0); seriler.bilanco=s0; }
    }
    if(manset) seriler.hicpManset=manset;
    if(cekirdek) seriler.hicpCekirdek=cekirdek;
    if(gida) seriler.hicpGida=gida;
    if(hizmet) seriler.hicpHizmet=hizmet;
    if(sanayi) seriler.hicpSanayi=sanayi;
    if(enerji) seriler.hicpEnerji=enerji;
    if(bund){ const b=sonFark(bund); if(b) seriler.bund10=b; }
    if(btp){ const b=sonFark(btp); if(b) seriler.btp10=b; }
    if(oat){ const b=sonFark(oat); if(b) seriler.oat10=b; }
    // BTP-Bund + OAT-Bund spread'leri (bp) — Euro bölgesi iç stres göstergeleri
    if(seriler.bund10&&seriler.btp10)
      seriler.btpSpread=+((seriler.btp10.deger-seriler.bund10.deger)*100).toFixed(0);
    if(seriler.bund10&&seriler.oat10)
      seriler.oatSpread=+((seriler.oat10.deger-seriler.bund10.deger)*100).toFixed(0);
    if(ycAAA){ const b=sonFark(ycAAA); if(b) seriler.aaa10=b; }
    if(ycTum){ const b=sonFark(ycTum); if(b) seriler.tum10=b; }
    if(seriler.aaa10&&seriler.tum10&&seriler.aaa10.tarih===seriler.tum10.tarih) seriler.cevreFark=+((seriler.tum10.deger-seriler.aaa10.deger)*100).toFixed(0);
    const ok=Object.keys(seriler).length>0;
    return res.status(200).json({ ok, kaynak:'ECB Data Portal (SDMX)', alinma:new Date().toISOString(), seriler,
      err: ok?undefined:'ECB serileri alınamadı' });
  }catch(e){
    return res.status(200).json({ ok:false, err:'ECB: '+String((e&&e.message)||e).slice(0,100), seriler:{} });
  }
}


// ═══ ai modu — Ajan yorum köprüsü (anahtar SUNUCUDA: ANTHROPIC_API_KEY env) ═══
// Güvenlik: giriş koruması (PANEL_USER) kurulu değilse çalışmaz — anahtar
// public uca açılmasın. Middleware zaten şifresiz istekleri 401'ler.
async function aiModu(req, res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  const KEY = process.env.ANTHROPIC_API_KEY;
  if(!KEY) return res.status(200).json({ ok:false, err:'sunucu-anahtari-yok' });
  if(!process.env.PANEL_USER) return res.status(200).json({ ok:false,
    err:'guvenlik: once giris korumasi kurulmali (PANEL_USER env)' });
  if(req.method!=='POST') return res.status(200).json({ ok:false, err:'POST gerekli' });
  try{
    let body=req.body;
    if(!body||typeof body==='string'){ try{ body=JSON.parse(body||'{}'); }catch(e){ body={}; } }
    const prompt=String(body.prompt||'').slice(0, 8000);
    if(!prompt) return res.status(200).json({ ok:false, err:'prompt bos' });
    const r=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{ 'x-api-key':KEY, 'anthropic-version':'2023-06-01', 'content-type':'application/json' },
      body:JSON.stringify({ model:'claude-haiku-4-5-20251001', max_tokens:Math.min(2500, parseInt(body.max_tokens)||500),
        messages:[{ role:'user', content:prompt }] }),
      signal:AbortSignal.timeout(25000)
    });
    const d=await r.json();
    const metin=(d&&d.content&&d.content[0]&&d.content[0].text)?d.content[0].text:null;
    if(metin) return res.status(200).json({ ok:true, metin, stop:(d.stop_reason||'') });
    return res.status(200).json({ ok:false, err:(d&&d.error&&d.error.message?String(d.error.message).slice(0,100):'yanit bos') });
  }catch(e){
    return res.status(200).json({ ok:false, err:String(e.message||e).slice(0,100) });
  }
}


/* ── §464e LME KÖPRÜSÜ (plan C) ─────────────────────────────────────────────
   GitHub runner'dan lme.com Cloudflare "Just a moment" duvarına takılıyor
   (19-20 Eki: düz fetch 403, Playwright headless JS doğrulamasını geçemedi).
   Vercel'in çıkış IP'leri farklı itibar sınıfında → tazele.mjs son çare olarak
   bu ucu çağırır. Yalnız iki sabit sayfa; serbest URL kabul edilmez (SSRF yok).
   Değer sayfada statik: <span class="hero-metal-data__number"> 393.00 </span>
   ve "Data valid for 16 Oct 2026". Cloudflare burada da duvar örerse ok:false
   + ilk 120 karakter döner — tazele raporuna düşer. */
async function lmeModu(req, res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Cache-Control','s-maxage=3600, stale-while-revalidate=7200');
  const SAYFA = { hurda:'https://www.lme.com/en/metals/ferrous/lme-steel-scrap-cfr-turkey-platts', demir:'https://www.lme.com/en/metals/ferrous/lme-steel-rebar-fob-turkey-platts' };
  const kod = String((req.query && req.query.kod) || 'hurda').toLowerCase();
  const url = SAYFA[kod]; if(!url) return res.status(200).json({ ok:false, err:'kod: hurda | demir' });
  try{
    const r = await fetch(url, { headers:{ 'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language':'en-GB,en;q=0.9', 'Upgrade-Insecure-Requests':'1' }, signal: AbortSignal.timeout(20000) });
    const html = await r.text();
    const metin = html.replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ');
    if(!r.ok || /Just a moment|Attention Required|Access Denied/i.test(html.slice(0,4000))) return res.status(200).json({ ok:false, err:'LME engeli HTTP '+r.status, ornek: metin.slice(0,120) });
    let m = html.match(/hero-metal-data__number[^>]*>\s*([\d,]+(?:\.\d{1,2})?)\s*</i) || metin.match(/([\d,]{2,6}(?:\.\d{1,2})?)\s+-?\d+(?:\.\d+)?%\s+Month\s*2\s*Closing\s*Price/i);
    if(!m) return res.status(200).json({ ok:false, err:'desen yok', ornek: metin.slice(0,120) });
    const deger = +String(m[1]).replace(/,/g,'');
    const t = metin.match(/Data valid for\s+(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2})/i);
    return res.status(200).json({ ok: isFinite(deger) && deger>0, kod, deger, etiket: t?t[1]:null, kaynak:'lme.com (Vercel köprüsü · Month-2 kapanış, gün gecikmeli)', alinma:new Date().toISOString() });
  }catch(e){ return res.status(200).json({ ok:false, err:String(e&&e.message||e).slice(0,100) }); }
}
module.exports = async (req, res) => {
  require('./_lib/onbellek.js')(res);   /* §513: hata yanıtı uzun önbelleğe girmez */
  if(req.query.mod==='ai') return aiModu(req, res);
  if(req.query.mod==='lme') return lmeModu(req, res);   /* §464e */
  if(req.query.mod==='seri') return seriModu(req, res);
  if(req.query.mod==='fiyat') return fiyatModu(req, res);
  if(req.query.mod==='asya') return asyaModu(req, res);
  if(req.query.mod==='fredGecmis') return fredGecmisModu(req, res);   /* §615 */
  if(req.query.mod==='fred') return fredModu(req, res);
  if(req.query.mod==='boj') return bojModu(req, res);
  if(req.query.mod==='hkma') return hkmaModu(req, res);
  if(req.query.mod==='ecos') return ecosModu(req, res);   /* §432 Kore */
  if(req.query.mod==='ecb') return ecbModu(req, res);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  const syms = {
    sp500: '^GSPC', nasdaq: '^IXIC', dow: '^DJI', russell: '^RUT',
    dax: '^GDAXI', ftse: '^FTSE', cac: '^FCHI', eustoxx: '^STOXX50E',
    ibex: '^IBEX', ftsemib: 'FTSEMIB.MI',
    nikkei: '^N225', kospi: '^KS11', hangseng: '^HSI', shanghai: '000001.SS',
    asx: '^AXJO', taiwan: '^TWII', nifty: '^NSEI', kosdaq: '^KQ11',
    vix: '^VIX', dxy: 'DX-Y.NYB', brent: 'BZ=F', wti: 'CL=F',
    // ── Emtialar (Yahoo vadeli sözleşme sembolleri, =F) ──
    dogalgaz: 'NG=F', benzin: 'RB=F', isilyag: 'HO=F',           // enerji
    altin: 'GC=F', gumus: 'SI=F', platin: 'PL=F', paladyum: 'PA=F', // değerli metal
    bakir: 'HG=F',                                                // sanayi metali
    bugday: 'ZW=F', misir: 'ZC=F', soya: 'ZS=F',                  // tahıl
    pamuk: 'CT=F', seker: 'SB=F', kahve: 'KC=F', kakao: 'CC=F',   // yumuşak emtia
    /* §191: XKTUM.IS Yahoo'da YOK — GitHub Actions koşusunda kanıtlandı
       (XKTUM.IS boş · ^XKTUM boş · XU100.IS 250 gün). Bu, sicil
       karşılaştırmasının canlı tarafta SESSİZCE çalışmadığı anlamına
       geliyordu: m.xktum.p null oluyor, trackRender koruma koşuluna takılıp
       hiç güncellenmiyordu. Hata değil, sessiz atlama — en tehlikelisi.
       XKTUM alanı XU100'e yönlendirildi; ayrı `xktumGercek` bayrağı ile
       panelin bunu SÖYLEMESİ sağlanır. */
    xu100: 'XU100.IS', xktum: 'XU100.IS'
  };
  const SEC = ['XKMYA','XGIDA','XMANA','XUSIN','XHOLD','XELKT','XUHIZ','XILTM','XINSA','XUTEK','XSGRT','XTRZM','XGMYO','XUMAL','XBANK'];
  /* §282 AVRUPA MEGA-CAP — Yahoo sembolleri. Kart 27 Tem'den beri elle.
     ASML.AS Amsterdam · MC.PA Paris · SAP.DE Xetra · NOVO-B.CO Kopenhag.
     Hepsi kendi borsasında ve kendi para biriminde; ADR yerine YEREL kotasyon
     seçildi ki araştırma notlarındaki €/DKK rakamlarıyla aynı zeminde olsun. */
  const AVMEGA = ['ASML.AS','MC.PA','SAP.DE','NOVO-B.CO'];
  const END = ['XU100','XU030','XU050','XUTUM','XTUMY','XUMAL','XUSIN','XUSRD','XKURY','XTMTU','XK100','XKTUM','XKTMT','XHARZ','XUGRA'];
  const HIS = ['MAVI','ORGE','ARASE','LMKDC','TUPRS','NTGAZ','KTLEV','KRONT','GRSEL','ELITE','PLTUR','MPARK','GUBRF','GOKNR','KOTON','BIMAS','BAHKM','SEKUR','RGYAS','FONET','EUPWR','DAPGM','EGGUB','BASGZ','SAFKR','ARDYZ','EBEBK','GOLTS','ISDMR','CIMSA','ENJSA','YUNSA','KRDMD','GRTHO','AVPGY','KONYA','CEMTS','ASELS','KARSN','SUNTK'];

  const one = async (s) => {
    try {
      const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' +
        encodeURIComponent(s) + '?interval=1d&range=3mo';
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (KtPanel/1.0)' } });
      if (!r.ok) return null;
      const j = await r.json();
      const res0 = j && j.chart && j.chart.result && j.chart.result[0];
      if (!res0) return null;
      const m = res0.meta || {};
      const rawC = (((res0.indicators || {}).quote || [])[0] || {}).close || [];
      const rawT = res0.timestamp || [];
      const rawV = (((res0.indicators || {}).quote || [])[0] || {}).volume || [];
      // Zaman damgası ile kapanışı BİRLİKTE süz — ayrı süzmek hizalamayı bozar
      const bar = [];
      for (let i = 0; i < rawC.length; i++) {
        if (typeof rawC[i] === 'number' && isFinite(rawC[i])) bar.push({ t: rawT[i] || null, c: rawC[i], v: rawV[i] });
      }
      /* §540 (25 Eki veri denetimi): ASX 200 23 Eki barı 22 Eki'nin AYNI kopyası, hacim 0 — Yahoo besleme boşluğu. Panel "−0,00%"
         yazıyordu (gerçek değişim değil, eksik veri). Hacmi 0 ve kapanışı bir öncekiyle aynı olan son bar BAYAT sayılır. */
      let bayatBar = false;
      if (bar.length > 1) { const s1 = bar[bar.length - 1], s0 = bar[bar.length - 2]; if (s1.v === 0 && Math.abs(s1.c - s0.c) < 1e-9) bayatBar = true; }
      const L = bar.length;
      if (!L) return null;
      const p = (typeof m.regularMarketPrice === 'number') ? m.regularMarketPrice : bar[L - 1].c;
      if (typeof p !== 'number') return null;

      // p hangi seansa ait? ÖNCE zaman damgasına sorulur, tahmin edilmez.
      // Eski sürüm |p - son kapanış| < 1e-9 karşılaştırması yapıyordu; Yahoo
      // regularMarketPrice'ı YUVARLANMIŞ (7408.3), grafik kapanışını TAM ondalıklı
      // (7408.29998) döndürdüğü için bu test piyasa kapalıyken hep false dönüyor,
      // aynı seans yeni seans sanılıyor ve 1G değişimi kendi kendine bölünüp %0,00
      // çıkıyordu. (IBEX gibi tam sayı değerli endeksler tesadüfen doğru çalışıyordu.)
      /* §540: seans günü BORSANIN saat diliminde. İstanbul saatiyle hesaplanınca Nasdaq'ın son kotasyonu (17:15 ET = 00:15 TSİ) ertesi
         güne düşüyor, "yeni seans" sanılıyor ve günlük değişim kendine bölünüp +0,00% çıkıyordu (24 Eki ölçümü: ^IXIC gun 10-24, bar 10-23). */
      const TZ = (typeof m.exchangeTimezoneName === 'string' && m.exchangeTimezoneName) ? m.exchangeTimezoneName : 'Europe/Istanbul';
      const gunIst = (ts) => { if (!ts) return null; try { return new Date(ts * 1000).toLocaleDateString('en-CA', { timeZone: TZ }); } catch (e) { return new Date(ts * 1000).toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }); } };
      const sonBarGun = gunIst(bar[L - 1].t);
      const pGun = (typeof m.regularMarketTime === 'number') ? gunIst(m.regularMarketTime) : null;
      let yeniSeans;
      if (pGun && sonBarGun) {
        yeniSeans = pGun > sonBarGun;            // 'YYYY-MM-DD' sözlük sırası = tarih sırası
      } else {
        // Yedek: zaman damgası yoksa GÖRELİ tolerans (mutlak 1e-9 değil)
        yeniSeans = Math.abs(p - bar[L - 1].c) > Math.abs(bar[L - 1].c) * 1e-6;
      }
      const pIdx = yeniSeans ? L : (L - 1);   // p'nin sanal seans indeksi
      const ref = (n) => (pIdx - n >= 0 && pIdx - n < L ? bar[pIdx - n].c : null);
      const pct = (base) => (base ? ((p / base - 1) * 100) : null);

      // 1G referansı seriden gelir. SIRA ÖNEMLİ:
      //   previousClose      = bir önceki SEANS kapanışı → günlük değişim için DOĞRU referans
      //   chartPreviousClose = grafik aralığından ÖNCEKİ kapanış → 3 aylık aralıkta 3 ay öncesi
      // Eski kod chartPreviousClose'u önceliyordu; günlük karşılaştırma için yanlış referans.
      const gunPrev = (typeof m.previousClose === 'number') ? m.previousClose
                    : ((typeof m.chartPreviousClose === 'number') ? m.chartPreviousClose : null);
      let chg = pct(ref(1));
      let kaynak = (chg != null) ? 'seri' : null;
      // Yahoo bazı BIST sektör endekslerinde (XKMYA, XGIDA, XMANA, XHOLD…) 3 aylık aralıkta
      // TEK bar döndürüyor → seri referansı oluşmuyor, chg null kalıyor ve ısı haritası
      // 15 sektörün 13'ünde damgalı yedekte takılıp kalıyordu. Meta'daki önceki seans
      // kapanışı varsa ona düş; en azından günlük değişim canlı olsun.
      if (chg == null && gunPrev) { chg = (p / gunPrev - 1) * 100; kaynak = 'meta'; }
      /* §646: tek barlı seride previousClose yoksa chartPreviousClose fiyatın KENDİSİDİR → değişim sahte 0 çıkar. Bilinmiyor de (null). */
      if (kaynak === 'meta' && L === 1 && typeof m.previousClose !== 'number' && Math.abs(p - gunPrev) <= Math.abs(p) * 1e-9) { chg = null; kaynak = 'tekbar'; }
      let supheli = null;
      if (bayatBar && !yeniSeans) { chg = null; kaynak = 'bayat'; supheli = 'son bar hacimsiz kopya (besleme boşluğu)'; }
      if (chg != null && Math.abs(chg) > 12) {
        const alt = gunPrev ? ((p / gunPrev - 1) * 100) : null;
        if (alt != null && Math.abs(alt) < Math.abs(chg)) { supheli = 'seri-meta farki'; chg = alt; kaynak = 'meta'; }
        else supheli = 'olagandisi hareket';
      }
      return {
        p: p,
        chg: chg,                       // 1G
        h1: pct(ref(5)),                // 1H (5 seans)
        a1: pct(ref(21)),               // 1A (21 seans)
        q3: (L > 10 ? ((p / bar[0].c - 1) * 100) : null), // ~3A
        gun: pGun || sonBarGun,          // fiyatın ait olduğu seans (bar değil)
        barGun: sonBarGun,              // serideki son bar (teşhis için)
        n: L,                           // geçerli bar sayısı — 1 ise seri referansı kurulamaz
        kaynak: kaynak || undefined,    // 1G nereden geldi: 'seri' | 'meta'
        supheli: supheli || undefined
      };
    } catch (e) { return null; }
  };

  // 8'li eşzamanlılık havuzu (Yahoo'ya nazik, Vercel süresine sığar)
  const havuz = async (items, fn, n) => {
    const out = new Array(items.length); let i = 0;
    const isci = async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } };
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, isci));
    return out;
  };

  try {
    const keys = Object.keys(syms);
    /* §155 DİNAMİK HİSSE LİSTESİ. HIS sabit 40 koddu; kullanıcının portföyü ve
       XK100 üyeleri buna dahil değildi. Sonuç: endeksten ayrışma kapsamı %58'de
       kaldı ve kullanıcının KENDİ hisselerinin (ALCTL/EKGYO/LOGO/MERCN/ALTNY)
       getirisi bile gelmiyordu. Artık ?his=KOD1,KOD2 ile genişletilebiliyor.
       SINIR 160: havuz(...,8) sekizli paralel çekiyor; 160 sembol ~20 tur eder,
       Yahoo'yu zorlamadan biter. Fazlası kırpılır ve kırpıldığı RAPORLANIR. */
    const ekHam = String((req.query && req.query.his) || '').toUpperCase()
      .split(',').map(s=>s.replace(/[^A-Z0-9]/g,'')).filter(Boolean);
    const HIS_TUM = Array.from(new Set(HIS.concat(ekHam)));
    /* §159: XKTUM 242 uyeli, ilk 150'si endeksin %96,5'i. XK100 + XKTUM + portfoy
       birlesik evreni ~180 sembol. Sinir 220'ye cikarildi ve eszamanlilik 8->12.
       OLCUM: 180 sembol / 12 es zamanli = 15 tur; Yahoo cagrisi ~150-300ms
       oldugundan 2-5 saniye eder, Vercel'in 10sn butcesine sigar. 8'li kalsaydi
       23 tur = 3,5-7 sn, sinira fazla yakin. */
    const SINIR = 220;
    const kirpildi = Math.max(0, HIS_TUM.length - SINIR);
    const HIS2 = HIS_TUM.slice(0, SINIR);
    const tum = keys.map((k) => syms[k]).concat(SEC.map((k) => k + '.IS'), END.map((k) => k + '.IS'), HIS2.map((k) => k + '.IS'), AVMEGA);
    const vals = await havuz(tum, one, 12);
    const data = {};
    keys.forEach((k, i) => { data[k] = vals[i]; });
    const sec = {}; SEC.forEach((k, i) => { sec[k] = vals[keys.length + i]; });
    const end = {}; END.forEach((k, i) => { end[k] = vals[keys.length + SEC.length + i]; });
    const his = {}; HIS2.forEach((k, i) => { his[k] = vals[keys.length + SEC.length + END.length + i]; });
    /* §282b AVMEGA SONUÇLARI DA DAĞITILIR. İlk yazımda sembolleri `tum`
       listesine EKLEDİM ama `data`ya hiç YAZMADIM — her grup tek tek
       dağıtılıyor (keys/SEC/END/HIS2) ve AVMEGA için o satır yoktu.
       Çekiliyordu, sonuç ATILIYORDU: panel `ASML.AS: YOK` gösterdi.
       "Kod var, teslim yok" — bu oturumda yedinci vaka. */
    AVMEGA.forEach((k, i) => { data[k] = vals[keys.length + SEC.length + END.length + HIS2.length + i]; });
    /* §610 EKSİK ÖNCEKİ BAR: Yahoo bazı endekslerde bir önceki seansın barını vermiyor (28 Ara: XU030 ve XUSIN'de 25 Ara barı yok).
       1G değişim o zaman İKİ seans önceki kapanışa göre hesaplanıp yanlış çıkıyordu (XU030 −0,62 gösterildi, doğrusu −0,27; XUSIN −0,29 / +0,25).
       Aynı gruptaki endeksler aynı takvimde işlem görür: grubun en yeni 'son bar' günü, bu endeksinkinden yeniyse bar eksiktir →
       yanlış rakam yerine BOŞ (chg null, supheli yazılır). Haftalık/aylık getiriler bir bar kaymasından az etkilenir, dokunulmadı. */
    for (const grup of [sec, end]) { const L = Object.values(grup).filter(v => v && v.kaynak === 'seri' && v.barGun && v.gun);
      const enYeni = L.reduce((a, v) => (v.barGun < v.gun && v.barGun > a ? v.barGun : a), '');
      L.forEach(v => { if (enYeni && v.barGun < enYeni && v.gun > enYeni) { v.chgHam = v.chg; v.chg = null; v.kaynak = 'eksik'; v.supheli = 'önceki seans barı eksik (' + v.barGun + ')'; } }); }
    data.sec = sec; data.end = end; data.his = his;
    res.status(200).json({ t: Date.now(), tarih: new Date().toISOString().slice(0, 10),
      hisAdet: HIS2.length, hisKirpildi: kirpildi || undefined, data });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};

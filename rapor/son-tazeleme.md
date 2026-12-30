# Tazeleme — 2026-12-30

Katman: `endeks,fiyat,fon` · Veri dizini: `ktpanel`


### XK100 ağırlıkları — ✓ GEÇTİ
- ✓ **kapsam**: 100/100 (%100)
- ✓ **tarih birliği**: tek tarih: 2026-12-29
- ✓ **fiyat yasi (XK100 ağırlıkları)**: 2026-12-29 (1 is gunu — guncel)
- ✓ **toplam**: 100.00 (hedef 100 ±3)

### XK100 ağırlıkları — ⏭ ATLANDI (§300 geri gitme korumasi)
- kaynak 2026-12-29 dondurdu, dosyada 2026-12-30 var — 1 gun ESKI
- dosya KORUNDU: taze fiyatlar eski fiyatla ezilmedi. Kaynak toparlayinca yazim kendiliginden surer.

### XKTUM ağırlıkları — ✓ GEÇTİ
- ✓ **kapsam**: 236/236 (%100)
- ✓ **tarih birliği**: tek tarih: 2026-12-29
- ✓ **fiyat yasi (XKTUM ağırlıkları)**: 2026-12-29 (1 is gunu — guncel)
- ✓ **toplam**: 100.00 (hedef 100 ±3)

### XKTUM ağırlıkları — ⏭ ATLANDI (§300 geri gitme korumasi)
- kaynak 2026-12-29 dondurdu, dosyada 2026-12-30 var — 1 gun ESKI
- dosya KORUNDU: taze fiyatlar eski fiyatla ezilmedi. Kaynak toparlayinca yazim kendiliginden surer.

### XKTMT ağırlıkları — ✓ GEÇTİ
- ✓ **kapsam**: 43/43 (%100)
- ✓ **tarih birliği**: tek tarih: 2026-12-29
- ✓ **fiyat yasi (XKTMT ağırlıkları)**: 2026-12-29 (1 is gunu — guncel)
- ✓ **toplam**: 100.00 (hedef 100 ±3)

### XKTMT ağırlıkları — ⏭ ATLANDI (§300 geri gitme korumasi)
- kaynak 2026-12-29 dondurdu, dosyada 2026-12-30 var — 1 gun ESKI
- dosya KORUNDU: taze fiyatlar eski fiyatla ezilmedi. Kaynak toparlayinca yazim kendiliginden surer.

### Multiple fiyatları — ✓ GEÇTİ
- ✓ **kapsam**: 141/141 (%100)
- ✓ **tarih birliği**: tek tarih: 2026-12-29
- ✓ **fiyat yasi (Multiple fiyatları)**: 2026-12-29 (1 is gunu — guncel)
- ✓ **aykırı değer**: temiz (sınır ±%25)

### Multiple fiyatları — ⏭ ATLANDI (§300 geri gitme korumasi)
- kaynak 2026-12-29 dondurdu, dosyada 2026-12-30 var — 1 gun ESKI
- dosya KORUNDU: taze fiyatlar eski fiyatla ezilmedi. Kaynak toparlayinca yazim kendiliginden surer.

### Model sicili — ✓ GEÇTİ
- ✓ **kapsam**: 40/40 (%100)
- ✓ **tarih birliği**: tek tarih: 2026-12-29
- ✓ **fiyat yasi (Model sicili)**: 2026-12-29 (1 is gunu — guncel)
- ✓ **aykırı değer**: temiz (sınır ±%25)

### Model sicili — ⏭ ATLANDI (§300 geri gitme korumasi)
- kaynak 2026-12-29 dondurdu, dosyada 2026-12-30 var — 1 gun ESKI
- dosya KORUNDU: taze fiyatlar eski fiyatla ezilmedi. Kaynak toparlayinca yazim kendiliginden surer.

### TR 5Y CDS — ✓ 277.9 bp · 2026-12-30 · -0.67
- ✓ 3403 günlük seri · kaynak etiketi 2026-12-30 (hafta sonu doldurmalı)

### Ülke kredi notu (§515) — ✓ Fitch BB-/Durağan · Moody's Ba3/Durağan · S&P BB-/Durağan · HMB tablo düzenleme 2026-04-14 · bekleyen takvim: Fitch 2027-01-15, Moody's 2027-01-15, S&P 2027-04-16, Fitch 2027-07-09, Moody's 2027-07-16, S&P 2027-10-15, Fitch 2027-12-17

### HKMA yedeği (§516) — ✓ 2026-11 · USD/HKD 7.831 · HIBOR 3A 3.5

### TEFAS genel bilgi (§253i) — ⏭ boş döndü · fetch failed
- Playwright yedeği devrede.

- §408b TANI: HTTP 200 · boy 7312 · Rejected:hayır · chunk:0 · inlineJeton:yok · baş120: <!DOCTYPE html> <html><head> <meta http-equiv="Pragma" content="no-cache"/> <meta http-equiv="Expires" content="-1"/>

- §408 TEFAS: sayfada chunk yok (0) ve inline jeton yok — runner farklı HTML görüyor (TANI satırına bak)

- §412 API DOĞRUDAN TEST: HTTP 200 · boy 11352 · ilk80: {"errorCode":null,"errorMessage":null,"resultList":[{"fonKodu":"AAL","fonUnvan":

- §412 ✓ API ÇEREZSİZ ÇALIŞIYOR — 50/2001 fon geldi. TEFAS bulut Actions'ta TAM OTOMATİĞE dönebilir!

- §408 TEFAS getiri: yeni uç + canlı jetonla DOĞRUDAN çekim başarılı (1078 fon)

### TEFAS köprü (bilgi)
- getiri: 1078 fon ✓ · liste: {"error":"HTTP_500"}

### TEFAS çekim tanısı (bilgi)
- yol: yok
- yakalanan JSON: 0 / toplam yanıt: 1 · sayfa: "Request Rejected" · gövde: `The requested URL was rejected. Please consult with your administrator. Your support ID is: <13545013571604703997> [Go Back]`

- §410 konsol dosyası YOK: arac/gelen/tefas-tam-*.json okunamadı (ENOENT) — üretmek için: ktpanel/arac/tefas-konsol.js

### Katılım fonları — ✓ GETİRİ-MODU: 36/46 fonun 5 dönem getirisi + fiyat/1G yazıldı (AUM/akış önceki turdan)

### Depo hijyeni + kalem tazeligi (§297) — ✓ GEÇTİ
- ✓ **ikiz dosya**: temiz
- ✓ **seri guncelligi (track.series)**: 2026-12-29 (referans 2026-12-30, fark 1g)
- ✓ **seri guncelligi (fon-akis)**: 2026-12-30 (referans 2026-12-30, fark 0g)

### BIST bilanço takvimi (§459) — ✓ 3Ç26 · beklenen 4 · gerçekleşen 233 · bugün yeni açıklama yok

### Bilanço borç defteri — ✓ GEÇTİ
- ⚠ **borc defteri (§299)**: 206 kart bekliyor · en eski AKHAN (134g)
  - defter 206 koda cikti (esik 200) — dusum mekanizmasi calismiyor olabilir: inceleme-ai.json okunabiliyor mu?

### Bilanço tetiği (§299 kümülatif) — ✓ 206 şirket kart bekliyor (katılım evreni · evren dışı 399 saklı, §428)
- pencere: 3 FR · yeni deftere giren: 0
- kart yazılıp düşen: 0
- en eski borç: AKHAN · 134 gündür bekliyor ⚠
- ACSEL, AHGAZ, AKCNS, AKFIS, AKFYE, AKHAN, AKYHO, ALBTN, ALKA, ALKIM, ALTNY, ANGEN, ARASE, ARDYZ, ATAKP, ATATP, AVPGY, AYDEM, BAHKM, BAKAB …

### Endeks üyelikleri — ✓ XK030EA:30 · XKTUM:236 · XK100:100 · XK050:50 · XK030:30 · XSRDK:27 · XKTMT:43
- ✓ üyelik uyumu XKTUM: 236/236 (tasarım gereği ilk 236)
- ✓ üyelik uyumu XK100: 100/100 (tam kapsam)
- ✓ üyelik uyumu XKTMT: 43/43 (tam kapsam)

### Endeks kapanışları — ✓ 87 endeks · veri günü 2026-12-30
- XKTUM 15304.58 · XKTMT 13716.23 · XK100 12992.17 · XU100 11516.85 · BISTTLREFK 4638.10405
- arşiv: 707 gün · dosyalar: bisttlrefkendeksi.csv(1), zip:[FiyatEndeksleri_PriceIndices.csv, GetiriEndeksleri_ReturnIndices.csv], FiyatEndeksleri_PriceIndices.csv(84), GetiriEndeksleri_ReturnIndices.csv(2)
- ℹ beklenen 404 (§250b: bu dosyalar zip içinde, tekil URL yok): FiyatEndeksleri_PriceIndices.csv:HTTP404 · GetiriEndeksleri_ReturnIndices.csv:HTTP404

### Model sicili serisi (§291) — ✓ 2026-12-30 · model %-28.545 / endeks %-16.197

### Sektör ısı + rotasyon (§333) — ✓ 2026-12-30 · 15/15 sektör
- çapalar: 1G 2026-12-29 · 1H 2026-12-23 · 1A 2026-11-30 · 3A 2026-10-01
- XU100 (1G/1H/1A/3A): 0.36 · 5.18 · 5.23 · -5.98
- 3A lideri: XUTEK %0.98

### Hazine ihale sonuçları (§314) — ✓ defter 23 duyuru · yeni 0
- yeni duyuru yok

### Hazine ihraç takvimi (§334) — ⏭ yeni strateji yok (mevcut: 2026-11-30 · Şubat–Aralık 2026)

### Küresel makro takvim (§319) — ✓ 2 olay (1 yüksek etki)
- 2026-12-30 19:00Z · USD · FOMC Meeting Minutes

### Sektör sürücüleri (§462) — ✓ 2026-12-30 · dizel 39.412 · benzin 8.394 · Brent 90.134 $/v
- 469 satır · 21 çeyrek · USDTRY Yahoo günlük

### Sürücü serileri (§464) — ✓ 16 seri
- altin 3532.3999 (2026-12-30, 553 gün)
- gumus 40.57 (2026-12-30, 553 gün)
- bakir 5.482 (2026-12-30, 553 gün)
- aluminyum 2573 (2026-12-30, 552 gün)
- hrc_abd 1488 (2026-12-30, 552 gün)
- ttf 63.705 (2026-12-30, 553 gün)
- henryhub 2.762 (2026-12-30, 553 gün)
- bugday 552.25 (2026-12-30, 551 gün)
- pamuk 83.03 (2026-12-29, 551 gün)
- brent_yh 85.1 (2026-12-30, 553 gün)
- eurusd 1.06 (2026-12-30, 570 gün)
- usdtry 51.6982 (2026-12-30, 573 gün)
- hurda_lme 382 $/t (29 Dec 2026, 56 nokta, playwright)
- demir_lme 594.5 $/t (29 Dec 2026, 56 nokta, playwright)
- metal_marji_tr 212.5 $/t
- wb 15 seri · 2026M11 · "Updated on December 02, 2026" (aynı sayı)

### EVDS serileri (§466) — ✓ 21 seri (20 EVDS + türetilmiş)
- tufe 142.33 (2026-11, 143 ay, aylık 1.11%, yıllık 30.1%, zincirli)
- tufe_gida 141.84 (2026-11, 143 ay, aylık 2.24%, yıllık 31.5%, zincirli)
- tufe_giyim 127.21 (2026-11, 143 ay, aylık 0.83%, yıllık 13.6%, zincirli)
- yiufe 6076.82 (2026-11, 143 ay, aylık 1.31%, yıllık 28.0%)
- cimento_ufe 6717.34 (2026-11, 143 ay, aylık 0.87%, yıllık 30.3%)
- celik_ufe 7270.16 (2026-11, 143 ay, aylık 2.85%, yıllık 28.5%)
- elektrik_ufe 3280.07 (2026-11, 143 ay, aylık 7.55%, yıllık 6.4%)
- gubre_ufe 10575.18 (2026-11, 143 ay, aylık 3.31%, yıllık 45.8%)
- plastik_uretim 99.8131 (2026-10, 142 ay, aylık -2.22%, yıllık 2.3%)
- konut_ilk_el 48716 (2026-11, 143 ay, aylık -2.77%, yıllık -0.9%)
- konut_toplam 130167 (2026-11, 143 ay, aylık -0.69%, yıllık -11.4%)
- konut_ipotekli 23454 (2026-11, 143 ay, aylık 0.72%, yıllık 4.1%)
- kfe 243.92 (2026-11, 117 ay, aylık 1.34%, yıllık 19.5%)
- tuketici_guveni 85.5791 (2026-12, 144 ay, aylık -1.42%, yıllık 2.5%)
- reel_kesim_guveni 94.5 (2026-12, 144 ay, aylık -4.74%, yıllık -6.3%)
- aofm %39 (2026-12-30, 1013 gün)
- tlref %38.9909 (2026-12-29, 994 gün)
- ticari_kredi_faiz %47.18 (2026-12-18, 312 gün)
- mevduat_3ay %44.97 (2026-12-18, 312 gün)
- katilim_kar_payi %43.28 (2026-12-18, 312 gün)
- epdk_tarife 749.07 (2027-01, TÜFE z−2 türevi, 121 ay)

### EPİAŞ PTF (§466) — ✓ 2844.58 TL/MWh · 55.15 $/MWh (2026-12-31)
- 1461 gün (2023-01-01→) · bu koşuda 12 gün/288 saat · 1 parça
- son 30 gün ort. 2964 TL/MWh · yıllık -0.2% · kimlik: EPIAS_ID+EPIAS_KEY

### EPİAŞ üretim (§546) — ✓ hidro 381.8 GWh · rüzgâr 66 GWh · yenilenebilir %52.5 (2026-12-30)
- 915 gün (2024-01-01→) · bu koşu 9 gün/215 saat · 1 parça
- son 30 gün ort.: hidro 359 GWh (y/y 179%) · rüzgâr 156 GWh (y/y 59%)

### ASELSAN sözleşme akışı (§467) — ✓ 217 sözleşme (2017-01-06→2026-12-30) · kur Yahoo 10y
- 2026Q4 (koşu): 9.29 mlr $ / 12 sözleşme · 2026Q3: 3.09 mlr $ · 2025Q4: 2.31 mlr $ · son 4 çeyrek 14.4 mlr $
- son: 2026-12-30 274.4 mn $ — ASELSAN ile Türkiye Cumhuriyeti Cumhurbaşkanlığı Savunma Sanayii Başkanlığı arasında farkl
- resmî backlog (elle): 2024Q4 14 · 2025Q4 20.4 · 2026Q2 23.2 mlr $

### KAP Yeni İş İlişkisi (§469) — ✓ 327 bildirim kayıtlı · bu koşu 2 sayfa, 2 yeni
- KATMR: 15 bildirim · 2026Q4 0.02 mlr $ (1) · 2026Q3 0.00
- ALTNY: 30 bildirim · 2026Q4 0.02 mlr $ (2) · 2026Q3 0.13
- GLRMK: 21 bildirim · 2026Q4 0.18 mlr $ (2) · 2026Q3 0.00
- ASELS: 45 bildirim · 2026Q4 9.28 mlr $ (12) · 2026Q3 3.09 · çapraz 2026Q3: KAP 3.09 / webapi 3.09 mlr $ ✓
- KARSN: 16 bildirim · 2026Q4 0.00 mlr $ (2) · 2026Q3 0.00
- KBORU: 42 bildirim · 2026Q4 0.02 mlr $ (3) · 2026Q3 0.03
- TCKRC: 38 bildirim · 2026Q4 0.08 mlr $ (6) · 2026Q3 0.01
- GESAN: 23 bildirim · 2026Q4 0.07 mlr $ (14) · 2026Q3 0.30
- EUPWR: 48 bildirim · 2026Q4 0.03 mlr $ (8) · 2026Q3 0.00
- CWENE: 46 bildirim · 2026Q4 0.12 mlr $ (6) · 2026Q3 0.06
- NETCD: 3 bildirim · 2026Q4 0.00 mlr $ (3) · 2026Q3 0.00
- §473 imzaya taşınan tutar: GLRMK 2026-11-18 → 2026-12-30 (180.5 mn $)

### EIA haftalık petrol (§594) — ✗ kaynak yanıt vermedi (WCESTUS1: API HTTP 403 (HTML yanıt — erişim engeli) [anahtar 40 karakter] → sayfa yedeği · WCESTUS1: HTTP 403 · WGTSTUS1: API HTTP 403 (HTML yanıt — erişim engeli) [anahtar 40 karakter] → sayfa yedeği · WGTSTUS1: HTTP 403 · WPULEUS3: API HTTP 403 (HTML yanıt — erişim engeli) [anahtar 40 karakter] → sayfa yedeği · WPULEUS3: HTTP 403); eia.json değişmedi

### Kardemir fiyatları (§472) — ✓ kütük 560 (2026-12-16) $/t · hurda Özel Ekstra 22120 TL/t ≈ 431.74 $/t (2026-12-16) · metal marjı 128.26 $/t
- liste 490 tarih (2014-01-07→2026-12-23) · dosyada 490 · hurda 354 tarih (2014-02-11→2026-12-16) · dosyada 354 · bu koşu 0 sayfa, 0 yeni · geriye doldurma TAMAM
- nervürlü Ø12-32 30125 TL/t ≈ 585.11 $/t (2026-12-23) · profil IPE 180-200 685 (2026-12-01) $/t · filmaşin 620 (2026-12-23) $/t
- kütük − 1,6×cevher 415.04 $/t (kok hariç) · KCAER hadde spread'i (profil − kütük) 125 $/t · kur: günlük 2606 · ay başı 264

### GES zinciri fiyatları (§483) — ✓ 2026-12-30 · modül 0.112 $/W (y/y +27.3%) · hücre 0.039 $/W (y/y -4.9%) · polisilikon 38 RMB/kg (y/y -26.9%) · montaj makası 0.073 $/W (y/y +55.3%)
- arşiv: 149 hafta (2022-07-20→2026-12-30) · Wayback 184 görüntü, bu koşu 0 · geriye doldurma TAMAM
- polisilikon_rmb 149 hafta [k1 ad değişimi, oran 1 (78 hafta), k2 ad değişimi, oran 1 (40 hafta)] · polisilikon_usd 109 hafta [k1 ad değişimi, oran 1 (78 hafta)] · wafer_rmb 149 hafta [k2 ×1.036 (16 örtüşme, 24 hafta)] · hucre_usd 148 hafta [k1 ad değişimi, oran 1 (106 hafta), k2 ×1.000 (125 örtüşme, 24 hafta)] · hucre_rmb 148 hafta [k1 ×1.067 (89 örtüşme, 10 hafta)] · modul_usd 149 hafta [k1 ×1.118 (47 örtüşme, 52 hafta)] · modul_rmb 149 hafta [k1 ×1.062 (47 örtüşme, 52 hafta)] · modul_avrupa_usd 149 hafta [k1 ad değişimi, oran 1 (76 hafta), k2 ×1.100 (47 örtüşme, 52 hafta)] · modul_abd_usd 149 hafta [k1 ad değişimi, oran 1 (76 hafta), k2 ×1.120 (47 örtüşme, 52 hafta)] · CNY kuru 2599 gün
- PVinsights (§483b): ✓ canlı 2026-12-30 · modül 0.084 $/W (y/y +9.1%) · hücre 0.034 $/W (y/y +3%) · polisilikon 4.64 $/kg (y/y -28.6%) · makas 0.05 $/W (y/y +13.6%) · arşiv 78 hafta (2022-01-12→2026-12-30) · Wayback 89 görüntü, bu koşu 0 · geriye doldurma TAMAM · polisilikon_usd 78 · wafer_usd 78 [k1 ×0.933 (43 örtüşme, 35 hafta)] · hucre_usd 78 [k1 ×1.000 (52 örtüşme, 26 hafta)] · modul_usd 78 [k1 ×1.062 (52 örtüşme, 26 hafta)]

### Elle seriler (§484 backlog · §485 asgari ücret) — ✓ tkfen_backlog 2026Q2 = 413 mn $ (4 çeyrek) · asgari_ucret 33030 TL (2026-12, son adım 2026-01-01) · reel 23207 (2026-11) · değişiklik yok

### TÜİK inşaat maliyet endeksi (§486) — ✓ ime_konut 2519.1 (2026-10, y/y 29.94%) · ime_konut_malzeme 2303.8 (2026-10, y/y 30.14%) · ime_konut_iscilik 3001.2 (2026-10, y/y 29.61%) · ime_insaat 2593.5 (2026-10, y/y 31.91%) · ekgyo_kfe_ime 149.8 (2026-10)

### TÜİK geniş tablolar (§487) — ✓ 7/7 tablo · ufe_plastik 7571.45 (2026-11, y/y 61.1%) · ufe_cimento 6774.95 (2026-11, y/y 31.1%) · ufe_makarna 5482.42 (2026-11, y/y 20.7%) · ufe_celik_2410 7270.16 (2026-11, y/y 28.5%) · ufe_kumas 3844.01 (2026-11, y/y 24.4%) · ufe_gubre_2015 10688.24 (2026-11, y/y 36.4%) · ydufe_plastik 3972.67 (2026-11, y/y 54.9%) · ydufe_cimento 3319.31 (2026-11, y/y 22.2%) · ydufe_makarna 2873.25 (2026-11, y/y 20.5%) · ydufe_celik 5786.29 (2026-11, y/y 28.1%) · bugday_tl 16.58 (2026-11, y/y 21.1%) · gubre_girdi 1447.78 (2026-10, y/y 36.9%) · perakende_gida_hacim 164.33 (2026-10, y/y 5.0%) · perakende_giyim_hacim 153.69 (2026-10, y/y 4.1%) · insaat_uretim_bina 136.73 (2026-10, y/y -12.2%) · insaat_uretim_toplam 122.57 (2026-10, y/y -9.4%) · kara_tasima_hacim 126.43 (2026-10, y/y 1.7%) · obams_makas 89.6 (2026-11) · petkm_ufe_makas 90.4 (2026-11)
- ⚠ patates_tl: kod yok: TAORBA_2008_2_678=01_13_5 · boyutlar INDICATOR[F_TARUMF=Agricultural Produ] UNIT_MEASURE[TRY_KG=Turkish Lira/Kilog] FREQ[M=Monthly] REF_AREA[TR=Türkiye] BAZ_YIL[2020=2020] TAORBA_2008_2_678[01_11_1=Wheat]

### PlasticPortal PE/PP (§488) — ⏭ bugün zaten denendi (günde 1; veri aylık) · son ay 2026-10 · yol {"tohum":4}

### DCE polimer vadelileri (§489) — ✓ LLDPE 8436 CNY/t ≈ 1262 $/t (2026-12-30, $ y/y 35.1%, 234 ay) · PP 8924 CNY/t ≈ 1335 $/t (2026-12-30, $ y/y 49.1%, 155 ay) · PVC 5130 CNY/t ≈ 768 $/t (2026-12-30, $ y/y 17.3%, 212 ay) · Asya makası 476 $/t (2026-12)

### SUT endeksi (§474) — ✓ SUT 597.14 (son artış 2026-01-01 +%25) · reel 66.53 (2020-12=100, 2026-11) · TTB 548.42 (son 2026-01-01 +%16.5) · TTB reel 136.59
- 6 SUT adımı (2021-04-28→2026-01-01, 1 otomatik) · 7 TTB adımı · son SUT artışından bu yana TÜFE +%28.9 → reel %-22.4
- SGK güncel SUT: değişiklik yok (son duyuru 2026-12-12)
- RG fihrist taraması: 29 sayfa (15 erişildi) · 0 yeni başlık · kayıtlı 2
- ⚠ Son SUT adımından (2026-01-01) sonra RG'de 1 SUT değişikliği: 2026-12-12 — çoğu kalem bazlıdır; GENEL artışsa MLP notu/basın oranıyla SUT_ADIMLAR'a eklenir

### Faktör evreni (§361) — ✓ parti 6 · kapsam 224/236 · ⚠ 20 kayıt eski yöntemle (sıraya öne alındı)
- bu turda: 2 tam · 5 eksik kalemli · 0 alınamadı
- not: §455c arşivden 7 şirket (ağ yok) · temel kapsamın XKTUM ağırlığı %94.5 · ALBRK:2 ana kalem boş · BINHO:1 ana kalem boş · KTLEV:2 ana kalem boş · SAMAT:1 ana kalem boş · SURGY:1 ana kalem boş
- ⚠ ÖLÇÜM TURU: parti 6 şirketle sınırlı; KAP hız sınırı ve şablon uyumu görülünce büyütülecek. Panel HENÜZ bağlı değil (multiple.json korunuyor).

### Multiple kendi verimizden (§496) — ✓ 114 hisse KAP · 27 eski (evren dışı)
- kurumsal işlem düzeltmesi: MERCN 2026-11-02 ×3.000 (Yahoo) | ONCSM 2026-12-10 ×13.000 (Yahoo) · 37 sn

### Fonzi gerçekleşen (§457) — ✓ 236 hisse · endeks XKTUM -17.1 · XK100 -20.5 · XK030 -20 · XU100 -14 · fon-portfoy.json/tasfiye.gerceklesen

### Faktör skorları (§455) — ✓ sıralanan 199/236 · temel veri 199 · fiyat 236 · beta çıpası XKTUM arşivi · Rel.Vol medyan 0.89 ✓
- ✓ fm.json TERFİ ETTİ (adet 199 ≥ 100 · XKTUM ağırlık kapsamı %94.5 ≥ %70) — panel kendi hesabımızla çalışıyor
- imza: VALUE 197 0.009 0.969 -3.00 1.29 0 · GROWTH 196 -0.009 0.970 -1.89 3.00 0 · QUALITY 199 -0.001 0.998 -2.90 3.00 0 · MOMENTUM 199 0.000 1.000 -2.12 2.98 0 · LOW_RISK 199 0.000 1.000 -2.40 2.14 0

### Faktör karnesi (§529) — ✓ 14 fotoğraf · 24 karne satırı · son 2026-12-29 · sicil: model -28.66% / eşit ağ. evren -41.19% / XKTUM -16.6% → ağırlık etkisi -24.59 · seçim 12.54 · kuruluş fotoğrafı kompozit IC 0.313 (n 147) · ek fiyat 39

### Fiyat arşivi (§600) — ✓ 236 hisse × 60 gün · son 2026-12-29

### Toparlanma monitörü (§530) — ✓ aşama 2 (oynaklık sakinleşiyor) · son 2026-12-29 · evren 236 · %>50g 23.7 · 6a dip 13.8% · RV20 26.1% · Zweig 0.519 · momentum riski normal · sepet 12 · ⚠ fiyat serisi resmî takvimin 1 gün gerisinde (2026-12-30)

### Dış getiri eğrileri (§536) — ✓ JP 2026-12-25 2Y 1.892 · 10Y 2.765 · 30Y 4.032 · DE 2026-12-29 2Y 3.0259734333 · 10Y 3.3380485512 · 30Y 3.7305669212

### Kamu yatırım nabzı (§533) — ⏭ bugün kontrol edildi · son dönem 2026-11 · reel y/y %-10.1

### Karar evreni XK050 (§531) — ✓ katalog 52 (XK050 50) · fiyat_son 52 · çeyrek fiyatı +0 · sermaye +0 · bilanço tarihi 0

### KAP arşivi (§381) — ✓ +0 çeyrek · 21/236 şirket tam
- BORSK:12→12 · KTLEV:13→13 · ARENA:14→14 · KRDMB:doğrudan: liste boş (4. kez) · BETAE:2→2 · NETCD:doğrudan: fetch failed (3. kez)
- öncelik: bilanço tetiği → XK030 → XK100 → kalanlar (en çok bakılan önce dolar)
- 2 düştü
- §500 yeni dönem önceliği: ARENA, BORSK, KRDMB, KTLEV
- 8 şirket 3+ kez düştü, 6 saat dinlendiriliyor (sırayı tıkamasın)
- ⓘ Ham tablolar `kap-arsiv/<KOD>.json` içinde, şirket başına en fazla 15 çeyrek. Yayımlanmış bildirim değişmediği için bir kez yazılır; panel KAP yerine buradan okuyabilir (15 istek → 1).

### PD/DD bandı (§539) — ✓ çekirdek 49/52 · toplam 156 hisse · FAVÖK y/y 120 · hacim 236 · geniş (§562): +107/150 (KAP eksik 0 · fiyat eksik 0 · kısa 43) · z≤−1: AKCNS -1.21, ALBRK -1.39, ALTNY -1.36, ARASE -2.51, ATAKP -2.18, AVPGY -1.6, AYDEM -2.41, BASGZ -1.53 · z≥+1: ASELS 1.7, ENERY 2.78, TKFEN 1.13

### Karar modeli nakit akışı + net borç (§550) — ✓ 51 model · 0 değişti
- AHGAZ 2026Q3: FCF YTD 8.5 · dönüşüm %64.1 · net borç -33.4 mlr ₺
- AKCNS 2026Q3: FCF YTD -0.5 · dönüşüm %-22.1 · net borç -0.5 mlr ₺
- AKFYE 2026Q3: FCF YTD 1.8 · dönüşüm %66.3 · net borç 10.8 mlr ₺
- ALTNY 2026Q3: FCF YTD -0.8 · dönüşüm %-94.6 · net borç 3.0 mlr ₺
- ASELS 2026Q3: FCF YTD -38.5 · dönüşüm %-94.8 · net borç 55.2 mlr ₺
- BERA 2026Q3: FCF YTD 0.9 · dönüşüm %45.3 · net borç -1.4 mlr ₺

### Ton başına FAVÖK (§499) — ✓ EREGL 2026Q3: FAVÖK/t 77.7 $ · fiyat/t 694.5 · maliyet/t 616.8 · 2144 bin t (11 çeyrek) | KRDMD 2026Q2: FAVÖK/t 78.1 $ · fiyat/t 637.2 · maliyet/t 559.1 · 699.4 bin t (10 çeyrek)

- §364b fiyat: 50/50 GYO için canlı fiyat eklendi (güncel iskonto hesaplandı)

### GYO NAV (§364) — ✓ 50 şirket · dönem 2026/06
- sektör iskontosu: %-42.5 · borçluluk %29.5
- en iskontolu: %-95.3 · medyan %-59.0 · en primli %324.3
- 4 istek düştü

- §366c tür kırılımı: 14 tür × 8 ay · 100/168 satır · 700 hücre eşlendi · ⚠ KISMİ (yanıt sayfalı; ilk blok alındı)

- en büyük türler (2026-11): SERBEST 5094 mlr · PARA PİYASASI 1458 mlr · GİRİŞİM SERMAYESİ YATIRIM FONU 499 mlr

### VAP fon akışı (§366) — ✓ 8 ay · son 2026-11
- toplam fon tutarı: 8386.4 mlr ₺
- son ay net değişimi: -248.9 mlr ₺ (dönem sonu − dönem başı, tüm türler)
- ölçüler: Dönem Başı Fon Adedi · Dönem Sonu Fon Adedi · Fon Adedi Değişim · Dönem Başı Fon Tutarı (TL) · Dönem Sonu Fon Tutarı (TL) · Dönem Başı Fon Sayısı · Dönem Sonu Fon Sayısı

### Bülten keşfi (§250k) — ✓ thb202612301.zip indi · 227KB
- içerik: thb202612301.csv
- endeks izi: `thb202612301.csv → TARIH;ISLEM  KODU;BULTEN ADI;PAZAR GRUBU;PAZAR;YAPISAL BAZDA PIYASA ALT BOLUMU;ENSTRUMAN GRUBU;ENSTRUMAN TIPI;ENSTRUMAN SINIFI;ISLEM YONTEMI;PIYASA YAPICI;BIST 100 ENDEKS;BIST 30 ENDEKS;BRUT TAKAS;OZS`

### Bülten fiyat keşfi (§305 · tek koşuluk ölçüm) — thb202612301.csv
- satır: 9680 · kolon: 57
- fiyat kolon adayları: ONCEKI KAPANIS FIYATI · ACILIS FIYATI · ACILIS SEANSI FIYATI · EN DUSUK FIYAT · EN YUKSEK FIYAT · KAPANIS FIYATI · KAPANIS SEANSI FIYATI · REFERANS FIYAT …
- THYAO varyantları (kod=kapanış): THYAO.AOF=0 · THYAO.E=343
- örnek satır: `2026-12-30;THYAO.AOF;TURK HAVA YOLLARI AOF;;Z;MSPOT;AOF;MSPOTAOF;MSPOTAOFTHYAO;SI;0;0;0;0;;0;0;0;0;0;0;0;0;0;0;0;0;;;;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0`

- Yabancı aylık (§633): değişiklik yok (son ay 2026-10)

- MB adımları (§632): değişiklik yok

- Patika verisi (§631): yazıldı — otomatik · TÜFE 2026-11 · anket 2026-12 · politika 36 · y/y 30.08 · çekirdek B 1.04 · 12a 24.11 · reel sektör 31.5

- Rezerv haftası (§630): yeni cuma yok (son veri 2026-12-29)


---
**Sonuç:** TR 5Y CDS (277.9 bp) · kredi notu (takvime 4 tarih) · katılım fonları (getiri-modu 36) · bilanço tetiği (206 bekliyor) · endeks üyelikleri · endeks arşivi · sicil serisi · sektör ısı (15 sektör) · küresel makro takvim (2 olay) · sektör sürücüleri (2026-12-30) · sürücü serileri (16) · EVDS serileri (21) · EPİAŞ PTF (1461 gün) · EPİAŞ üretim (915 gün) · ASELSAN sözleşme akışı (217) · KAP yeni iş (2 bildirim) · GES zinciri fiyatları (2 hafta) · TÜİK İME (5) · TÜİK tablolar (19) · DCE polimer (4) · faktör evreni (224/236) · multiple bilanço (114 kendi · 27 eski) · fonzi gerçekleşen · fm.json (§455 kendi hesap · ağırlık %94) · fm-oto · fm-karne · toparlanma · dış eğri (DE/JP) · KAP arşivi (+0 çeyrek) · degerleme (156) · ton başına FAVÖK (2) · GYO NAV (50 şirket) · VAP fon akışı (8 ay) · patika verisi (günlük alanlar)

### Süre bütçesi (§326)
- ⏱ KAP arşivi (§381) — 102 sn
- toplam: 308 sn
# Tazeleme — 2026-12-29

Katman: `fm` · Veri dizini: `ktpanel`


### Karar modeli nakit akışı + net borç (§550) — ✓ 51 model · 0 değişti
- AHGAZ 2026Q3: FCF YTD 8.5 · dönüşüm %64.1 · net borç -33.4 mlr ₺
- AKCNS 2026Q3: FCF YTD -0.5 · dönüşüm %-22.1 · net borç -0.5 mlr ₺
- AKFYE 2026Q3: FCF YTD 1.8 · dönüşüm %66.3 · net borç 10.8 mlr ₺
- ALTNY 2026Q3: FCF YTD -0.8 · dönüşüm %-94.6 · net borç 3.0 mlr ₺
- ASELS 2026Q3: FCF YTD -38.5 · dönüşüm %-94.8 · net borç 55.2 mlr ₺
- BERA 2026Q3: FCF YTD 0.9 · dönüşüm %45.3 · net borç -1.4 mlr ₺

### Faktör evreni (§361) — ✓ parti 6 · kapsam 222/236 · ⚠ 20 kayıt eski yöntemle (sıraya öne alındı)
- bu turda: 197 tam · 5 eksik kalemli · 0 alınamadı
- not: §455c arşivden 202 şirket (ağ yok) · temel kapsamın XKTUM ağırlığı %94.3 · ALBRK:2 ana kalem boş · BINHO:1 ana kalem boş · KTLEV:2 ana kalem boş · MERCN:2026/2 sütun ters→düzeltildi · SAMAT:1 ana kalem boş · SURGY:1 ana kalem boş
- ⚠ ÖLÇÜM TURU: parti 6 şirketle sınırlı; KAP hız sınırı ve şablon uyumu görülünce büyütülecek. Panel HENÜZ bağlı değil (multiple.json korunuyor).

### Fonzi gerçekleşen (§457) — ✓ 236 hisse · endeks XKTUM -17.1 · XK100 -20.5 · XK030 -20 · XU100 -14 · fon-portfoy.json/tasfiye.gerceklesen

### Faktör skorları (§455) — ✓ sıralanan 198/236 · temel veri 198 · fiyat 236 · beta çıpası XKTUM arşivi · Rel.Vol medyan 0.84 ✓
- ✓ fm.json TERFİ ETTİ (adet 198 ≥ 100 · XKTUM ağırlık kapsamı %94.3 ≥ %70) — panel kendi hesabımızla çalışıyor
- imza: VALUE 196 0.009 0.969 -3.00 1.28 0 · GROWTH 195 -0.009 0.970 -1.90 3.00 0 · QUALITY 198 -0.001 0.996 -2.91 3.00 0 · MOMENTUM 198 0.000 1.000 -2.07 3.00 0 · LOW_RISK 198 0.000 1.000 -2.33 2.11 0

### Faktör karnesi (§529) — ✓ 14 fotoğraf · 24 karne satırı · son 2026-12-28 · sicil: model -30.94% / eşit ağ. evren -42.65% / XKTUM -20.32% → ağırlık etkisi -22.33 · seçim 11.71 · kuruluş fotoğrafı kompozit IC 0.315 (n 147) · ek fiyat 39

### Fiyat arşivi (§600) — ✓ 236 hisse × 60 gün · son 2026-12-28

### Toparlanma monitörü (§530) — ✓ aşama 2 (oynaklık sakinleşiyor) · son 2026-12-28 · evren 236 · %>50g 20.8 · 6a dip 21.3% · RV20 24.6% · Zweig 0.437 · momentum riski normal · sepet 12

### Multiple kendi verimizden (§496) — ✓ 114 hisse KAP · 27 eski (evren dışı)
- kurumsal işlem düzeltmesi: MERCN 2026-11-02 ×3.000 (Yahoo) | ONCSM 2026-12-10 ×13.000 (Yahoo) · 34 sn


---
**Sonuç:** faktör evreni (222/236) · fonzi gerçekleşen · fm.json (§455 kendi hesap · ağırlık %94) · fm-oto · fm-karne · toparlanma · multiple bilanço (114 kendi · 27 eski)
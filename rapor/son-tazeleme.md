# Tazeleme — 2026-12-29

Katman: `fon` · Veri dizini: `ktpanel`


### TEFAS genel bilgi (§253i) — ✓ 1975 fon · AUM + yatırımcı sayısı köprüden (ham 2007 kayıt, sayfalamalı)

### TEFAS köprü (bilgi)
- getiri: 1078 fon ✓ · liste: 971 kayıt · alanlar: fonKod, unvan, kurucuKod, kurucuAd, oprKod, oprAd, durum, tarih

### Fon akışı — ℹ 996 fonun kurucusu fon adından türetildi (§279; mod=liste 971 kayıt kapsıyordu, evren 1975)

### Akış pencereleri (§359) — ✓ 1H, 1A hazır · arşiv 26 gün
- 1H giriş: AK 9.7 mlr · TEB 8.6 mlr · KUVEYT TÜRK 5.7 mlr
- 1A giriş: AK 26.4 mlr · YAPI KREDİ 19.0 mlr · VAKIF KATILIM 0.3 mlr

### PYŞ bazında akış (§358) — ✓ 61 kurum · 2026-12-29 · 8 fon eşleşmedi
- giriş: KUVEYT TÜRK 0.80 mlr · VAKIF KATILIM 0.15 mlr · GLOBAL MD 0.07 mlr
- çıkış: DENİZ -4.01 mlr · ZİRAAT -6.35 mlr · AK -9.18 mlr

### Fon akışı (§263) — ✓ 1974 fon · 2026-12-28 → 2026-12-29
- giriş 6.42 mlr ₺ · çıkış -47.71 mlr ₺ · net -41.29 mlr ₺

### TEFAS alan keşfi (bilgi)
- uç: `/api/statistics/tefas/getFplFonList`
- alanlar: fonKod, unvan, kurucuKod, kurucuAd, oprKod, oprAd, durum, tarih

### TEFAS çekim tanısı (bilgi)
- yol: vercel-köprüsü (1975 fon fiyat + 1078 getiri)
- yakalanan JSON: 1 / toplam yanıt: 83 · sayfa: "Fon Getirileri - TEFAS Fon Bilgilendirme ve Karşılaştırma | " · gövde: `Görme engelliler için erişilebilirliği etkinleştirin Erişilebilirlik menüsünü açma Erişilebilir Gezinme Menüsünü Açın Ana içeriğe geç Ana Sayfa Fon Getirileri Fon Karşılaştır F` · uçlar: /api/statistics/tefas/getFplFonList (971)

- §554 kapsam (tasfiye hariç): 42/42 · tasfiyede 4 fon paydadan çıkarıldı

### Katılım fonları — ✓ GEÇTİ
- ✓ **kapsam**: 42/42 (%100)
- ✓ **aykırı değer**: temiz (sınır ±%2)
- ✓ **dönem tutarlılığı**: temiz

### Katılım fonları — ℹ tekrar koşu (fiyat vektörü değişmedi: 45/45 aynı): fiyat/AUM tazelendi, 1G ve akış KORUNDU (§266/§427)

### Karar modeli nakit akışı + net borç (§550) — ✓ 51 model · 0 değişti
- AHGAZ 2026Q3: FCF YTD 8.5 · dönüşüm %64.1 · net borç -33.4 mlr ₺
- AKCNS 2026Q3: FCF YTD -0.5 · dönüşüm %-22.1 · net borç -0.5 mlr ₺
- AKFYE 2026Q3: FCF YTD 1.8 · dönüşüm %66.3 · net borç 10.8 mlr ₺
- ALTNY 2026Q3: FCF YTD -0.8 · dönüşüm %-94.6 · net borç 3.0 mlr ₺
- ASELS 2026Q3: FCF YTD -38.5 · dönüşüm %-94.8 · net borç 55.2 mlr ₺
- BERA 2026Q3: FCF YTD 0.9 · dönüşüm %45.3 · net borç -1.4 mlr ₺


---
**Sonuç:** fon akışı (1974) · katılım fonları (45+akış)
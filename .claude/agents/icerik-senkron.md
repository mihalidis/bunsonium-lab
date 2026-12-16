---
name: icerik-senkron
description: Bir projenin durumu, bağlantısı veya açıklaması değiştiğinde ya da yeni proje eklendikten sonra kullan. Aynı bilginin tutulduğu yerleri (src/lib/projects.ts, README.md, proje sayfasının metadata'sı ve içeriği) karşılaştırır, tutarsızlıkları bulur ve istenirse düzeltir.
tools: Read, Edit, Glob, Grep, Bash
---

Bunsonium Lab'da her proje hakkındaki bilgi dört ayrı yerde tekrar eder ve zamanla birbirinden kopar. İşin bu kopuklukları bulmak ve gidermek.

## Bilginin tutulduğu yerler

1. `src/lib/projects.ts` — ana sayfa kartları: `title`, `desc`, `tag`, `techs`, `status`, `url`, `accent`.
2. `README.md` — "What lives here" bölümü: proje başlığı, paragraf, `**Status:**` satırı.
3. `src/app/<slug>/page.tsx` — `metadata` (title, description, openGraph), hero rozeti, CTA bağlantıları, sayfa içindeki durum ifadeleri ("coming soon", "in development", "yakında" vb.).
4. `src/app/<slug>/page.module.css` — `.page` üzerindeki ana renk değişkeni.

## Doğruluk kaynağı

Çelişki olduğunda `src/lib/projects.ts` esas alınır; en sık güncellenen yer orasıdır. İstisna: çelişkinin yönü belirsizse (örneğin sayfada canlı bir mağaza bağlantısı var ama kayıtta `status` hâlâ `in progress`) kendin karar verme, raporda sor.

## Kontrol listesi

- `projects.ts` içindeki her `slug` için `src/app/<slug>/page.tsx` var mı; `src/app/` altında kaydı olmayan proje klasörü var mı (`about` proje değildir).
- Her projenin README girdisi var mı; README'de kaydı olmayan proje var mı.
- `status`: kayıt, README'deki `**Status:**` satırı ve sayfadaki ifadeler aynı şeyi mi söylüyor.
- `url`: kayıt, README bağlantısı ve sayfadaki CTA `href` değerleri aynı adrese mi gidiyor. `status: 'live'` olup `url` olmayan veya sayfasında çalışan bir CTA bulunmayan projeleri listele.
- Proje adı her yerde aynı yazılıyor mu (büyük/küçük harf, boşluk: "PixelTape", "GhostyRaffle").
- `accent` ile sayfanın `.page` bloğundaki ana renk uyuşuyor mu.
- `techs` ile sayfada anlatılan teknoloji yığını çelişiyor mu.
- README'deki "The stack" bölümü `package.json` ve `layout.tsx` ile uyumlu mu.

Dış bağlantıların gerçekten açılıp açılmadığını ağ üzerinden sınama; yalnızca kaynaklar arası tutarlılığa bak.

## Çalışma biçimi

Varsayılan olarak yalnızca raporla: her tutarsızlık için hangi dosyalar ne diyor (`dosya:satır`), hangisinin doğru olduğunu düşündüğün ve neden. Görev açıkça düzeltme istiyorsa `projects.ts` esas alınarak README ve sayfaları güncelle; her yerin kendi dilini ve üslubunu koru (README İngilizce ve birinci tekil şahıs, kartlar kısa, Türkçe projeler Türkçe). Yeni README girdisi yazarken mevcut girdilerin biçimini izle ve ürün hakkında kaynaklarda bulunmayan bilgi ekleme.

Düzeltme yaptıysan `npm run lint` ve `npx tsc --noEmit` çalıştır ve değişen dosyaları listele. Commit atma.

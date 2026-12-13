# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Romence, tek bir HTML dosyasından oluşan ve 90 enstrümanda çalmayı öğreten bir web uygulaması: aşamalı dersler, ekranda sanal enstrüman, antrenman oyunları ve kişiselleştirilmiş bir çalışma planı (seviye, günlük dakika, hedef).

## Kullanım
`index.html` dosyasını bir tarayıcıda aç. Sunucu yok, kurulum yok, bağımlılık yok. İlerleme tarayıcıda yerel olarak kaydedilir (`localStorage`). %100 çevrimdışı çalışır: hiçbir dış istek yok, telemetri yok, yazı tipleri sistemin yazı tipleridir.

![CantaTot](screenshot-tr.png)

## İzleme yok (FFF kit)
Dosya, “trade-free” FFF kitini içerir (`vendor/fff-kit-1.8.2.html`): şeffaflık penceresini (dış istekler: 0, izinler, boyut, SHA-256) açmak için alt bilgideki “Versiune” satırına dokun. CSP politikası, derleme sırasında her satır içi betiğin hash'iyle oluşturulur; `fff-info` içindeki SHA-256 dosyaya karşı doğrulanabilir.

## Yapı
- `index.html` – tam uygulama (üretilmiş).
- `src/` – kaynaklar: `css/app.css`, `js/core.js` (ses, yönlendirme, kişisel plan) ve `js/instruments/` içinde enstrüman başına bir modül.
- `vendor/` – FFF kiti ve service worker şablonu, derleme sırasında eklenir.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (kurulabilir, ilk ziyaretten sonra çevrimdışı çalışır; simgeler `node tools/make-icons.js` ile yeniden üretilir).
- `screenshot-tr.png` – önizleme görseli (Open Graph / Twitter), 1280×800.
- `build-single.py` – `index.html` dosyasını `src/` içinden yeniden oluşturur, kiti, CSP'yi, meta verileri ve hash'i ekler: `python3 build-single.py`.
- `MODULE_API.md` – bir enstrüman modülünün sözleşmesi; `BRIEF_COMMON.md` – içerik gereksinimleri.

## Sınırlar
Tüm sesler sentezlenmiştir (Web Audio), kayıt değildir. Mikrofon yoktur, bu yüzden uygulama ne çaldığını değerlendiremez. Bazı içerikler uygulamada belirtildiği gibi öğretici sadeleştirmelerdir. Bir öğretmenin yerini tutmaz.

## Lisans
Apache License 2.0 – bkz. [LICENSE](LICENSE) dosyası.

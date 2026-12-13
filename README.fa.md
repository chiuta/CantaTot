# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

برنامهٔ وب به زبان رومانیایی، در یک فایل HTML، که نواختن 90 ساز را به تو یاد می‌دهد: درس‌های پیش‌رونده، ساز مجازی روی صفحه، بازی‌های تمرینی و برنامهٔ تمرین شخصی (سطح، دقیقه در روز، هدف).

## نحوهٔ استفاده
`index.html` را در یک مرورگر باز کن. بدون سرور، بدون نصب، بدون وابستگی. پیشرفت به‌صورت محلی در مرورگر ذخیره می‌شود (`localStorage`). 100% آفلاین کار می‌کند: هیچ درخواست خارجی، بدون ردیابی، و فونت‌ها همان فونت‌های سیستم هستند.

![CantaTot](screenshot-fa.png)

## بدون ردیابی (FFF kit)
فایل شامل کیت «trade-free» FFF است (`vendor/fff-kit-1.8.2.html`): روی خط «Versiune» در پاورقی بزن تا پنجرهٔ شفافیت باز شود (درخواست‌های خارجی: 0، مجوزها، اندازه، SHA-256). سیاست CSP هنگام ساخت با هش برای هر اسکریپت درون‌خطی تولید می‌شود و SHA-256 موجود در `fff-info` را می‌توان با فایل تطبیق داد.

## ساختار
- `index.html` – برنامهٔ کامل (تولیدشده).
- `src/` – منابع: `css/app.css`، `js/core.js` (صدا، مسیریابی، برنامهٔ شخصی) و یک ماژول برای هر ساز در `js/instruments/`.
- `vendor/` – کیت FFF و الگوی service worker که هنگام ساخت اضافه می‌شوند.
- `manifest.webmanifest`، `sw.js`، `icon-*.png` – PWA (قابل نصب، پس از اولین بازدید آفلاین کار می‌کند؛ آیکون‌ها با `node tools/make-icons.js` دوباره ساخته می‌شوند).
- `screenshot-fa.png` – تصویر پیش‌نمایش (Open Graph / Twitter)، 1280×800.
- `build-single.py` – `index.html` را از `src/` بازسازی می‌کند، کیت، CSP، فراداده و هش را اضافه می‌کند: `python3 build-single.py`.
- `MODULE_API.md` – قرارداد یک ماژول ساز؛ `BRIEF_COMMON.md` – الزامات محتوا.

## محدودیت‌ها
همهٔ صداها سنتز شده‌اند (Web Audio)، نه ضبط‌شده. میکروفون وجود ندارد، بنابراین برنامه نمی‌تواند آنچه را می‌نوازی ارزیابی کند. برخی محتواها ساده‌سازی‌های آموزشی هستند که در برنامه به همین عنوان علامت‌گذاری شده‌اند. جایگزین معلم نیست.

## مجوز
Apache License 2.0 – فایل [LICENSE](LICENSE) را ببین.

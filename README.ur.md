# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

رومانیائی زبان کی ایک ویب ایپ، ایک ہی HTML فائل میں، جو آپ کو 90 ساز بجانا سکھاتی ہے: مرحلہ وار اسباق، اسکرین پر ورچوئل ساز، مشق کے کھیل اور ایک ذاتی مشقی منصوبہ (معیار، روزانہ کے منٹ، مقصد)۔

## استعمال
`index.html` کو کسی براؤزر میں کھولیں۔ نہ سرور، نہ انسٹالیشن، نہ انحصار۔ پیش رفت براؤزر میں مقامی طور پر محفوظ ہوتی ہے (`localStorage`)۔ 100% آف لائن چلتی ہے: کوئی بیرونی درخواست نہیں، کوئی ٹیلی میٹری نہیں، فونٹ سسٹم کے اپنے ہیں۔

![CantaTot](screenshot-ur.png)

## بغیر ٹریکنگ (FFF kit)
فائل میں “trade-free” FFF کٹ (`vendor/fff-kit-1.8.2.html`) شامل ہے: شفافیت کا ڈائیلاگ کھولنے کے لیے فوٹر میں “Versiune” والی لائن پر دبائیں (بیرونی درخواستیں: 0، اجازتیں، سائز، SHA-256)۔ CSP پالیسی بلڈ کے وقت ہر اِن لائن اسکرپٹ کے ہیش کے ساتھ بنتی ہے، اور `fff-info` کے SHA-256 کو فائل کے مقابل جانچا جا سکتا ہے۔

## ساخت
- `index.html` – مکمل ایپ (خودکار تیار شدہ)۔
- `src/` – ماخذ: `css/app.css`، `js/core.js` (آڈیو، روٹنگ، ذاتی منصوبہ) اور `js/instruments/` میں ہر ساز کا ایک ماڈیول۔
- `vendor/` – FFF کٹ اور service worker کا سانچا، بلڈ کے وقت شامل۔
- `manifest.webmanifest`، `sw.js`، `icon-*.png` – PWA (انسٹال کے قابل، پہلی بار دیکھنے کے بعد آف لائن چلتی ہے؛ آئیکن `node tools/make-icons.js` سے دوبارہ بنتے ہیں)۔
- `screenshot-ur.png` – پیش منظر کی تصویر (Open Graph / Twitter)، 1280×800۔
- `build-single.py` – `src/` سے `index.html` دوبارہ بناتا ہے، کٹ، CSP، میٹا ڈیٹا اور ہیش شامل کرتا ہے: `python3 build-single.py`۔
- `MODULE_API.md` – ساز کے ماڈیول کا معاہدہ؛ `BRIEF_COMMON.md` – مواد کے تقاضے۔

## حدود
تمام آوازیں ترکیب شدہ (Web Audio) ہیں، ریکارڈنگ نہیں۔ مائیکروفون نہیں ہے، اس لیے ایپ یہ نہیں جانچ سکتی کہ آپ کیا بجاتے ہیں۔ کچھ مواد تدریسی مقصد سے آسان بنایا گیا ہے، جسے ایپ میں نشان زد کیا گیا ہے۔ یہ استاد کا متبادل نہیں۔

## لائسنس
Apache License 2.0 – فائل [LICENSE](LICENSE) دیکھیں۔

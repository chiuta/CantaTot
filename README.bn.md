# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

রোমানিয়ান ভাষার একটি ওয়েব অ্যাপ, একটি মাত্র HTML ফাইলে, যা আপনাকে 90টি বাদ্যযন্ত্র বাজাতে শেখায়: ধাপে ধাপে পাঠ, পর্দায় ভার্চুয়াল বাদ্যযন্ত্র, অনুশীলনের খেলা এবং ব্যক্তিগত অনুশীলন পরিকল্পনা (স্তর, দিনে কত মিনিট, লক্ষ্য)।

## ব্যবহার
`index.html` একটি ব্রাউজারে খুলুন। সার্ভার নেই, ইনস্টলেশন নেই, নির্ভরতা নেই। অগ্রগতি ব্রাউজারে স্থানীয়ভাবে সংরক্ষিত হয় (`localStorage`)। 100% অফলাইনে চলে: কোনো বাহ্যিক অনুরোধ নেই, কোনো টেলিমেট্রি নেই, ফন্টগুলো সিস্টেমের নিজস্ব।

![CantaTot](screenshot-bn.png)

## ট্র্যাকিং ছাড়া (FFF kit)
ফাইলটিতে “trade-free” FFF কিট (`vendor/fff-kit-1.8.2.html`) অন্তর্ভুক্ত: স্বচ্ছতার ডায়ালগ খুলতে ফুটারের “Versiune” লাইনে চাপ দিন (বাহ্যিক অনুরোধ: 0, অনুমতি, আকার, SHA-256)। CSP নীতি বিল্ডের সময় প্রতিটি ইনলাইন স্ক্রিপ্টের হ্যাশসহ তৈরি হয়, এবং `fff-info`-র SHA-256 ফাইলের বিপরীতে যাচাই করা যায়।

## কাঠামো
- `index.html` – সম্পূর্ণ অ্যাপ (তৈরি করা)।
- `src/` – উৎস: `css/app.css`, `js/core.js` (অডিও, রাউটিং, ব্যক্তিগত পরিকল্পনা) এবং `js/instruments/`-এ প্রতিটি বাদ্যযন্ত্রের একটি মডিউল।
- `vendor/` – FFF কিট ও service worker-এর টেমপ্লেট, বিল্ডের সময় অন্তর্ভুক্ত।
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (ইনস্টলযোগ্য, প্রথম ভিজিটের পর অফলাইনে চলে; আইকন `node tools/make-icons.js` দিয়ে আবার তৈরি হয়)।
- `screenshot-bn.png` – প্রিভিউ ছবি (Open Graph / Twitter), 1280×800।
- `build-single.py` – `src/` থেকে `index.html` আবার তৈরি করে, কিট, CSP, মেটাডেটা ও হ্যাশ যোগ করে: `python3 build-single.py`।
- `MODULE_API.md` – বাদ্যযন্ত্র মডিউলের চুক্তি; `BRIEF_COMMON.md` – বিষয়বস্তুর প্রয়োজনীয়তা।

## সীমাবদ্ধতা
সব ধ্বনি সংশ্লেষিত (Web Audio), রেকর্ডিং নয়। মাইক্রোফোন নেই, তাই অ্যাপ আপনি কী বাজাচ্ছেন তা যাচাই করতে পারে না। কিছু বিষয়বস্তু শেখার সুবিধার্থে সরলীকৃত, যা অ্যাপে চিহ্নিত করা আছে। এটি শিক্ষকের বিকল্প নয়।

## লাইসেন্স
Apache License 2.0 – [LICENSE](LICENSE) ফাইল দেখুন।

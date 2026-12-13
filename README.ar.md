# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

تطبيق ويب باللغة الرومانية، في ملف HTML واحد، يعلّمك العزف على 90 آلة: دروس متدرّجة، وآلة افتراضية على الشاشة، وألعاب تدريب، وخطة تمرين مخصّصة (المستوى، الدقائق يوميًا، الهدف).

## الاستخدام
افتح `index.html` في متصفح. بلا خادم، وبلا تثبيت، وبلا اعتماديات. يُحفظ التقدّم محليًا في المتصفح (`localStorage`). يعمل 100% دون اتصال: لا طلبات خارجية ولا تتبّع، والخطوط هي خطوط النظام.

![CantaTot](screenshot-ar.png)

## بلا تتبّع (FFF kit)
يتضمّن الملف حزمة FFF «trade-free» (`vendor/fff-kit-1.8.2.html`): اضغط على سطر «Versiune» في التذييل لفتح نافذة الشفافية (الطلبات الخارجية: 0، والأذونات، والحجم، وSHA-256). تُولَّد سياسة CSP أثناء البناء مع تجزئة لكل سكربت مضمَّن، ويمكن التحقق من SHA-256 في `fff-info` مقابل الملف.

## البنية
- `index.html` – التطبيق الكامل (مُولَّد).
- `src/` – المصادر: `css/app.css` و`js/core.js` (الصوت والتوجيه والخطة المخصّصة) ووحدة لكل آلة في `js/instruments/`.
- `vendor/` – حزمة FFF وقالب service worker، وتُضمَّن أثناء البناء.
- `manifest.webmanifest` و`sw.js` و`icon-*.png` – تطبيق PWA (قابل للتثبيت ويعمل دون اتصال بعد الزيارة الأولى؛ وتُعاد توليد الأيقونات بالأمر `node tools/make-icons.js`).
- `screenshot-ar.png` – صورة المعاينة (Open Graph / Twitter)، بحجم 1280×800.
- `build-single.py` – يعيد بناء `index.html` من `src/` ويضيف الحزمة وCSP والبيانات الوصفية والتجزئة: `python3 build-single.py`.
- `MODULE_API.md` – عقد وحدة الآلة؛ `BRIEF_COMMON.md` – متطلبات المحتوى.

## الحدود
جميع الأصوات مُصنَّعة (Web Audio) وليست تسجيلات. لا يوجد ميكروفون، ولذلك لا يستطيع التطبيق تقييم ما تعزفه. بعض المحتويات تبسيطات تعليمية، وهي موسومة بذلك في التطبيق. لا يحلّ محلّ المدرّس.

## الترخيص
Apache License 2.0 – انظر الملف [LICENSE](LICENSE).

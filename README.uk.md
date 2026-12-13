# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Вебзастосунок румунською мовою в одному HTML-файлі, який вчить грати на 90 інструментах: послідовні уроки, віртуальний інструмент на екрані, тренувальні ігри та персональний план занять (рівень, хвилини на день, мета).

## Використання
Відкрий `index.html` у браузері. Без сервера, без встановлення, без залежностей. Прогрес зберігається локально, у браузері (`localStorage`). Працює 100% офлайн: жодного зовнішнього запиту, без телеметрії, шрифти — системні.

![CantaTot](screenshot-uk.png)

## Без стеження (FFF kit)
Файл містить «trade-free» набір FFF (`vendor/fff-kit-1.8.2.html`): натисни на рядок «Версія» внизу сторінки, щоб відкрити діалог прозорості (зовнішні запити: 0, дозволи, розмір, SHA-256). Політика CSP генерується під час збирання з хешем для кожного вбудованого скрипта, а SHA-256 з `fff-info` можна звірити з файлом.

## Структура
- `index.html` – повний застосунок (генерується).
- `src/` – джерела: `css/app.css`, `js/core.js` (аудіо, маршрутизація, персональний план) і по одному модулю на інструмент у `js/instruments/`.
- `vendor/` – набір FFF і шаблон service worker, що додаються під час збирання.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (встановлюється, працює офлайн після першого візиту; значки відтворюються командою `node tools/make-icons.js`).
- `screenshot-uk.png` – зображення для попереднього перегляду (Open Graph / Twitter), 1280×800.
- `build-single.py` – перезбирає `index.html` із `src/`, додає набір, CSP, метадані та хеш: `python3 build-single.py`.
- `MODULE_API.md` – контракт модуля інструмента; `BRIEF_COMMON.md` – вимоги до змісту.

## Обмеження
Усі звуки синтезуються (Web Audio), це не записи. Мікрофона немає, тому застосунок не може оцінити, що ти граєш. Частина матеріалів — дидактичні спрощення, позначені в застосунку як такі. Він не замінює викладача.

## Ліцензія
Apache License 2.0 – див. файл [LICENSE](LICENSE).

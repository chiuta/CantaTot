# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Веб-приложение на румынском языке в одном HTML-файле, которое учит играть на 90 инструментах: последовательные уроки, виртуальный инструмент на экране, тренировочные игры и персональный план занятий (уровень, минуты в день, цель).

## Использование
Открой `index.html` в браузере. Без сервера, без установки, без зависимостей. Прогресс сохраняется локально, в браузере (`localStorage`). Работает 100% офлайн: ни одного внешнего запроса, без телеметрии, шрифты — системные.

![CantaTot](screenshot-ru.png)

## Без слежки (FFF kit)
Файл включает «trade-free» набор FFF (`vendor/fff-kit-1.8.2.html`): нажми на строку «Версия» в нижней части страницы, чтобы открыть диалог прозрачности (внешние запросы: 0, разрешения, размер, SHA-256). Политика CSP генерируется при сборке с хешем для каждого встроенного скрипта, а SHA-256 из `fff-info` можно сверить с файлом.

## Структура
- `index.html` – полное приложение (генерируется).
- `src/` – исходники: `css/app.css`, `js/core.js` (аудио, маршрутизация, персональный план) и по одному модулю на инструмент в `js/instruments/`.
- `vendor/` – набор FFF и шаблон service worker, включаемые при сборке.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (устанавливается, работает офлайн после первого посещения; значки пересоздаются командой `node tools/make-icons.js`).
- `screenshot-ru.png` – изображение для предпросмотра (Open Graph / Twitter), 1280×800.
- `build-single.py` – пересобирает `index.html` из `src/`, добавляет набор, CSP, метаданные и хеш: `python3 build-single.py`.
- `MODULE_API.md` – контракт модуля инструмента; `BRIEF_COMMON.md` – требования к содержанию.

## Ограничения
Все звуки синтезируются (Web Audio), это не записи. Микрофона нет, поэтому приложение не может оценить, что ты играешь. Часть материалов — дидактические упрощения, отмеченные в приложении как таковые. Оно не заменяет преподавателя.

## Лицензия
Apache License 2.0 – см. файл [LICENSE](LICENSE).

# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

一个罗马尼亚语的单文件 HTML 网页应用，教你演奏 90 种乐器：循序渐进的课程、屏幕上的虚拟乐器、训练游戏，以及个性化的练习计划（水平、每天的分钟数、目标）。

## 使用
在浏览器中打开 `index.html`。无需服务器、无需安装、无依赖。进度保存在本地浏览器中（`localStorage`）。100% 离线运行：没有任何外部请求，没有遥测，字体使用系统字体。

![CantaTot](screenshot-zh.png)

## 无跟踪（FFF 套件）
该文件包含“trade-free”的 FFF 套件（`vendor/fff-kit-1.8.2.html`）：点击页脚的“版本”一行即可打开透明度对话框（外部请求：0、权限、大小、SHA-256）。CSP 策略在构建时生成，为每个内联脚本附带哈希，`fff-info` 中的 SHA-256 可与文件对照验证。

## 结构
- `index.html` – 完整的应用（自动生成）。
- `src/` – 源码：`css/app.css`、`js/core.js`（音频、路由、个性化计划），以及 `js/instruments/` 中每个乐器一个的模块。
- `vendor/` – FFF 套件和 service worker 模板，在构建时嵌入。
- `manifest.webmanifest`、`sw.js`、`icon-*.png` – PWA（可安装，首次访问后可离线使用；图标可通过 `node tools/make-icons.js` 重新生成）。
- `screenshot-zh.png` – 预览图（Open Graph / Twitter），1280×800。
- `build-single.py` – 从 `src/` 重新构建 `index.html`，并添加套件、CSP、元数据和哈希：`python3 build-single.py`。
- `MODULE_API.md` – 乐器模块的契约；`BRIEF_COMMON.md` – 内容要求。

## 限制
所有声音均为合成（Web Audio），而非录音。没有麦克风，因此应用无法评估你演奏得如何。部分内容是教学上的简化，在应用中已作标注。它不能取代老师。

## 许可证
Apache License 2.0 – 参见文件 [LICENSE](LICENSE)。

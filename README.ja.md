# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

ルーマニア語で作られた、単一のHTMLファイルのウェブアプリです。90種類の楽器の演奏を学べます。段階的なレッスン、画面上の仮想楽器、トレーニングゲーム、そしてパーソナライズした練習プラン（レベル、1日の分数、目標）を備えています。

## 使い方
ブラウザで `index.html` を開きます。サーバー、インストール、依存関係は不要です。進捗はブラウザ内にローカル保存されます（`localStorage`）。100%オフラインで動作します：外部リクエストなし、テレメトリなし、フォントはシステムのものを使用します。

![CantaTot](screenshot-ja.png)

## トラッキングなし（FFFキット）
このファイルには「trade-free」なFFFキット（`vendor/fff-kit-1.8.2.html`）が含まれています。フッターの「バージョン」の行をクリックすると、透明性ダイアログが開きます（外部リクエスト：0、権限、サイズ、SHA-256）。CSPポリシーはビルド時に、各インラインスクリプトのハッシュとともに生成され、`fff-info` のSHA-256はファイルと照合して確認できます。

## 構成
- `index.html` – アプリ本体（生成物）。
- `src/` – ソース：`css/app.css`、`js/core.js`（オーディオ、ルーティング、パーソナライズプラン）、そして `js/instruments/` 内の楽器ごとのモジュール。
- `vendor/` – FFFキットとservice workerのテンプレート。ビルド時に組み込まれます。
- `manifest.webmanifest`、`sw.js`、`icon-*.png` – PWA（インストール可能で、初回訪問後はオフラインで動作します。アイコンは `node tools/make-icons.js` で再生成できます）。
- `screenshot-ja.png` – プレビュー画像（Open Graph / Twitter）、1280×800。
- `build-single.py` – `src/` から `index.html` を再構築し、キット、CSP、メタデータ、ハッシュを追加します：`python3 build-single.py`。
- `MODULE_API.md` – 楽器モジュールの契約。`BRIEF_COMMON.md` – コンテンツの要件。

## 制限事項
すべての音は合成されたもの（Web Audio）で、録音ではありません。マイクがないため、アプリはあなたの演奏を評価できません。一部の内容は教育のための簡略化で、アプリ内でその旨を表示しています。先生の代わりにはなりません。

## ライセンス
Apache License 2.0 – ファイル [LICENSE](LICENSE) を参照してください。

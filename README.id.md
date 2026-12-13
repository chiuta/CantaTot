# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Aplikasi web berbahasa Rumania, dalam satu file HTML, yang mengajarimu bermain 90 instrumen: pelajaran bertahap, instrumen virtual di layar, permainan latihan, dan rencana latihan pribadi (tingkat, menit per hari, tujuan).

## Penggunaan
Buka `index.html` di browser. Tanpa server, tanpa instalasi, tanpa dependensi. Kemajuan disimpan secara lokal di browser (`localStorage`). Berfungsi 100% offline: tidak ada permintaan eksternal, tanpa telemetri, font yang dipakai adalah font sistem.

![CantaTot](screenshot-id.png)

## Tanpa pelacakan (FFF kit)
File ini menyertakan kit „trade-free” FFF (`vendor/fff-kit-1.8.2.html`): tekan baris „Versi” di footer untuk membuka dialog transparansi (permintaan eksternal: 0, izin, ukuran, SHA-256). Kebijakan CSP dibuat saat build dengan hash untuk setiap skrip inline, dan SHA-256 di `fff-info` dapat diverifikasi terhadap file.

## Struktur
- `index.html` – aplikasi lengkap (dihasilkan otomatis).
- `src/` – sumber: `css/app.css`, `js/core.js` (audio, perutean, rencana pribadi) dan satu modul per instrumen di `js/instruments/`.
- `vendor/` – kit FFF dan templat service worker, disertakan saat build.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (dapat diinstal, berfungsi offline setelah kunjungan pertama; ikon dibuat ulang dengan `node tools/make-icons.js`).
- `screenshot-id.png` – gambar pratinjau (Open Graph / Twitter), 1280×800.
- `build-single.py` – membangun ulang `index.html` dari `src/`, menambahkan kit, CSP, metadata, dan hash: `python3 build-single.py`.
- `MODULE_API.md` – kontrak sebuah modul instrumen; `BRIEF_COMMON.md` – persyaratan konten.

## Batasan
Semua bunyi disintesis (Web Audio), bukan rekaman. Tidak ada mikrofon, sehingga aplikasi tidak dapat menilai apa yang kamu mainkan. Sebagian konten adalah penyederhanaan didaktik, yang ditandai demikian di dalam aplikasi. Aplikasi ini tidak menggantikan guru.

## Lisensi
Apache License 2.0 – lihat file [LICENSE](LICENSE).

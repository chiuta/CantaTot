# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

เว็บแอปภาษาโรมาเนียในไฟล์ HTML ไฟล์เดียว ที่สอนให้คุณเล่นเครื่องดนตรี 90 ชนิด: บทเรียนไล่ระดับ เครื่องดนตรีเสมือนบนหน้าจอ เกมฝึกซ้อม และแผนการฝึกส่วนตัว (ระดับ จำนวนนาทีต่อวัน เป้าหมาย)

## วิธีใช้
เปิด `index.html` ในเบราว์เซอร์ ไม่ต้องมีเซิร์ฟเวอร์ ไม่ต้องติดตั้ง ไม่มีส่วนที่ต้องพึ่งพา ความคืบหน้าถูกบันทึกในเครื่องภายในเบราว์เซอร์ (`localStorage`) ทำงานออฟไลน์ 100%: ไม่มีคำขอภายนอก ไม่มีการเก็บข้อมูลการใช้งาน ฟอนต์เป็นฟอนต์ของระบบ

![CantaTot](screenshot-th.png)

## ไม่มีการติดตามผู้ใช้ (FFF kit)
ไฟล์นี้รวมชุดเครื่องมือ „trade-free” FFF (`vendor/fff-kit-1.8.2.html`): กดที่บรรทัด „เวอร์ชัน” ในส่วนท้ายเพื่อเปิดหน้าต่างความโปร่งใส (คำขอภายนอก: 0 สิทธิ์ ขนาด SHA-256) นโยบาย CSP ถูกสร้างตอนบิลด์โดยมีแฮชสำหรับทุกสคริปต์แบบอินไลน์ และสามารถตรวจสอบ SHA-256 ใน `fff-info` กับตัวไฟล์ได้

## โครงสร้าง
- `index.html` – แอปฉบับสมบูรณ์ (สร้างอัตโนมัติ)
- `src/` – ซอร์สโค้ด: `css/app.css`, `js/core.js` (เสียง การกำหนดเส้นทาง แผนส่วนตัว) และหนึ่งโมดูลต่อเครื่องดนตรีใน `js/instruments/`
- `vendor/` – ชุดเครื่องมือ FFF และเทมเพลตของ service worker ที่รวมเข้าไปตอนบิลด์
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (ติดตั้งได้ ทำงานออฟไลน์หลังเข้าชมครั้งแรก ไอคอนสร้างใหม่ได้ด้วย `node tools/make-icons.js`)
- `screenshot-th.png` – ภาพตัวอย่าง (Open Graph / Twitter) ขนาด 1280×800
- `build-single.py` – สร้าง `index.html` ใหม่จาก `src/` เพิ่มชุดเครื่องมือ CSP เมทาดาทา และแฮช: `python3 build-single.py`
- `MODULE_API.md` – สัญญาของโมดูลเครื่องดนตรี; `BRIEF_COMMON.md` – ข้อกำหนดด้านเนื้อหา

## ข้อจำกัด
เสียงทั้งหมดถูกสังเคราะห์ขึ้น (Web Audio) ไม่ใช่เสียงที่บันทึกไว้ ไม่มีไมโครโฟน แอปจึงประเมินสิ่งที่คุณเล่นไม่ได้ เนื้อหาบางส่วนเป็นการทำให้ง่ายขึ้นเพื่อการสอน ซึ่งมีการระบุไว้ในแอป แอปนี้ไม่สามารถแทนที่ครูได้

## สัญญาอนุญาต
Apache License 2.0 – ดูไฟล์ [LICENSE](LICENSE)

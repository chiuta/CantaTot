# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Ứng dụng web bằng tiếng Romania, trong một tệp HTML duy nhất, giúp bạn học chơi 90 nhạc cụ: bài học tăng dần, nhạc cụ ảo trên màn hình, trò chơi luyện tập và kế hoạch luyện tập cá nhân hóa (trình độ, số phút mỗi ngày, mục tiêu).

## Cách dùng
Mở `index.html` trong trình duyệt. Không cần máy chủ, không cần cài đặt, không phụ thuộc thư viện nào. Tiến trình được lưu cục bộ trong trình duyệt (`localStorage`). Hoạt động 100% ngoại tuyến: không có yêu cầu bên ngoài, không theo dõi, phông chữ là phông chữ của hệ thống.

![CantaTot](screenshot-vi.png)

## Không theo dõi (FFF kit)
Tệp đã tích hợp bộ kit „trade-free” FFF (`vendor/fff-kit-1.8.2.html`): nhấn vào dòng „Phiên bản” ở chân trang để mở hộp thoại minh bạch (yêu cầu bên ngoài: 0, quyền, kích thước, SHA-256). Chính sách CSP được tạo khi build với hash cho từng script nội tuyến, và SHA-256 trong `fff-info` có thể được kiểm chứng với tệp.

## Cấu trúc
- `index.html` – ứng dụng hoàn chỉnh (được tạo tự động).
- `src/` – mã nguồn: `css/app.css`, `js/core.js` (âm thanh, định tuyến, kế hoạch cá nhân hóa) và một mô-đun cho mỗi nhạc cụ trong `js/instruments/`.
- `vendor/` – bộ kit FFF và mẫu service worker, được đưa vào khi build.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (cài đặt được, hoạt động ngoại tuyến sau lần truy cập đầu tiên; các biểu tượng được tạo lại bằng `node tools/make-icons.js`).
- `screenshot-vi.png` – ảnh xem trước (Open Graph / Twitter), 1280×800.
- `build-single.py` – dựng lại `index.html` từ `src/`, thêm kit, CSP, siêu dữ liệu và hash: `python3 build-single.py`.
- `MODULE_API.md` – hợp đồng của một mô-đun nhạc cụ; `BRIEF_COMMON.md` – yêu cầu về nội dung.

## Giới hạn
Mọi âm thanh đều được tổng hợp (Web Audio), không phải bản ghi âm. Không có micro, nên ứng dụng không thể đánh giá bạn chơi gì. Một số nội dung là sự đơn giản hóa phục vụ giảng dạy, được đánh dấu như vậy trong ứng dụng. Ứng dụng không thay thế được giáo viên.

## Giấy phép
Apache License 2.0 – xem tệp [LICENSE](LICENSE).

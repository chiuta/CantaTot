# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

HTML 파일 하나로 이루어진 루마니아어 웹 앱으로, 90가지 악기 연주를 배울 수 있습니다. 단계별 레슨, 화면 위의 가상 악기, 연습용 게임, 맞춤 연습 계획(수준, 하루 연습 시간, 목표)을 제공합니다.

## 사용법
브라우저에서 `index.html`을 여세요. 서버도, 설치도, 의존성도 필요 없습니다. 진행 상황은 브라우저 안에(`localStorage`) 로컬로 저장됩니다. 100% 오프라인으로 작동합니다: 외부 요청도, 텔레메트리도 없고, 글꼴은 시스템 글꼴입니다.

![CantaTot](screenshot-ko.png)

## 추적 없음 (FFF 키트)
이 파일에는 “trade-free” FFF 키트(`vendor/fff-kit-1.8.2.html`)가 포함되어 있습니다. 푸터의 “Versiune” 줄을 누르면 투명성 대화상자(외부 요청: 0, 권한, 크기, SHA-256)가 열립니다. CSP 정책은 빌드 시 인라인 스크립트마다 해시를 넣어 생성되며, `fff-info`의 SHA-256은 파일과 대조해 확인할 수 있습니다.

## 구조
- `index.html` – 완성된 앱 전체(자동 생성).
- `src/` – 소스: `css/app.css`, `js/core.js`(오디오, 라우팅, 맞춤 계획), 그리고 `js/instruments/`의 악기별 모듈.
- `vendor/` – 빌드 시 포함되는 FFF 키트와 서비스 워커 템플릿.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA(설치 가능하며 첫 방문 후 오프라인으로 작동합니다. 아이콘은 `node tools/make-icons.js`로 다시 생성합니다).
- `screenshot-ko.png` – 미리보기 이미지(Open Graph / Twitter), 1280×800.
- `build-single.py` – `src/`에서 `index.html`을 다시 만들고 키트, CSP, 메타데이터, 해시를 추가합니다: `python3 build-single.py`.
- `MODULE_API.md` – 악기 모듈의 규약, `BRIEF_COMMON.md` – 콘텐츠 요구사항.

## 한계
모든 소리는 녹음이 아니라 합성(Web Audio)입니다. 마이크가 없으므로 앱은 연주한 소리를 평가할 수 없습니다. 일부 내용은 교육을 위해 단순화한 것이며, 앱에 그렇게 표시되어 있습니다. 선생님을 대신하지 않습니다.

## 라이선스
Apache License 2.0 – [LICENSE](LICENSE) 파일을 참고하세요.

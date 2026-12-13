# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

रोमानियाई भाषा का एक वेब ऐप, एक ही HTML फ़ाइल में, जो आपको 90 वाद्य बजाना सिखाता है: क्रमिक पाठ, स्क्रीन पर आभासी वाद्य, अभ्यास के खेल और एक व्यक्तिगत अभ्यास योजना (स्तर, रोज़ के मिनट, लक्ष्य)।

## उपयोग
`index.html` को किसी ब्राउज़र में खोलें। न सर्वर, न इंस्टॉलेशन, न निर्भरताएँ। प्रगति ब्राउज़र में स्थानीय रूप से सहेजी जाती है (`localStorage`)। 100% ऑफ़लाइन चलता है: कोई बाहरी अनुरोध नहीं, कोई टेलीमेट्री नहीं, फ़ॉन्ट सिस्टम के अपने हैं।

![CantaTot](screenshot-hi.png)

## बिना ट्रैकिंग (FFF kit)
फ़ाइल में “trade-free” FFF किट (`vendor/fff-kit-1.8.2.html`) शामिल है: पारदर्शिता संवाद खोलने के लिए फ़ुटर की “Versiune” पंक्ति पर दबाएँ (बाहरी अनुरोध: 0, अनुमतियाँ, आकार, SHA-256)। CSP नीति बिल्ड के समय हर इनलाइन स्क्रिप्ट के हैश के साथ बनाई जाती है, और `fff-info` का SHA-256 फ़ाइल के विरुद्ध जाँचा जा सकता है।

## संरचना
- `index.html` – पूरा ऐप (जनित)।
- `src/` – स्रोत: `css/app.css`, `js/core.js` (ऑडियो, रूटिंग, व्यक्तिगत योजना) और `js/instruments/` में हर वाद्य का एक मॉड्यूल।
- `vendor/` – FFF किट और service worker का टेम्पलेट, बिल्ड के समय शामिल।
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (इंस्टॉल करने योग्य, पहली यात्रा के बाद ऑफ़लाइन चलता है; आइकन `node tools/make-icons.js` से दोबारा बनते हैं)।
- `screenshot-hi.png` – पूर्वावलोकन चित्र (Open Graph / Twitter), 1280×800।
- `build-single.py` – `src/` से `index.html` फिर से बनाता है, किट, CSP, मेटाडेटा और हैश जोड़ता है: `python3 build-single.py`।
- `MODULE_API.md` – वाद्य मॉड्यूल का अनुबंध; `BRIEF_COMMON.md` – सामग्री की आवश्यकताएँ।

## सीमाएँ
सभी ध्वनियाँ संश्लेषित (Web Audio) हैं, रिकॉर्डिंग नहीं। माइक्रोफ़ोन नहीं है, इसलिए ऐप यह नहीं परख सकता कि आप क्या बजाते हैं। कुछ सामग्री शिक्षण के लिए सरलीकृत है, जिसे ऐप में चिह्नित किया गया है। यह शिक्षक का विकल्प नहीं है।

## लाइसेंस
Apache License 2.0 – [LICENSE](LICENSE) फ़ाइल देखें।

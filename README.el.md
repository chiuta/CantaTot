# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Διαδικτυακή εφαρμογή στα ρουμανικά, σε ένα μόνο αρχείο HTML, που σε διδάσκει να παίζεις 90 όργανα: προοδευτικά μαθήματα, εικονικό όργανο στην οθόνη, παιχνίδια εξάσκησης και εξατομικευμένο πλάνο εξάσκησης (επίπεδο, λεπτά την ημέρα, στόχος).

## Χρήση
Άνοιξε το `index.html` σε έναν browser. Χωρίς διακομιστή, χωρίς εγκατάσταση, χωρίς εξαρτήσεις. Η πρόοδός σου αποθηκεύεται τοπικά, στον browser (`localStorage`). Λειτουργεί 100% εκτός σύνδεσης: κανένα εξωτερικό αίτημα, χωρίς τηλεμετρία, και οι γραμματοσειρές είναι αυτές του συστήματος.

![CantaTot](screenshot-el.png)

## Χωρίς παρακολούθηση (FFF kit)
Το αρχείο περιλαμβάνει το «trade-free» kit FFF (`vendor/fff-kit-1.8.2.html`): πάτησε τη γραμμή «Versiune» στο υποσέλιδο για να ανοίξεις το παράθυρο διαφάνειας (εξωτερικά αιτήματα: 0, δικαιώματα, μέγεθος, SHA-256). Η πολιτική CSP παράγεται κατά το build με hash για κάθε inline script, και το SHA-256 του `fff-info` μπορεί να επαληθευτεί με το αρχείο.

## Δομή
- `index.html` – η πλήρης εφαρμογή (παραγόμενη).
- `src/` – οι πηγές: `css/app.css`, `js/core.js` (ήχος, δρομολόγηση, εξατομικευμένο πλάνο) και μία ενότητα ανά όργανο στο `js/instruments/`.
- `vendor/` – το kit FFF και το πρότυπο του service worker, που περιλαμβάνονται κατά το build.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (εγκαταστάσιμη, λειτουργεί εκτός σύνδεσης μετά την πρώτη επίσκεψη· τα εικονίδια παράγονται ξανά με `node tools/make-icons.js`).
- `screenshot-el.png` – η εικόνα προεπισκόπησης (Open Graph / Twitter), 1280×800.
- `build-single.py` – ξαναχτίζει το `index.html` από το `src/`, προσθέτει το kit, το CSP, τα μεταδεδομένα και το hash: `python3 build-single.py`.
- `MODULE_API.md` – το συμβόλαιο μιας ενότητας οργάνου· `BRIEF_COMMON.md` – οι απαιτήσεις περιεχομένου.

## Περιορισμοί
Όλοι οι ήχοι είναι συνθετικοί (Web Audio), όχι ηχογραφήσεις. Δεν υπάρχει μικρόφωνο, επομένως η εφαρμογή δεν μπορεί να αξιολογήσει τι παίζεις. Κάποιο περιεχόμενο είναι διδακτική απλοποίηση και επισημαίνεται ως τέτοιο στην εφαρμογή. Δεν αντικαθιστά δάσκαλο.

## Άδεια
Apache License 2.0 – δες το αρχείο [LICENSE](LICENSE).

# CantaTot

Application web en roumain, dans un seul fichier HTML, qui t'apprend à jouer de 90 instruments : leçons progressives, instrument virtuel à l'écran, jeux d'entraînement et plan d'entraînement personnalisé (niveau, minutes par jour, objectif).

## Utilisation
Ouvre `index.html` dans un navigateur. Sans serveur, sans installation, sans dépendances. La progression est enregistrée localement dans le navigateur (`localStorage`). Fonctionne 100 % hors ligne : aucune requête externe, aucune télémétrie, les polices sont celles du système.

![CantaTot](screenshot.png)

## Sans pistage (kit FFF)
Le fichier inclut le kit « trade-free » FFF (`vendor/fff-kit-1.8.2.html`) : clique sur la ligne « Version » du pied de page pour ouvrir la boîte de dialogue de transparence (requêtes externes : 0, permissions, taille, SHA-256). La politique CSP est générée à la compilation avec un hachage pour chaque script en ligne, et le SHA-256 de `fff-info` peut être vérifié par rapport au fichier.

## Structure
- `index.html` – l'application complète (générée).
- `src/` – les sources : `css/app.css`, `js/core.js` (audio, routage, plan personnalisé) et un module par instrument dans `js/instruments/`.
- `vendor/` – le kit FFF et le modèle du service worker, inclus à la compilation.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (installable, fonctionne hors ligne après la première visite ; les icônes se régénèrent avec `node tools/make-icons.js`).
- `screenshot.png` – l'image d'aperçu (Open Graph / Twitter), 1280×800.
- `build-single.py` – reconstruit `index.html` à partir de `src/`, ajoute le kit, la CSP, les métadonnées et le hachage : `python3 build-single.py`.
- `MODULE_API.md` – le contrat d'un module d'instrument ; `BRIEF_COMMON.md` – les exigences de contenu.

## Limites
Tous les sons sont synthétisés (Web Audio), pas enregistrés. Il n'y a pas de microphone, donc l'application ne peut pas évaluer ce que tu joues. Certains contenus sont des simplifications pédagogiques, signalées comme telles dans l'application. Elle ne remplace pas un professeur.

## Licence
Apache License 2.0 – voir le fichier [LICENSE](LICENSE).

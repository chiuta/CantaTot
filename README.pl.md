# CantaTot

Aplikacja webowa w języku rumuńskim, w jednym pliku HTML, która uczy grać na 90 instrumentach: kolejne lekcje, wirtualny instrument na ekranie, gry treningowe i spersonalizowany plan ćwiczeń (poziom, minuty dziennie, cel).

## Użycie
Otwórz `index.html` w przeglądarce. Bez serwera, bez instalacji, bez zależności. Postęp zapisuje się lokalnie, w przeglądarce (`localStorage`). Działa w 100% offline: żadnych zapytań zewnętrznych, bez telemetrii, czcionki są systemowe.

![CantaTot](screenshot.png)

## Bez śledzenia (FFF kit)
Plik zawiera zestaw „trade-free” FFF (`vendor/fff-kit-1.8.2.html`): kliknij wiersz „Wersja” w stopce, aby otworzyć okno przejrzystości (zapytania zewnętrzne: 0, uprawnienia, rozmiar, SHA-256). Polityka CSP jest generowana podczas budowania z hashem dla każdego skryptu inline, a SHA-256 z `fff-info` można zweryfikować względem pliku.

## Struktura
- `index.html` – kompletna aplikacja (generowana).
- `src/` – źródła: `css/app.css`, `js/core.js` (audio, routing, spersonalizowany plan) i po jednym module na instrument w `js/instruments/`.
- `vendor/` – zestaw FFF i szablon service workera, dołączane podczas budowania.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (instalowalna, działa offline po pierwszej wizycie; ikony generuje się ponownie poleceniem `node tools/make-icons.js`).
- `screenshot.png` – obraz podglądu (Open Graph / Twitter), 1280×800.
- `build-single.py` – odbudowuje `index.html` z `src/`, dodaje zestaw, CSP, metadane i hash: `python3 build-single.py`.
- `MODULE_API.md` – kontrakt modułu instrumentu; `BRIEF_COMMON.md` – wymagania dotyczące treści.

## Ograniczenia
Wszystkie dźwięki są syntezowane (Web Audio), nie są nagraniami. Nie ma mikrofonu, więc aplikacja nie może ocenić, co grasz. Niektóre treści to uproszczenia dydaktyczne, oznaczone w aplikacji jako takie. Nie zastępuje nauczyciela.

## Licencja
Apache License 2.0 – zobacz plik [LICENSE](LICENSE).

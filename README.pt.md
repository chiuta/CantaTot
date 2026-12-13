# CantaTot

<!-- langs -->
**[Română](README.md)** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [বাংলা](README.bn.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [اردو](README.ur.md) · [Bahasa Indonesia](README.id.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Nederlands](README.nl.md) · [Ελληνικά](README.el.md) · [Čeština](README.cs.md) · [Svenska](README.sv.md) · [ไทย](README.th.md) · [فارسی](README.fa.md)
<!-- /langs -->

Aplicação web em português, num único ficheiro HTML, que te ensina a tocar 90 instrumentos: lições progressivas, instrumento virtual no ecrã, jogos de treino e um plano de prática personalizado (nível, minutos por dia, objetivo).

## Utilização
Abre o `index.html` num navegador. Sem servidor, sem instalação, sem dependências. O progresso é guardado localmente, no navegador (`localStorage`). Funciona 100% offline: nenhum pedido externo, sem telemetria, os tipos de letra são os do sistema.

![CantaTot](screenshot-pt.png)

## Sem rastreamento (FFF kit)
O ficheiro inclui o kit «trade-free» FFF (`vendor/fff-kit-1.8.2.html`): carrega na linha «Versão» do rodapé para abrir o diálogo de transparência (pedidos externos: 0, permissões, tamanho, SHA-256). A política CSP é gerada na compilação com um hash para cada script em linha, e o SHA-256 do `fff-info` pode ser verificado em relação ao ficheiro.

## Estrutura
- `index.html` – a aplicação completa (gerada).
- `src/` – as fontes: `css/app.css`, `js/core.js` (áudio, encaminhamento, plano personalizado) e um módulo por instrumento em `js/instruments/`.
- `vendor/` – o kit FFF e o modelo do service worker, incluídos na compilação.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – PWA (instalável, funciona offline após a primeira visita; os ícones são regenerados com `node tools/make-icons.js`).
- `screenshot-pt.png` – a imagem de pré-visualização (Open Graph / Twitter), 1280×800.
- `build-single.py` – reconstrói o `index.html` a partir de `src/`, acrescenta o kit, a CSP, os metadados e o hash: `python3 build-single.py`.
- `MODULE_API.md` – o contrato de um módulo de instrumento; `BRIEF_COMMON.md` – os requisitos de conteúdo.

## Limites
Todos os sons são sintetizados (Web Audio), não são gravações. Não existe microfone, por isso a aplicação não consegue avaliar o que tocas. Alguns conteúdos são simplificações didáticas, assinaladas como tal na aplicação. Não substitui um professor.

## Licença
Apache License 2.0 – vê o ficheiro [LICENSE](LICENSE).

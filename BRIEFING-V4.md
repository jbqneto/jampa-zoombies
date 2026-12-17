# BRIEFING V4 — CABO BRANCO: ambiente 3D real + jogo de zumbis (consolida V2 + V3 + prompt GIS do José)

> Este arquivo **substitui** os objetivos anteriores. Mantém do V2: gameplay, mobile, 30→60 fps, processo, licenças. Mantém do V3: referências visuais do Nano Banana. Acrescenta o prompt GIS/arquitetura do José (abaixo, adaptado). Em conflito: **fidelidade geográfica e arquitetônica > estilo genérico**; **zumbis são a camada de jogo sobre um cenário real, não um cenário inventado**.

## 0. Papéis
José (dono, pt-BR) · Hermes (ponte: passa comandos, testa no navegador, faz push) · **Astra (você): desenvolve tudo**, em modo persistente (/goal), pesquisando na web quando precisar.

## 1. Objetivo
Reconstruir, de forma **reconhecível e geograficamente fiel**, um trecho da orla de **Cabo Branco, João Pessoa (PB)** como ambiente 3D navegável em primeira pessoa no navegador, e sobre ele montar um **FPS de sobrevivência a zumbis em ondas**.
Uma pessoa que conhece João Pessoa deve reconhecer o lugar de imediato. **Não** é uma "cidade litorânea brasileira genérica".
Critérios de avaliação: fidelidade arquitetônica/geográfica, qualidade visual e desempenho no navegador. Priorize **um trecho pequeno e muito bom** em vez de um mapa grande.

## 2. Fotos de referência do local (IMPORTANTE)
O José mencionou fotos de rua e dos prédios (ex.: **prédio do Gilvan Cabeleireiros**) como "verdade visual". **Elas ainda não foram enviadas.** Verifique `references/photos/`: se existirem, estude cada uma e use como verdade de campo; **se a pasta não existir ou estiver vazia, NÃO invente** a fachada do Gilvan nem de outros prédios: trabalhe com os dados OSM + mapa (`references/ref-map-cabo-branco.jpg`) + referências de atmosfera, marque no `STATUS.md` o que ficou aproximado e deixe o prédio com **placeholder procedural fácil de substituir**. O Hermes avisa quando as fotos chegarem.

## 3. Escopo geográfico (~400 × 300 m, ajustar pelos dados)
Av. Cabo Branco · Av. Cairu · Av. Monsenhor Odilon Coutinho · Av. Buarque · Av. Maria Elizabeth · entorno do **Quiosque Tororó** · prédio do **Gilvan Cabeleireiros** · calçadão, ciclovia, praia e quarteirões vizinhos. Ponto-âncora do mapa: https://maps.app.goo.gl/fiRujpXKrZJd7Uv77 e `references/ref-map-cabo-branco.jpg`.
Pontos já vistos no mapa: Padaria Cabo Branco, 60 Sabores Artesanal, Tropical Bar (quiosque), Jardim Cabo Branco, Hit Cabo Branco (hotel).

## 4. Pipeline de dados geográficos (reprodutível, offline em tempo de jogo)
- Fonte: **OpenStreetMap** via Overpass (se a fila estiver cheia, use a API `map` ou espelhos Overpass; documente). Extraia: footprints de prédios, `height`/`building:levels`, vias, cruzamentos, calçadas, ciclovias, linha de costa, praia, landmarks, vegetação e demais feições.
- Salve o bruto em `data/raw/` e o processado em `data/processed/`; **scripts em `scripts/`** (ex.: `npm run map:fetch`, `npm run map:build`) que regeneram tudo do zero. **Nada de chamada a API de mapa durante o jogo.**
- Projeção para metros locais, **1 unidade Three.js = 1 m**.
- O que não existir nos dados: aproximar por fotos/mapa e **documentar** em `docs/GEO-APPROXIMATIONS.md`.
- Não copie imagens nem modelos 3D do Google Maps/Street View.

## 5. Reconstrução arquitetônica
- Reconstruir **individualmente** os prédios mais reconhecíveis (Gilvan Cabeleireiros etc.); nada de caixas com textura. Preservar proporções, número de andares, painéis/venezianas de madeira, janelas embutidas, vitrines de vidro, estruturas metálicas no topo, varandas, vegetação integrada, elementos de concreto, rampas e guarda-corpos de acessibilidade.
- Prédios secundários: **arquitetura procedural** com variação de fachada, varandas, janelas e coberturas (sem repetição visível).
- Rua: asfalto, **ciclovia vermelha**, faixas, calçadas e meios-fios, drenagem, postes, **cabos elétricos aéreos**, luminárias, placas, quiosques de praia, coqueiros e vegetação tropical, carros estacionados, areia, mar animado, skyline ao fundo.

## 6. Qualidade visual
PBR com normal/roughness, AO, sol direcional realista, iluminação ambiente (HDRI), sombras de contato, atmosfera, color grading natural, imperfeições de superfície, vegetação ao vento, oceano animado. Evitar: low-poly, materiais de desenho animado, saturação exagerada, luz chapada, fachadas repetidas, superfícies limpas demais, ruas vazias.
O quadro "FPS" do Black Rain e as imagens do Nano Banana (`references/nano-banana/`) são referência de **qualidade, atmosfera e imersão**, não de layout geográfico.

## 7. Duas variantes visuais sobre a MESMA estrutura geográfica e os MESMOS assets-base
1. **Modo normal** — Cabo Branco contemporâneo, luz tropical, prédios reconhecíveis, detalhes urbanos naturais. **Implemente primeiro.** Não deixe efeitos esconderem geometria/modelagem imprecisa.
2. **Modo apocalíptico (= o jogo de zumbis)** — mesma orla abandonada: fachadas deterioradas, carros abandonados e incendiados, entulho, sacos de areia/barreiras, vegetação tomando conta, tempestade noturna. O alvo visual deste modo são as imagens de `references/nano-banana/01..08` (farmácia/padaria/HOTEL CABO BRANCO em néon, calçadão em pedra portuguesa, ciclovia, quiosques, coqueiros, farol e falésia ao fundo, zumbis de roupa de praia: comum/corredor/tanque; fuzil VXR-30 AUTO com mira holográfica; HUD com WAVE, INFECTED, bússola, vida, munição 30/120, [R] RELOAD, NEXT WAVE IN N).

## 8. Gameplay (modo apocalíptico) e plataformas
- Ondas progressivas, 3 tipos de zumbi animados com IA de perseguição, 2+ armas (munição, recarga, recuo), pickups, game over/reinício, áudio (chuva, trovão, ondas, tiros, grunhidos).
- **Desktop:** alvo **60 fps a 1080p**, qualidade configurável. **Celular:** jogável na **horizontal**, **30 fps** por padrão (trocar para 60 por constante/preset), controles ajustáveis web e mobile (já existem; manter e adaptar). Deploy estático na Vercel (HTTPS).
- Sem violência gráfica extrema.

## 9. Arquitetura (Three.js + TypeScript + Vite, reaproveitando o que existe)
Módulos separados para: processamento de dados geográficos · projeção · geração do mapa · geração de prédios · gerenciador de assets · terreno e costa · oceano · vegetação · iluminação · variantes de ambiente · colisão · controlador do jogador · monitor de desempenho · combate/ondas/inimigos.
GLTF/GLB para assets reutilizáveis (Meshopt/KTX2 já em uso). Licenças compatíveis documentadas em `ASSETS.md`. **Reaproveite** o já feito (commits `ed202b7`..`3e4c7ce`: PBR, KTX2, animações, controles, áudio, ondas) e o WIP local não commitado (`src/actors.ts`, `src/assets.ts`, `src/effects.ts`, `src/navigation.ts` — hoje **não compila**: corrija primeiro). Substitua o cenário atual de rua europeia genérica pelo da orla real.

## 10. Desempenho
Instancing, LOD, frustum culling, partição espacial, texturas comprimidas, materiais compartilhados, colisão eficiente, sombras controladas, vegetação por distância, cache de assets, loading por etapas com progresso. **Meça** FPS (desktop 1080p e emulação mobile 844×390) por preset e registre os números reais; não afirme sem medir.

## 11. Fases (valide cada uma antes da seguinte; registre em STATUS.md)
1. Dados geográficos e limites do mapa.
2. Traçado de ruas, terreno e footprints exatos.
3. Landmarks/edifícios reconhecíveis em detalhe.
4. Materiais, vegetação, praia e oceano.
5. Iluminação e realismo ambiental (modo normal).
6. Navegação em 1ª pessoa e colisão.
7. Variante apocalíptica + gameplay de zumbis com o visual do Nano Banana.
8. Testes no navegador, comparação por screenshot e otimização.

## 12. Validação (obrigatória; "compila" não é "pronto")
Rode no navegador real (Playwright/Chrome). Capture telas de posições equivalentes às **fotos de rua** (quando existirem) e aos quadros de referência; salve **comparações lado a lado em `docs/compare/`** (ref × ours) para: alinhamento de ruas, proporção de prédios, detalhes arquitetônicos, calçada/ciclovia, visibilidade de landmarks, distribuição de vegetação, qualidade de luz, reconhecibilidade geral e desempenho. Itere até as diferenças serem pequenas. Seja honesto: pior/igual/melhor que cada referência.

## 13. Entregáveis
Ambiente 3D funcional no navegador · scripts reprodutíveis de extração · dados locais · assets organizados · controles de 1ª pessoa · qualidade gráfica configurável · instruções de execução local (README) · screenshots de comparação · medições de desempenho · `docs/GEO-APPROXIMATIONS.md` com aproximações e limitações · `ASSETS.md` com licenças.

## 14. Regras
Código em inglês; comentários/README em pt-BR. Commits pequenos (inglês, convencionais) em `main`, **sem push** (o Hermes faz). `.gitignore` sem `.env`, `node_modules`, `dist`. Pasta: esta; não altere `../zombies`. Pesquise na web quando precisar. Não declare pronto sem comparação visual que justifique.

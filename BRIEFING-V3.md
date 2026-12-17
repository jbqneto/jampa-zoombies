# BRIEFING V3 — Direção visual guiada pelas referências do José

O José gerou referências no Nano Banana com base no Black Rain e no mapa real. Elas estão em `references/` e **passam a ser o alvo visual oficial**. Este briefing complementa o `BRIEFING-V2.md` (gameplay, mobile, 30→60 fps, processo, licenças): onde houver conflito de visual, **vale este arquivo**.

## Arquivos (veja TODOS, um por um, antes de codar)
`references/nano-banana/`
- `01-hero-fps.jpg` — **alvo principal**: Av. Cabo Branco à noite com tempestade. Prédios com varandas e letreiros FARMÁCIA / PADARIA / "HOTEL CABO BRANCO" em néon à esquerda; rua molhada com carros em chamas, sacos de areia, barreiras de concreto; palmeiras, quiosque com telhado de cerâmica e guarda-sol de palha com mesa e cadeiras à direita; mar, falésia e **farol** ao fundo; postes com luz quente; zumbis em grupo no meio da rua; fuzil com mira holográfica (VXR-30 AUTO) e luvas; HUD: WAVE 01, 14 INFECTED, bússola no topo, vida 100, munição 30/120.
- `02-promenade-kiosks.jpg` — calçadão em **pedra portuguesa ondulada**, ciclovia vermelha, quiosques de palha destruídos, cadeiras de plástico, caixotes, carro em chamas, palmeiras vergando.
- `03-zombies-sheet.jpg` — 3 tipos: comum (camiseta rasgada + bermuda + chinelo), corredor (regata, postura curvada), tanque (musculoso, bermuda vermelha rasgada, colete amarelo).
- `04-weapons-fps.jpg`, `05-props-sheet.jpg`, `06-vista-cliff-beach.jpg`, `07-hud-ui.jpg`, `08-zombie-closeup.jpg`.
`references/ref-black-rain-*.jpg` — quadros do jogo original (qualidade de render, HUD, "NEXT WAVE IN 5", arma, chuva).
`references/ref-map-cabo-branco.jpg` — mapa real (use com `src/map.ts`/OSM para a geometria).

## O que muda em relação à V2
1. **Cenário = o da imagem 01/02**, não uma rua europeia: Av. Cabo Branco com prédios de varanda, comércio local (farmácia, padaria, hotel), calçadão em pedra portuguesa, ciclovia, quiosques de palha, coqueiros, mar à direita, farol e falésia ao fundo. Reproduza **composição, paleta e iluminação** dessas imagens (frio azul-petróleo + laranja de fogo, rua molhada com reflexos, névoa).
2. **Zumbis = folha 03** (roupas de praia, 3 silhuetas distintas). Se o modelo CC0 atual (Male City Zombie) não servir, **retexturize/ajuste** (camisetas rasgadas, bermudas, chinelos, cores) e crie variantes comum/corredor/tanque com escala e cor distintas. Pode usar as imagens como referência para texturas pintadas à mão/procedurais.
3. **Arma e HUD = imagens 04 e 07 + frames do Black Rain**: fuzil com mira holográfica, luvas, bússola no topo, vida/barras, munição "30 / 120", rótulo da arma, "[R] RELOAD", "NEXT WAVE IN N", contador de infectados.
4. **Props = folha 05**: carros queimados, barreiras de concreto, sacos de areia, cadeiras/mesas de plástico, caixotes, cones, placas em português, quiosque de palha.
5. **Aviso:** as imagens são **concept art de direção**. Use-as como alvo de **composição, estilo e atmosfera**, não como textura direta do jogo (mantenha licenças/ASSETS.md; registre que as imagens de referência são geradas pelo José por IA para guiar a direção visual).

## Loop de qualidade (obrigatório, como na V2, mas agora contra as nossas referências)
- Posicione a câmera do jogo de modo a reproduzir `01-hero-fps` e `02-promenade-kiosks` e salve comparações lado a lado em `docs/compare/` (`ref-01` x `ours-01`). Liste as diferenças (céu/nuvens, chuva, reflexos, densidade de props, fogo, escala dos prédios, letreiros, farol, zumbis) e corrija. Repita até a diferença ser pequena.
- Depois de 01 e 02, faça a mesma para 06 (vista com farol/falésia) e 08 (zumbi de perto).
- Reaproveite do trabalho já feito (commits `ed202b7`…`3e4c7ce`): PBR, texturas KTX2, animações, controles, áudio. Troque o **cenário** (hoje é de rua europeia genérica) pela orla.

## Prioridades
1. Cenário da orla (prédios com letreiros, calçadão, quiosques, palmeiras, mar, farol) com a iluminação de tempestade.
2. Zumbis com a cara da folha 03 (3 tipos).
3. Arma/HUD fiéis.
4. Ondas, áudio, mobile, performance (30 fps; preset para 60).
5. Só então polimento extra.

## Entrega
Siga os entregáveis do BRIEFING-V2 (README, STATUS, ASSETS, commits pequenos **sem push**, testes, FPS por preset). Reporte com comparações visuais honestas (pior/igual/melhor que cada referência).

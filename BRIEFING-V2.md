# BRIEFING V2 — Jogo de zumbis na orla de Cabo Branco (substitui o objetivo da V1)

## O que deu errado na V1
O José avaliou a V1 como "terrivelmente ruim". Era um passeio de exploração (coleta de estrelas) com visual básico/low-poly. **Isso não é o que ele quer.** Não reaproveite o visual nem o gameplay da V1 por inércia; reaproveite só o que serve (controles web+mobile, estrutura Vite/TS, dados do OSM, testes).

## O que o José quer (requisitos duros)
1. **Um jogo de ZUMBIS (FPS de sobrevivência em ondas)** ambientado na **orla de Cabo Branco, João Pessoa (PB)**. Combate de verdade: armas, munição, recarga, vida, inimigos que perseguem e causam dano, ondas progressivas, game over/vitória.
2. **Qualidade gráfica no nível do jogo de referência "Black Rain"** (feito com IA em ~50 min, 80 modelos 3D). Não é "bonitinho": é cinematográfico, com iluminação dramática, profundidade, props densos, fogo, fumaça, névoa, reflexos.
3. Roda no **navegador**, **30 fps na V2** mas **fácil de ir para 60** (constante/preset), **jogável no celular em landscape**, **controles ajustáveis web e mobile** (manter o que já existe na V1 e adaptar ao combate: mirar, atirar, recarregar, correr, pular/agachar opcional, trocar arma).
4. Hospedado depois na Vercel (build estático Vite; sem backend).

## Referência visual (ESTUDE ANTES DE CODAR — um frame por vez)
- `../zombies/reference/frames/*.jpg` (334, 340, 346, 352, 358, 364, 370, 376, 382) e `../zombies/reference/contact-sheet.jpg`.
- `../zombies/ANALISE-REFERENCIA-BLACK-RAIN.md` (leia também a seção "Correções").
- Vídeo completo p/ extrair mais quadros se quiser: `../zombies/reference/source.mp4` (gameplay em 5:34–6:32). Use `ffmpeg` para extrair quadros extras (ex.: a cada 1 s) e estude detalhes (muzzle flash, impacto, mãos/arma, zumbi de perto, chuva, poças).
- Elementos a igualar ou superar: rua noturna, **chuva** e chão molhado com reflexos, **carros e destroços em chamas** (luz laranja dinâmica), fumaça, **névoa volumétrica**, contraste quente/frio, letreiros/néons, barricadas, **zumbis legíveis em silhueta**, arma em 1ª pessoa com mãos, HUD (logo, WAVE, contador de infectados, vida, munição, arma, "[R] RELOAD", "NEXT WAVE IN N").
- **Faça tudo com identidade própria** (não copie nome/logo/arte do Black Rain). Título sugerido: "JAMPA Z" ou similar — pode propor outro.

## Cenário (Cabo Branco, João Pessoa)
- Av. Cabo Branco junto à praia: areia e mar a leste, calçadão, ciclovia, quiosques, coqueiros, prédios altos de frente para o mar, falésia/farol ao fundo, hotel (Hit Cabo Branco), Padaria Cabo Branco, 60 Sabores Artesanal, Tropical Bar, Jardim Cabo Branco; transversais Av. Maria Elizabeth, Sr. Odilon Coutinho, Buarque, Belli.
- Link: https://maps.app.goo.gl/fiRujpXKrZJd7Uv77. Dados reais via OpenStreetMap (você já extraiu na V1; reuse `src/map.ts`). Não extrair texturas/modelos do Google Maps/Street View.
- **Hora/clima:** noite chuvosa (ou crepúsculo com tempestade) com apocalipse zumbi: carros abandonados e incendiados, barricadas, quiosques destruídos, luzes piscando, postes, placas, lixo, sacos de areia, corpos/manchas (sem gore explícito exagerado — estilo "T"/violência de videogame, sem mutilação gráfica).
- Mapa jogável: um trecho com ruas/calçadão e **zonas de combate com cobertura e linhas de visão**, não um corredor vazio. Ao redor, dá para ver o mar e prédios (profundidade).

## Gameplay mínimo da V2
- Ondas (WAVE 1..N) com dificuldade crescente; contador de infectados; intervalo entre ondas ("NEXT WAVE IN N").
- Pelo menos **2 armas** (pistola + espingarda ou rifle), munição limitada, recarga, recuo, spread, feedback de acerto (marcador, partículas, som).
- **Pelo menos 3 tipos de zumbi** (comum, corredor, tanque) com animação (andar, correr, atacar, morrer), IA de perseguição com navegação simples (evitar obstáculos), spawn fora da visão.
- Pickups (munição, vida), pontuação, tela de game over/reiniciar. Dificuldade ajustável.
- Áudio: chuva, trovão, ondas ao fundo, passos, tiros, grunhidos (síntese Web Audio ou arquivos livres com licença registrada).

## Como alcançar a qualidade visual (você decide a stack, mas isto é o mínimo)
- **Modelos glTF reais com PBR**: nada de caixas coloridas. Fontes: CC0/livres (Quaternius, Kenney, Poly Pizza, Sketchfab CC0/CC-BY, ambientCG/Poly Haven para texturas/HDRI) **ou** geração por IA 3D (Meshy, Tripo, Hunyuan3D, etc., se você conseguir acesso via API/CLI) **ou** modelagem procedural avançada. Registre origem e licença de TODO asset em `ASSETS.md`.
- **Zumbis e arma com esqueleto/animação** (Mixamo exige login; prefira assets livres com animação ou animação procedural convincente).
- Iluminação: HDRI/céu noturno com tempestade, luzes dinâmicas (fogo, postes, néon), sombras de boa qualidade, **SSAO/GTAO, bloom, tone mapping, color grading, vinheta, grão leve, motion blur opcional, névoa/volumetria**, chuva em partículas, respingos, reflexos/poças (screen-space reflections ou planar/cubemap), chão molhado com roughness variável, decals.
- Partículas: fumaça, fogo, faíscas, muzzle flash, sangue estilizado (cor escura, discreto), poeira de impacto.
- Pós-processamento e qualidade em **presets (baixo/médio/alto)**; no mobile, preset baixo/médio deve **parecer bom** (não só "menos coisa"): use baked lighting, LOD, instancing, texturas comprimidas (KTX2/Basis), draco/meshopt, atlas, culling.
- Orçamento: alvo 30 fps no celular médio (preset médio), 60 fps no desktop com GPU (preset alto). Medir e documentar.

## Processo (modo persistente, com autocrítica visual)
1. **Pesquise na web** o que for necessário (técnicas de render no Three.js, assets livres, melhores práticas mobile WebGL, pós-processamento, volumetria barata, chuva, SSR).
2. Faça um **plano curto** em `STATUS.md` e comece por um **vertical slice**: UMA rua noturna chuvosa com carro em chamas, 1 zumbi animado, arma em 1ª pessoa, HUD completo.
3. **Loop de qualidade obrigatório:** tire screenshots (Playwright) em posições equivalentes aos frames de referência, **compare lado a lado com os frames de `../zombies/reference/frames/`** e liste as diferenças; corrija; repita até a cena ficar à altura. Salve as comparações em `docs/compare/` (ex.: `ref-358.jpg` x `ours-358.jpg`). Seja crítico: se está pior que a referência, diga e melhore.
4. Só depois do vertical slice aprovado por você mesmo na comparação, expanda para o trecho completo, ondas, tipos de zumbi, armas, áudio, mobile.
5. Teste: `npm run lint`, `npm run build`, teste automatizado de jogo (Playwright) cobrindo entrar na partida, atirar, matar zumbi, avançar onda, morrer/reiniciar, desktop e toque 844×390; meça FPS por preset.
6. Faça **commits pequenos e frequentes** (mensagens em inglês, convencionais) em `main`. **NÃO dê push** — o Hermes (ponte) faz o push. Mantenha `.gitignore` correto (sem `.env`, `node_modules`, `dist`).
7. Mantenha `README.md` (como rodar, mudar 30→60 fps, testar no celular), `STATUS.md` (pronto/falta/decisões) e `ASSETS.md` (licenças) atualizados.
8. Pare só quando a V2 estiver realmente à altura, e reporte: como testar, onde estão as comparações com a referência, FPS medidos, limitações honestas (o que não conseguiu testar, ex.: iOS). Não declare "pronto" se a comparação visual com a referência ainda mostrar diferença grande — nesse caso continue iterando (você tem tempo; o José prefere qualidade a pressa).

## Regras
- Código em inglês; comentários/README em pt-BR. Pasta: esta (`games/orla-cabo-branco`). Não altere `../zombies` nem outros projetos.
- Sem violência gráfica extrema; estilo de jogo de zumbi comercial (sem mutilação explícita, sem gore realista).
- O José roda no celular via Vercel (HTTPS) e no desktop; priorize que o **primeiro carregamento seja leve** (tela de loading com progresso, assets comprimidos, carregamento por etapas).

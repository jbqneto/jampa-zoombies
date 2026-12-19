# Origem dos recursos de JAMPA Z

- Eixo e agrupamentos de quiosques em src/map.ts derivados do [OpenStreetMap](https://www.openstreetmap.org/copyright), © colaboradores do OpenStreetMap, ODbL 1.0. [Recorte](https://api.openstreetmap.org/api/0.6/map.json?bbox=-34.825,-7.142,-34.81,-7.12).
- Barlow e Barlow Condensed, The Barlow Project Authors, SIL OFL 1.1 via Fontsource. Licenças em public/. Three.js sob MIT.
- Frames do [vídeo de referência](https://youtu.be/oIRWJEFXhuo?t=334) fornecidos para análise local. As comparações com esses frames ficam fora do Git e do jogo. Nenhuma arte, malha ou textura da referência é usada na cena.

## Recursos do trecho de combate

Os arquivos são servidos localmente. WebP para atlas e texturas nos GLB, Meshopt nas malhas e animações, KTX2 ETC1S com mipmaps para superfícies repetidas. Transcodificador Basis Universal incluído a partir de Three.js em public/basis, Apache 2.0.

### Domínio público [CC0](https://creativecommons.org/publicdomain/zero/1.0/)

- Poly Haven via [API](https://api.polyhaven.com/). Ambiente [Approaching Storm](https://polyhaven.com/a/approaching_storm) HDR 1K. Texturas [Worn Asphalt](https://polyhaven.com/a/worn_asphalt), [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004), [Concrete Debris](https://polyhaven.com/a/concrete_debris) e [Rusty Metal 04](https://polyhaven.com/a/rusty_metal_04) convertidas com Basis Universal.
- GLB a partir de glTF Poly Haven 1K, simplificados e recodificados em 512 px com glTF Transform. [Barrel 03](https://polyhaven.com/a/barrel_03), [Concrete Road Barrier 02](https://polyhaven.com/a/concrete_road_barrier_02), [Old Military Crate](https://polyhaven.com/a/old_military_crate), [Old Tyre](https://polyhaven.com/a/old_tyre), [Street Lamp 01](https://polyhaven.com/a/street_lamp_01), [Trashbag](https://polyhaven.com/a/trashbag), [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01).
- [Male City Zombie](https://opengameart.org/node/111870), OpenGameArt. [Versão CC0 com rig e animações](https://github.com/zees-games/game-zombie-zone#credits) de Zee's Games, recompactada como city.glb.
- [Unity Labs Paris](https://unity.com/blog/engine-platform/free-vfx-image-sequences-flipbooks), Thomas Iche, Flame03 e WispySmoke02. [Conversões WebP](https://github.com/cktang88/3d-fps/tree/main/public/assets/ambience/vfx).

### Modelos de primeira pessoa [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

[Versão glTF adaptada por cktang88](https://github.com/cktang88/3d-fps#credits), reposicionada com rig, oclusão pré-calculada e texturas recodificadas. Enquadramento e animação em tempo de execução próprios.

- [Fps arms](https://sketchfab.com/3d-models/fps-arms-9452ce4cddde4110a4fd73e555a8e412) de bumstrum (DJMaesen) e base de pose [FPS AK-74m animations](https://sketchfab.com/3d-models/fps-ak-74m-animations-94be8385c402474cacd39bc096c6ca14) de ccransh.
- [M4A1](https://sketchfab.com/3d-models/m4a1-40d8ef818c7549a896371cbb1f64fec6) de Firewarden, m4a1.glb.

A animação do infectado usa o rig e os clipes CC0 do [Zombie Apocalypse Kit de Quaternius](https://quaternius.com/packs/zombieapocalypsekit.html) na adaptação citada acima. arms_basecolor.webp e arms_normal.webp pertencem aos braços já creditados. Veículos, arquitetura, coqueiros, mira, névoa, chuva e demais elementos gerados em código são originais deste projeto.
- [SIG Sauer P226](https://sketchfab.com/3d-models/sig-sauer-p226-e3d4f1ab22f342f4a0891743353c114c) de Alexcanot com [FPS pistol animations](https://sketchfab.com/3d-models/fps-pistol-animations-0d7a343dcb6f401197a73c91aee93f6d) de ccransh, p226.glb, CC BY 4.0, mesma conversão de cktang88.
- runner.webp e tank.webp, versões 2 e 4 do albedo de Male City Zombie acima, CC0, reduzidas a 768 px. Áudio gerado localmente com Web Audio.

## V4
O recorte anterior foi substituído por [OpenStreetMap, API map.json](https://api.openstreetmap.org/api/0.6/map.json?bbox=-34.829,-7.130,-34.820,-7.120), © colaboradores do OpenStreetMap. Bruto e banco derivado distribuídos sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Referências de análise fornecidas por José, sem uso como textura. Nano Banana 01–08 geradas por IA para direção visual. [Orla de Tambaú e Cabo Branco](https://commons.wikimedia.org/wiki/File:Orla_de_Tambaú-Cabo_Branco,_João_Pessoa_(PB).jpg) de Rosanetur sob [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) e [Orla de João Pessoa](https://commons.wikimedia.org/wiki/File:Orla_de_joao_pessoa.JPG) de Ziq em domínio público. Comparações redimensionadas e justapostas. Mapa fornecido e capturas do vídeo apenas para comparação local.

Ambiente diurno [Kloofendal 38d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) HDR 1K e [Coast Sand 01](https://polyhaven.com/a/coast_sand_01) em KTX2, Poly Haven CC0.

[Covered Car](https://polyhaven.com/a/covered_car), [Fern 02](https://polyhaven.com/a/fern_02) e [Planter Box 01](https://polyhaven.com/a/planter_box_01), Poly Haven CC0. Convertidos de glTF 1K para GLB com Meshopt e WebP 512 px. A direção angular da luz do farol e os créditos de pesquisa estão em [GEO-APPROXIMATIONS](docs/GEO-APPROXIMATIONS.md).

[meshoptimizer](https://github.com/zeux/meshoptimizer), MIT, também usado na inicialização para recalcular índices dos modelos distantes. O material e os vértices vêm dos GLBs creditados acima.

Os cabelos em src/hair.ts, as estampas e os ajustes de volume são procedurais e usam o esqueleto do Male City Zombie já creditado. Espuma, areia molhada e reflexos são calculados em shaders. Não foram extraídos personagens, sons ou materiais de Black Rain.

Os novos toldos, equipamentos de cobertura, ônibus, motos, orelhões, peças do figurino, máscaras de rachaduras e pegadas, campo de densidade das nuvens e iluminação difusa são gerados pelo projeto. A viseira, a trança articulada e as variações de proporções usam o rig já creditado. Os letreiros de contexto não reproduzem logotipos comerciais.

O estudo do Hit usa geometria própria em `src/hit.ts`. A [perspectiva frontal da Dimensional](https://dimensionalconstrucoes.com.br/wp-content/uploads/2024/05/V.01_HIT-CABO-BRANCO_FACHADA-FRONTAL_VISTA_01-scaled.jpg) serviu apenas à comparação visual local. A [lista da 60 Sabores](https://www.sorveteria60sabores.com.br/lojas) forneceu a localização da unidade. Nenhuma imagem dessas páginas integra o jogo.

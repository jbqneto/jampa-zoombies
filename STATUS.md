# Cabo Branco · V4 em andamento

A V4 substitui as direções anteriores. Código na main, sem push. O trecho fictício da V2 fica apenas como estudo de luz. Não há fotos em references/photos nem correspondência OSM para Gilvan Cabeleireiros.

## Preparação
Corrigidos o nome duplicado do antebraço e as chamadas ao animador e à arma. Build aprovado em 6792770. O WIP continha áudio, rigs, entradas e navegação. O ciclo de ondas ainda precisa ser implementado.

Estudados BRIEFING-V2, V3, V4, REAL-REFERENCES, OSM-SUMMARY, o mapa, as duas fotos Commons, os quatro arquivos Black Rain e as oito imagens de direção. O mapa e as fotos reais têm prioridade sobre a posição artística do farol e a largura da praia.

## Fases
1. Dados e limites verificados. O bruto fornecido gerou 497 footprints, 138 vias e 479 nós com tags. docs/compare/pair-plan.jpg confirma ordem das ruas, curva, alinhamento de Buarque e grupos de quiosques. A imagem do celular tem perspectiva e rótulos deslocados. Usar nós compartilhados, não centroides das vias.
2. Planta 3D verificada com tests/geo.mjs grid block. Os 497 polígonos foram extrudados da base projetada. pair-grid.jpg confirma a sequência dos cruzamentos. volumes em pair-block.jpg são preliminares. A iluminação está escura e as fachadas ainda são lisas.
3. Verificadas pair-tororo, pair-bakery, pair-block e pair-avenue. As lajes, caixilhos e telhados estão em escala, mas ainda faltam detalhes de rua. Referências Commons não permitem confirmar fachadas exatas. Gilvan está sem posição, com função substituta. 
4. pair-promenade e pair-seafront mostram a faixa de coqueiros, pavimento, areia e espuma. Troquei os arbustos esféricos por tufos com folhas. Largura da areia segue a linha OSM, sem simular maré. Falta contraste de céu e água.
5. Sol, HDRI, sombras, fiação, travessias e estacionamento comparados em pair-block, pair-avenue e pair-promenade. A segunda passagem melhorou a cor do céu e a vegetação. Faltam o skyline distante e a variedade de superfícies da foto.
6. tests/walk.mjs em Chrome passou. D esbarrou na fileira estacionada, W deslizou ao longo dela. pair-walk mostra o enquadramento a 1,65 m. Grade de 0,5 m sobre plantas e obstáculos, volumes simplificados, sem interiores.
7. A mesma base recebe tempestade, reflexos, incêndios e combate. tests/play.mjs passou no desktop e em 844×390 com troca, tiro, recarga, mira, cinco eliminações, avanço, morte e reinício. pair-hud e pair-touch revelaram radar esticado por CSS. Restringi o estilo ao canvas da cena. Revalidar na fase 8.
8. Pendente — comparações finais, desempenho e validação.

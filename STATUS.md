# Cabo Branco · V4 em andamento

A V4 substitui as direções anteriores. Código na main, sem push. O trecho fictício da V2 fica apenas como estudo de luz. Não há fotos em references/photos nem correspondência OSM para Gilvan Cabeleireiros.

## Preparação
Corrigidos o nome duplicado do antebraço e as chamadas ao animador e à arma. Build aprovado em 6792770. O WIP continha áudio, rigs, entradas e navegação. O ciclo completo foi implementado na fase 7.

Estudados BRIEFING-V2, V3, V4, REAL-REFERENCES, OSM-SUMMARY, o mapa, as duas fotos Commons, os quatro arquivos Black Rain e as oito imagens de direção. O mapa e as fotos reais têm prioridade sobre a posição artística do farol e a largura da praia.

## Fases
1. Dados e limites verificados. O bruto fornecido gerou 497 footprints, 138 vias e 479 nós com tags. docs/compare/pair-plan.jpg confirma ordem das ruas, curva, alinhamento de Buarque e grupos de quiosques. A imagem do celular tem perspectiva e rótulos deslocados. Usar nós compartilhados, não centroides das vias.
2. Planta 3D verificada com tests/geo.mjs grid block. As 497 plantas vieram da base projetada. Os quiosques foram depois substituídos por plataformas orientadas. pair-grid.jpg confirma a sequência dos cruzamentos. volumes em pair-block.jpg são preliminares. A iluminação está escura e as fachadas ainda são lisas.
3. Verificadas pair-tororo, pair-bakery, pair-block e pair-avenue. As lajes, caixilhos e telhados estão em escala, mas ainda faltam detalhes de rua. Referências Commons não permitem confirmar fachadas exatas. Gilvan está sem posição, com função substituta. 
4. pair-promenade e pair-seafront mostram a faixa de coqueiros, pavimento, areia e espuma. Troquei os arbustos esféricos por tufos com folhas. Largura da areia segue a linha OSM, sem simular maré. Falta contraste de céu e água.
5. Sol, HDRI, sombras, fiação, travessias e estacionamento comparados em pair-block, pair-avenue e pair-promenade. A segunda passagem melhorou a cor do céu e a vegetação. Faltam o skyline distante e a variedade de superfícies da foto.
6. tests/walk.mjs em Chrome passou. D esbarrou na fileira estacionada, W deslizou ao longo dela. pair-walk mostra o enquadramento a 1,65 m. Grade de 0,5 m sobre plantas e obstáculos, volumes simplificados, sem interiores.
7. A mesma base recebe tempestade, reflexos, incêndios e combate. tests/play.mjs passou no desktop e em 844×390 com troca, tiro, recarga, mira, cinco eliminações, avanço, morte e reinício. pair-hud e pair-touch revelaram radar esticado por CSS. Restringi o estilo ao canvas da cena. Revalidado na fase 8.
8. Testes e otimização em andamento. Galeria local em `docs/compare/index.html`. Chrome passou por desktop, 844 × 390 e bloqueio em retrato. O radar foi redimensionado para cada plataforma. No ensaio de vitória, a primeira execução parou em 18 eliminações enquanto outro navegador estava ativo. Não há diagnóstico conclusivo desse ensaio. Uma repetição isolada com instrumentação confirmou 24 eliminações, vitória e 3.250 pontos no recruta. Nova execução isolada e muda venceu com 3.550 pontos após uma tentativa que perdeu o estado da partida na terceira onda. O pacote Vite abriu os dois modos e disparou sem acessar a rede externa. O build passou sem alerta de tamanho após o fracionamento.

## Fase 8 · rodadas visuais

1. **Fachadas e quadra · pior**. As vistas locais `docs/compare/pair-block.jpg`, `pair-odilon.jpg`, `pair-bakery.jpg`, `pair-hero.jpg`, `pair-boardwalk.jpg` e `pair-shops.jpg` mostram os recuos com terraços, marquise da padaria, variação de esquadrias e guarda-corpos, venezianas, caixas d’água e equipamentos no topo. Na tempestade há fissuras, escorrimento, mofo e a tenda de socorro. A primeira cobertura ocultou a placa da padaria e foi deslocada. A malha das janelas ainda se repete, os recuos permanecem mais vazios e a sujeira tem pouca leitura de longe. As fotos de rua seguem ausentes.

2. **Horizonte · pior**. As torres OSM de 33 a 36 pavimentos aparecem atrás das quadras em `docs/compare/pair-skyline.jpg`. Nuvens amostradas em volume, relâmpago, mar mais escuro e fases de onda desencontradas em `pair-block.jpg`, `pair-seafront.jpg`, `pair-horizon.jpg` e `pair-coast.jpg`. Reduzi faixas visíveis na primeira versão do céu. A costa ainda parece regular e o farol mantém tamanho angular muito menor que na arte.

3. **Luz e atmosfera · pior**. `docs/compare/pair-hero.jpg`, `pair-boardwalk.jpg`, `pair-shops.jpg`, `pair-hotel.jpg`, `pair-checkpoint.jpg` e `pair-avenueNight.jpg` mostram os reflexos coloridos, chuva em dois planos, iluminação no quiosque e néon no hotel. O mapa de luz difusa é uma aproximação que pode atravessar paredes. Faltam profundidade na névoa e variação nos materiais. As comparações 358 e 382 usam as capturas de partida e intervalo.

4. **Infectados · pior**. As vistas de inspeção `docs/compare/pair-trio.jpg` e `pair-face.jpg` agora isolam o elenco sem a arma. Variei mandíbula, tons, estampas e proporções dos ossos. O corredor ganhou viseira e cabelo articulado, o tanque teve a escala do pescoço corrigida após inspeção. Ataque em corrida, impacto e velocidade de queda variam. Ainda compartilham a malha e o esqueleto base. A pele de perto e as expressões ficam abaixo de Nano 03 e 08.

5. **Veículos e objetos · pior**. `docs/compare/pair-transit.jpg`, `pair-stop.jpg`, `pair-moto.jpg`, `pair-rollover.jpg` e `pair-props.jpg` mostram ônibus, moto, carro capotado e danos no mesmo trecho. Foram incluídos orelhões e detalhes nas duas extremidades do ônibus. Ainda há um perfil dominante de automóvel, materiais planos e distribuição repetitiva de barreiras.

6. **Vegetação e praia · pior**. As vistas `docs/compare/pair-block.jpg`, `pair-promenade.jpg`, `pair-sand.jpg`, `pair-seafront.jpg` e `pair-coast.jpg` mostram alturas e copas mais variadas, anéis no tronco, novos grupos de coqueiros, areia marcada e espuma que se desfaz em camadas. As pegadas são discretas e as folhas ainda aparecem agrupadas em leques repetidos.

7. **HUD · igual nas informações principais, pior no acabamento**. `docs/compare/pair-hud.jpg`, `pair-touch.jpg`, `pair-interval.jpg` e `pair-pistol.jpg` mostram as faixas de vida, alerta de munição, contagem e bússola. Radar com ruas OSM no canto inferior direito do desktop e circular acima dos controles de toque. Combate, recarga, transição, derrota e reinício passaram nas duas janelas. O radar ainda simplifica a quadra e a prancha tem mais ícones.

8. **Desempenho e robustez**. O maior arquivo JavaScript passou de 1.128,33 para 351,76 kB minificado. A planta de 232,64 kB é um JSON estático local. Código dos atores e combate carregado sob demanda. Texturas de superfície em KTX2, sem carregar o mapa de entulho que não era usado. Limites da pose inicial são reaproveitados e a câmera descarta infectados fora de vista. Ver medições abaixo.

**Repetição da onda 3**. Congelei as matrizes dos distritos estáticos e simplifiquei as malhas só no reflexo. De 55,2 para 59,8 fps em uma partida no desktop, 30 em emulação. Máximo de 33,4 ms em ambos. `pair-hero.jpg`, `pair-boardwalk.jpg` e `pair-shops.jpg` preservam reflexos e silhuetas, ainda piores em textura e luz indireta. A média não garante estabilidade em outras partidas.

9. **Evidência geográfica**. O bruto local e os testes de escala permanecem válidos. `references/photos/` continua sem fotos de rua. Gilvan segue sem fachada e sem coordenadas atribuídas.

## Revisão da orla

- **Hit · pior**. A [perspectiva da Dimensional](https://dimensionalconstrucoes.com.br/imovel/hit-cabo-branco/) está à esquerda em `docs/compare/pair-hit-project.jpg`, comparação local suplementar. A primeira captura deixou um poste em frente à entrada. Reposicionei a câmera e ajustei jardineiras, portão e luz das cortinas. `pair-hit.jpg` e `pair-hotel.jpg` mostram os níveis de varanda, grelha superior e cobertura parcial. A planta antiga marcada como ruína resulta em frente estreita e a luz ainda é escura. A perspectiva não comprova a obra executada.

- **Buarque · posição melhor, arquitetura ainda pior**. A [rede 60 Sabores](https://www.sorveteria60sabores.com.br/lojas) indica Buarque, 62 e coordenadas cerca de 80 m a leste da hipótese anterior. Em `pair-sabores.jpg` o letreiro agora está legível junto à esquina e a galeria inclui Musta Chefe. `pair-hero.jpg` mostra os sinais ao fundo. Divisões de loja e materiais ainda estimados.
- **Teste completo em c867b60**. Galeria com 53 pares sem falhas, produção sem rede externa, controles, pausa e multitoque aprovados. Nova partida com 24 eliminações por janela, 55,3 fps no desktop e 30 na emulação durante a onda 3. O alvo de 60 estáveis segue aberto.

- **Odilon · pior**. `pair-odilon.jpg`, `pair-bakery.jpg` e `pair-shops.jpg` mostram os passeios ocupados e os cabos em frente à padaria. Mantive vidros distantes na névoa e reduzi sua densidade em `pair-hero.jpg`, `pair-hotel.jpg` e `pair-boardwalk.jpg`. O fundo da Odilon ainda perde contraste e os canteiros são regulares demais.
- **Piso molhado · pior**. Em `pair-boardwalk.jpg` aparecem reflexos das luminárias sobre o mosaico e variação do brilho nas poças. Comparei também `pair-hero.jpg`, `pair-shops.jpg`, `pair-hotel.jpg` e `pair-checkpoint.jpg`. A cor do piso segue mais quente que Nano 02 e o fogo próximo encobre parte da fachada.

- A planta original contém a ciclovia bidirecional 241937190. A faixa visível foi ajustada em média 0,79 m para evitar as vagas. Odilon recebeu três faixas de trânsito e a ciclofaixa à direita. O jogo usa o mesmo traçado, com destroços e reflexos adicionais na esquina da padaria.
- As vistas locais sabores, jardim e hit revelaram placas encobertas pelas quadras vizinhas. Reorientei as entradas estimadas para Buarque, Maria Elizabeth e Belli e recapturei as três. Há leitura dos nomes, mas a semelhança das fachadas continua sem comprovação fotográfica. Gilvan permanece sem endereço.
- O teste de entrada passou com tecla remapeada, persistência após recarga, pausa e dois toques simultâneos para andar e olhar. Os testes locais agora usam um lançador comum de Chrome com áudio mudo. As capturas e os resultados brutos são exclusivos da pasta local ignorada.

## Leitura das referências
A classificação compara o quadro completo. Os pares JPEG ficam em docs/compare no ambiente local e podem ser regenerados com npm run shot. A galeria local combina os originais fornecidos e as capturas sem duplicar referências no pacote.

| Referência | Comparação | Evidência |
|---|---|---|
| Mapa | Igual no traçado principal, pior nos pontos comerciais | plan, grid e odilon. Os cinco cruzamentos têm a mesma ordem. A geometria segue os nós OSM. POIs sem localização precisa permanecem incertos. |
| Commons Tambaú / Cabo Branco | Pior | block, promenade, avenue, walk, stop, bakery, tororo e tropical. As cores da ciclovia e do calçadão, o estacionamento e os coqueiros aproximam a leitura. Ainda há vazios nas quadras, poucos tipos de carro, telhados simples e fachadas repetidas. |
| Commons João Pessoa | Pior | seafront. A praia segue a linha real, mas as cristas têm ritmo regular demais. O horizonte é simplificado. |
| Nano 01 | Pior | hero. O enquadramento do fuzil, contraste quente/frio, reflexos, fumaça e chuva se aproximam. Fachadas e iluminação indireta mais simples. A praia não foi comprimida. |
| Nano 02 | Pior | boardwalk. Onda no piso e letreiro legíveis. A revisão acrescentou mesas e cadeiras tombadas. Desgaste e iluminação ainda inferiores. |
| Nano 03 | Pior | trio. Silhuetas com largura, altura, roupa e animação diferentes. O mesmo rosto e a base esquelética ainda se repetem. |
| Nano 04 | Pior | hud e pistol. VXR-30 com janela holográfica e mãos animadas. Secundária P226. A folha também exibe uma espingarda. |
| Nano 05 | Pior | props e stop. Barreiras, abrigo, fiação, entulho, pneus e sacos presentes. Faltam variedade de veículos e detalhes de ferrugem. |
| Nano 06 | Pior | coast. O farol é um ponto distante a sudeste. A falésia monumental do conceito não cabe nessa posição. Ondas e espuma menos detalhadas. |
| Nano 07 | Igual em informações básicas, pior em acabamento | hud, touch e interval. Há radar, bússola, vida segmentada, contagem, pontuação, troca e recarga. Composição e proporções diferem da prancha. |
| Nano 08 | Pior | face. Estampa procedural, pescoço inclinado e mechas presas ao rig. Pele, cabelo, expressão e umidade não chegam à referência. |
| Black Rain 358 | Pior | black-rain-358. Fogo e arma convincentes à distância, névoa e iluminação de fachadas mais simples. |
| Black Rain 382 | Pior | black-rain-382. Intervalo e silhuetas funcionam, rua mais aberta e menos luz rebatida. |
| Black Rain nextwave | Pior | black-rain-nextwave. Contagem real e HUD legível, menos profundidade no cenário. |
| Black Rain contact-sheet | Pior | black-rain-contact-sheet e frame-334 a frame-382. Menos diversidade de enquadramentos e menos variação de materiais. |

As câmeras face e trio usam o elenco do jogo posicionado para inspeção. As fotos Commons não mostram o salão nem servem para identificar vãos e materiais de cada estabelecimento. A avaliação não prova que um morador reconheceria o trecho. A meta visual segue aberta.

## Desempenho medido

Chrome, WebGL 2, AMD Radeon Renoir, ANGLE. Dados locais em `docs/compare/performance.json`. A tabela mostra fps em cerca de 3,6 segundos com câmera parada após aquecimento no início da exploração ou da primeira onda. Janela desktop 1920 × 1080 e toque emulado 844 × 390. As três resoluções no cabeçalho valem para o desktop. Na emulação todos os presets renderizam em 844 × 390.

| Modo | Baixa 940 × 529 | Média 1376 × 774 | Alta 1920 × 1080 |
|---|---:|---:|---:|
| Normal · desktop | 60 | 60 | 59,7 |
| Normal · emulação | 30 | 30 | 30,2 |
| Combate · desktop | 59,6 | 59,7 | 59,7 |
| Combate · emulação | 30 | 30 | 30 |

As rotas diurnas começam em pontos definidos, com corrida e giro de 360° em seis segundos. Na partida, comandos de entrada automatizados miram nos inimigos em dificuldade recruta. Foram 24 eliminações por execução. A taxa e os intervalos do combate abaixo consideram somente a terceira onda. P95 mede o intervalo abaixo do qual ficaram 95% dos quadros. O máximo mostra a pior pausa observada.

| Percurso | Desktop alta · fps / P95 / máx. em ms | Toque emulado baixa · fps / P95 / máx. em ms |
|---|---:|---:|
| Odilon | 59,9 / 16,7 / 26,9 | 30,1 / 33,4 / 33,4 |
| Buarque | 59,9 / 16,7 / 26,4 | 30 / 33,4 / 33,4 |
| Maria Elizabeth | 59,9 / 16,7 / 33,3 | 29,9 / 33,4 / 50 |
| Onda 3 | 55,3 / 33,3 / 50 | 30 / 33,4 / 33,4 |

Antes da otimização, a terceira onda marcou 53,8 fps no desktop, com máximo de 116,4 ms, e 29,9 fps em emulação, com máximo de 83,3 ms. A distribuição dos inimigos e os giros de mira mudam entre partidas. Os valores próximos de 60 e 30 têm pequenas oscilações pela janela de medição. O toque emulado usa a GPU do computador. Nenhum telefone físico foi medido.

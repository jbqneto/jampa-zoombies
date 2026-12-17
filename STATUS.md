# JAMPA Z · V2 em desenvolvimento

A V2 substitui a exploração da V1. Branch main, commits locais, sem push. Ainda sem aprovação visual.

1. Preparar materiais PBR e modelos licenciados. Montar uma quadra na chuva com arma, infectado, carro incendiado, fachadas e HUD.
2. Capturar o jogo em 1280 × 720, comparar em docs/compare, registrar e corrigir diferenças de iluminação, densidade, movimento e escala antes de ampliar o mapa.
3. Após aprovação do trecho, expandir para a orla e transversais do OSM, integrar três classes, armas, ondas, áudio e controles de toque.
4. Repetir comparações, exercitar os ciclos de jogo no navegador, medir cada preset, validar lint, build e servidor estático.

## Estudo da referência
Leitura da análise, incluindo correções, mosaico e inspeção individual dos nove frames. Extraídos também 32 quadros intermediários, um por segundo, para observar mira, recarga, impacto escuro curto, feedback de coleta e transições.

| Segundo | Critério de comparação |
|---|---|
|334|Perspectiva central, fogo a 28% da largura, inimigo a 39%, arma no terço inferior direito. Plano de fundo muito mais claro que as silhuetas.|
|340|Mesmo menu, chamas com núcleo amarelo e filamentos independentes. Reflexo quente interrompido por tampa de ferro.|
|346|Mesmo menu, chuva diagonal sob a luz, fumaça vertical, cabos recortados no céu.|
|352|Aproximação do fogo pela esquerda. Acerto e pontos breves. Cruz verde refletida e várias ameaças em profundidade.|
|358|Esquina mais fria, poste quebrado, ambulância entre barreiras, duas fogueiras distantes, recarga.|
|364|Rua transversal. Luzes de poste amareladas recortam fachadas. Fogo à direita e poça em primeiro plano.|
|370|Contracampo sombrio. Veículo pesado à esquerda, toldos, reflexo vermelho estreito atrás de barreira.|
|376|Carro muito perto, grade visível, vitrines com tábuas, laranja banha luva, parede e piso.|
|382|Intervalo. Eixo de fuga luminoso, barreiras e veículos em camadas, contador zerado e tempo para próxima onda.|

Câmera do apresentador, legenda e navegador são externos ao jogo. O cenário original usa néons locais e a orla no lugar da rua europeia.

## Trecho A · comparação 334
Primeiro render 3D capturado no Chrome. Ver docs/compare/pair-a-334.jpg localmente. Rejeitado. A perspectiva e a escala do carro estão próximas, mas o céu parece diurno, o fogo está rosado, faltam sombras nas bordas e o rifle precisa de mais detalhe na mira. O braço do infectado e a barreira precisam de revisão. Próximo passo — recalibrar luz, pose, mira e fundo antes da expansão.

## Trecho B a F · decisão visual

- B escureceu o HDR e corrigiu o espectro do fogo. Ainda havia pose rígida e perda de detalhe na arma.
- C e D acrescentaram coqueiros, tampa de ferro, destroços, iluminação frontal e grade de proteção na ambulância. A primeira correção dos braços levantava indevidamente as mãos.
- E e F ajustaram o esqueleto pelo vetor de cada antebraço, a silhueta do horizonte, os destroços e o motor exposto. Compare localmente pair-f-334.jpg, pair-f-358.jpg e pair-f-376.jpg em docs/compare/.
- Aprovo a direção visual do trecho F para expansão. Em 334 a escala da arma, a profundidade das silhuetas contra a névoa, o agrupamento de destroços e o reflexo estão comparáveis. Em 358 a cena tem mais luz no asfalto, menos variação no lado dos prédios e falta luz verde. Em 376 a chama tem volume similar, mas o capô ainda é mais geométrico e a arma precisa reagir à luz local. Preservar leitura da praia e do horizonte ao variar a densidade. O HUD do trecho ainda é de apresentação. A V2 completa segue pendente.

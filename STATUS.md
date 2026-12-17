# Orla de Cabo Branco · V1
**V1 concluída e verificada em 17/12/2026.** [Abrir na LAN](http://192.168.11.106:5173) · [Guia](README.md) · [Menu](docs/orla.jpg) · [Toque](docs/orla-mobile.jpg)

Exploração em primeira pessoa com coleta opcional de sete estrelas. Trecho jogável de 573 m, quatro transversais, fachadas e grupos de quiosques. Servidor de desenvolvimento ativo em 0.0.0.0 na porta 5173. Unidade transitória orla-cabo-branco do systemd de usuário.

## Resultado final
- `npm run lint` passou sem avisos em nove arquivos. `npm run build` passou na verificação de tipos e no empacotamento. O Vite avisou sobre o pacote JS de 599,82 kB (154,21 kB gzip). Build em dist/.
- `ROUTE=1 npm test` passou após a correção da câmera. Saída do ponto inicial até Z 864, com desvios pela praia e avenida, 7/7 estrelas. Chrome com GPU AMD Radeon, em movimento, amostras de 3 segundos.
- Desktop 1280 × 720, médio a 29,6 FPS e alto a 59,9 FPS. Chrome com toque emulado 844 × 390, DPR 2, baixo a 29,6 FPS. O teste verificou alinhamento da câmera, joystick, olhar, corrida e salto simultâneos, retrato, pausa, som, remapeamento, inversão de Y e persistência.
- Build servido localmente pelo Vite Preview. Chrome abriu os [ajustes](docs/orla-options.jpg), entrou e saiu da tela cheia, capturou o ponteiro, ativou e suspendeu o contexto de áudio. Capturas revisadas da [praia](docs/orla-beach.jpg) e do [hotel](docs/orla-hotel.jpg). Sem erros JS ou de renderização nos testes finais.
- Serviço ativo confirmado e HTTP 200 no endereço Wi-Fi a partir da máquina de desenvolvimento.

## Limites e próximos passos
- Resta validar em aparelhos físicos e em outra máquina da LAN. A emulação usa a GPU do computador. WebKit indisponível neste ambiente. O áudio foi conferido pelo estado do Web Audio, sem avaliação auditiva.
- O desenho das fachadas e a localização de parte dos estabelecimentos são aproximados. O nome Quiosque Tor… foi mantido como no briefing por falta de confirmação. Os interiores estão fechados e os carros são estáticos.
- Sugestão para a próxima rodada — medir aquecimento e fluidez em Android e iOS, ajustar a ergonomia e escolher com José se a coleta permanece.

## Histórico
## Pesquisa e decisões
- Mosaico e análise de Black Rain conferidos. Adotar contraste quente/frio, profundidade, luzes locais e HUD discreto em uma cena original.
- Overpass retornou fila cheia. Extração pela API do [OpenStreetMap](https://api.openstreetmap.org/api/0.6/map.json?bbox=-34.825,-7.142,-34.81,-7.12). Coordenadas convertidas para metros em relação a -7.12, -34.82. Tropical Bar identificado pelo polígono 788616077. [Consulta sobre o quiosque](https://queridascompras.com.br/loja/tropical-bar).
- Vite, TypeScript, Three.js e Playwright instalados. Fontes locais Barlow (OFL).

## Implementação
- Eixo da avenida, ruas, conjunto de quiosques, fachadas e mobiliário gerados. Cenário em lotes por trecho, sombras estáticas atualizadas por distância, céu e água por shaders, bloom em resolução reduzida.

## Primeira execução
- Servidor Vite iniciado na LAN. Chrome com GPU AMD confirmou pointer lock e 90 quadros em 3,006 s no médio, 1080 × 640. Menu revisado por capturas.
- Controles, áudio e coleta de sete estrelas integrados. Em teste — 60 FPS, rota, multitoque e persistência. Primeiro lint indicou correções de CSS.

## Teste intermediário
- 29,9 FPS no médio e 59,6 FPS no alto em movimento (Chrome, GPU AMD, 1280 × 720, amostras de 3 s). Inversão de Y, troca de tecla, salto, qualidade e persistência conferidos.
- Emulação com toque a 844 × 390, DPR 2, 30 FPS no baixo. Girar, posicionar controles, correr, pular e olhar simultaneamente funcionaram. Sem teste em smartphone físico.
- Build TypeScript/Vite passou. Aviso de tamanho do pacote de Three.js. Servidor reiniciado como serviço transitório de usuário após encerramento do processo de terminal.

## Revisão de câmera e produção
- A rota inicial completou 7/7. A revisão das vistas laterais detectou rotação horizontal invertida em relação ao vetor de caminhada. Corrigido e coberto por teste do produto escalar entre direção da câmera e deslocamento. Teste curto aprovado no desktop e com toque.
- Feitos acabamento da praia e carros, descarte de lotes distantes, suavização de bordas e alternativa para WebGL 2 sem cor HDR.
- Lint sem avisos. Build gerado e aberto no Chrome com toque 667 × 320. Menu, ajustes e entrada na partida verificados em captura. WebKit local não iniciou por ausência de libevent-2.1.so.7. Nenhum aparelho conectado via ADB.

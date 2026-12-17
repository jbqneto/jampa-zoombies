# Orla de Cabo Branco

Passeio em primeira pessoa em João Pessoa, PB. O trecho jogável tem cerca de 573 m. Explore livremente ou siga a seta do HUD para recolher sete estrelas. A distância indica a estrela mais próxima em linha reta. Ao completar a coleta, o passeio continua. Recarregar a página reinicia a partida.

## Executar

Use Node.js 22.12+ ou 24+ com npm. O ambiente de desenvolvimento foi testado com Node 26.

```sh
npm ci
npm run dev
```

Abra http://localhost:5173 com WebGL 2 habilitado. O script já usa `--host 0.0.0.0` e porta fixa 5173. No celular, use a mesma rede Wi-Fi e abra o endereço **Network** do Vite referente à interface Wi-Fi do computador. Nesta sessão é http://192.168.11.106:5173. O IP pode mudar com o DHCP. Permita TCP 5173 na rede local se houver firewall. Use uma rede de confiança.

Coloque o celular na horizontal. O botão de tela cheia aparece quando a API está disponível. O jogo tenta bloquear a orientação ao começar e ao entrar em tela cheia. Se o sistema recusar, gire o aparelho manualmente.

## Jogar

- No desktop, clique em **Explorar**. Use WASD, mouse, Shift para correr e Espaço para pular. Esc solta o mouse e pausa. Se o navegador negar a captura, arraste para olhar.
- No toque, use o joystick à esquerda e arraste à direita para olhar. Segure o botão de duas setas para correr e use a seta única para pular. Pause pelo botão superior direito.
- Abra **Ajustes** no menu inicial ou de pausa. É possível mudar a sensibilidade, inverter Y, posicionar e dimensionar os controles, alterar a opacidade e remapear as seis teclas. Atribuir uma tecla em uso troca as ações. As preferências ficam no localStorage da origem. O som começa após interação.
- Para trocar **30 por 60 FPS**, selecione **Ajustes → Quadros por segundo → 60**. Para mudar o padrão de instalações novas, edite `defaults.fps` em `src/controls.ts`. O limite regula o agendamento pelo relógio do navegador. Movimento e animação usam tempo em segundos. O delta é limitado a 100 ms para evitar saltos após travamentos.
- Comece em **Baixa** no celular. Os presets alteram a resolução interna, a definição das sombras e o custo do bloom. O FPS efetivo depende da GPU, da tela e do modo de economia de energia.

## Estrutura

- `index.html` e `src/style.css` — menu, ajustes, HUD e orientação.
- `src/main.ts` — loop, câmera, colisões por eixo e resolução.
- `src/controls.ts` — entrada, preferências e síntese de vento e ondas com Web Audio.
- `src/map.ts` e `src/world.ts` — eixo da via, pontos de referência, modelagem procedural, luzes e obstáculos.
- `src/atmosphere.ts` — céu, mar, texturas, bloom e composição.
- `src/stars.ts` — módulo opcional de coleta e orientação.
- `tests/play.mjs` — verificações de navegador via Playwright. Com o Vite ativo e Chrome instalado, rode `npm test`. Use `ROUTE=1 npm test` para incluir o percurso longo. `?debug` expõe medições somente em desenvolvimento.
- `npm run lint` verifica o código com Biome. `npm run build` verifica os tipos e gera em `dist/` a versão estática para servir por HTTP, sem backend.

## Origem e licenças

Dados cartográficos © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Recorte consultado](https://api.openstreetmap.org/api/0.6/map.json?bbox=-34.825,-7.142,-34.81,-7.12). As medidas derivadas em `src/map.ts` e os intervalos de fachadas em `src/world.ts` estão disponíveis sob a mesma licença. O eixo usa os caminhos 246031858, 885682278 e 247349095. Conversão aproximada em metros, com sul positivo em Z, leste positivo em X. Os agrupamentos seguem os edifícios 788616066 a 788616077. Os volumes urbanos usam intervalos de fachadas simplificados e preenchimento artístico onde faltam dados. Os nomes de estabelecimentos vieram do briefing e do mapa. A posição exata de lojas, alturas, paisagismo, desenho da falésia, horário e direção solar são interpretações artísticas. A cena não serve para navegação real.

Fontes Barlow e Barlow Condensed via Fontsource, SIL OFL 1.1, licenças em `public/`. Three.js sob MIT. Geometria, materiais, ícones vetoriais e áudio produzidos em código. Sem imagens ou modelos extraídos de serviços de mapas ou da referência visual.

## Verificação visual e serviço local

Com o Vite ativo, `npm run shot` exercita tela cheia quando disponível, pointer lock, ativação e suspensão do áudio. Salva capturas de menu, ajustes, praia e hotel em `/tmp/orla*.jpg`. Para testar a compilação, use `npx vite preview` e, em outro terminal, `URL=http://localhost:4173 npm run shot`. Os testes de movimento e FPS usam o servidor de desenvolvimento e dependem de renderização contínua. Para reproduzir as medições, use uma sessão gráfica com aceleração de hardware.

Nesta entrega o servidor de desenvolvimento roda em uma unidade transitória do systemd de usuário. Para conferir, use `systemctl --user status orla-cabo-branco`. Para encerrar, use `systemctl --user stop orla-cabo-branco`. Após encerrar a sessão ou reiniciar o computador, use `npm run dev` na pasta do jogo.

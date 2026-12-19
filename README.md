# Cabo Branco · JAMPA Z

Ambiente experimental de João Pessoa e FPS de sobrevivência para navegador. A planta vem do OpenStreetMap. O [estado da reconstrução](STATUS.md) e as [aproximações](docs/GEO-APPROXIMATIONS.md) distinguem medidas, hipóteses visuais e ficção. Veja [créditos e licenças](ASSETS.md).

## Rodar localmente

Use Node 22.12+ e npm. O servidor Vite usa a porta 5173 e escuta na rede local.

```sh
npm ci
npm run map:build
npm run dev
```

- [Explorar de dia](http://localhost:5173/) abre a avenida perto do Tororó. Caminhe para o norte, com o mar à direita. Buarque, Odilon e Cairu ficam nessa direção. Maria Elizabeth e Belli ficam ao sul.
- [Jogar JAMPA Z](http://localhost:5173/?mode=night) abre a tempestade no mesmo mapa. Escolha **Sobreviver**. Elimine os infectados das três ondas. As caixas douradas repõem munição das duas armas. As vermelhas recuperam até 36 pontos de vida. Passe por cima delas para coletar.
- No celular, abra o endereço Network mostrado pelo Vite na mesma rede Wi-Fi e gire para a horizontal. Use o direcional esquerdo e arraste à direita para olhar. Também é possível corrigir a mira arrastando o botão de tiro. A mira por toque alterna a cada toque.
- Em **Ajustes**, selecione dificuldade, qualidade, limite de 30 ou 60 fps, inversão de eixo, sensibilidade, teclas e dimensões, margens e opacidade dos controles de toque. Preferências são locais. Padrão de 60 no desktop e 30 em tela tátil com ponteiro grosso.

| Ação | Padrão no desktop |
|---|---|
| Mover, correr, pular | WASD, Shift esquerdo, espaço |
| Olhar | Mouse, arrastar se a captura do ponteiro falhar |
| Disparar, mirar | Botões esquerdo e direito ou F e E |
| Recarregar, trocar arma | R e Q ou roda para troca |
| Pausar | Esc ou botão de pausa |

## Dados e validação

`npm run map:build` projeta o bruto fornecido em `data/processed/cabo.json` sem rede. Para atualizar deliberadamente o bruto, `npm run map:fetch` consulta a API map do OSM e reconstrói o recorte. A resposta pode mudar. O jogo não acessa a API.

Todos os scripts de navegador iniciam o Chrome com `--mute-audio`. A pasta `docs/compare/` fica somente na máquina local e é criada automaticamente. Com o servidor local ativo, Chrome, Playwright e FFmpeg instalados, execute um comando por vez para evitar interferência na medição.

| Comando | Cobertura |
|---|---|
| `node tests/map.mjs` | Compara os nós projetados de todas as plantas e vias ao bruto, confere os cruzamentos e a escala |
| `node tests/input.mjs` | Remapeamento, persistência de ajustes, pausa e multitoque simultâneo |
| `npm test` | Combate no Chrome, desktop e toque emulado |
| `node tests/walk.mjs` | Deslocamento e colisão de dia |
| `npm run shot` | Planta, câmeras diurnas e noturnas, testes de partida e comparações em docs/compare |
| `npm run benchmark` | Recria docs/compare/performance.json com 12 amostras iniciais por modo, janela e qualidade |
| `npm run benchmark:motion` | Após o benchmark, acrescenta oito medições com corrida e giro em três quadras e combate automático até a vitória em cada janela |
| `npm run benchmark:motion -- --wave-only` | Repete as duas partidas após a bateria completa e preserva as medições de exploração |
| `npm run lint` e `npm run build` | Biome, TypeScript e pacote estático |

O modo de comparação usa câmeras de desenvolvimento. As vistas face e trio posicionam os próprios atores do jogo para inspeção. Partidas usam a distribuição de cada onda. A revisão do HUD usa capturas durante partidas. Referências nunca entram no renderizador.

O ensaio em movimento usa o preset alto a 1920 × 1080 e o baixo em 844 × 390 com toque emulado. Os percursos começam em Odilon, Buarque e Maria Elizabeth. A câmera percorre um giro durante a corrida. A partida no recruta usa comandos automatizados de mira e tiro. Os intervalos P95, P99 e máximo são em milissegundos. Para ver os pares de desempenho, abra `docs/compare/index.html#fps` depois das capturas e medições. Os testes usam a GPU do computador. Ainda falta validar em telefone físico.

## Distribuição

Distribua o conteúdo completo de `dist`, incluindo o JSON local do mapa e os módulos do combate carregados sob demanda. Vercel com preset Vite, comando `npm run build`, diretório `dist` e HTTPS. Para conferir o pacote antes da publicação, use `npx vite preview`. O envio e a publicação ficam com Hermes.

Depois de `npm run shot`, abra `docs/compare/index.html` pelo servidor Vite ou pelo sistema de arquivos. A galeria usa as referências já fornecidas no repositório. Os pares JPEG ficam na mesma pasta e são gerados localmente pelo comando de captura. O parâmetro `?stats` ou `?mode=night&stats` mostra fps, resolução interna e chamadas de desenho. `node tests/victory.mjs` exercita as três ondas com mira automatizada por eventos de mouse. Depois de gerar o build, `node tests/production.mjs` abre o pacote estático, bloqueia conexões externas e verifica os dois menus e um disparo.

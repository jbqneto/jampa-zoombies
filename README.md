# Cabo Branco · JAMPA Z

Reconstrução local da orla em Three.js e TypeScript para o navegador. Migração para o briefing V4 em curso. Acompanhe em [STATUS.md](STATUS.md).

## Execução
Node 22.12+ e npm. Rode `npm ci`, `npm run map:build` e `npm run dev`. Use http://localhost:5173 ou a URL Network do Vite no celular conectado à mesma rede Wi-Fi. Gire o telefone na horizontal. Troque 30 por 60 em Ajustes → Quadros por segundo ou em defaults.fps em src/controls.ts.

## Dados
`npm run map:build` transforma o JSON fornecido em data/processed/cabo.json sem rede. Para atualizar deliberadamente o bruto, `npm run map:fetch` consulta a API map do OSM e reconstrói o recorte. A resposta pode mudar. O jogo não acessa a API. Consulte [aproximações](docs/GEO-APPROXIMATIONS.md) e [créditos](ASSETS.md).

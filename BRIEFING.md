# Briefing — Orla de Cabo Branco (jogo 3D no navegador)

## Papéis
- **José (Neto)**: dono do projeto, fala pt-BR.
- **Hermes (ponte)**: repassa comandos do José, testa o resultado no navegador e devolve feedback. Não desenvolve.
- **Você (Astra)**: faz TODO o desenvolvimento. Trabalhe de forma persistente (/goal), pesquise na web sempre que precisar, e só pare quando a V1 estiver pronta e verificada por você mesmo.

## Objetivo
Um jogo 3D que roda no navegador, ambientado na **orla de Cabo Branco, João Pessoa (PB)**, com qualidade visual comparável à referência abaixo. Primeira versão = **protótipo jogável e bonito**.

## Referência visual
`../zombies/ANALISE-REFERENCIA-BLACK-RAIN.md` e `../zombies/reference/frames/*.jpg` (mosaico: `../zombies/reference/contact-sheet.jpg`).
É um FPS de sobrevivência em ondas feito com IA (80 modelos 3D, 50 min). Pontos a igualar: iluminação forte com contraste, profundidade de rua, props variados, fogo/luz pontual, HUD limpo, pós-processamento. Vídeo completo (só estudo): `../zombies/reference/source.mp4` (trecho 5:34–6:32).

## O lugar
- Av. Cabo Branco ao longo da praia, areia e mar a leste; calçadão, quiosques, coqueiros, falésia ao fundo, prédios de frente para o mar.
- Ruas transversais: Av. Maria Elizabeth, Sr. Odilon Coutinho, Buarque, Belli.
- Pontos: Padaria Cabo Branco, 60 Sabores Artesanal, Quiosque Tor…, Tropical Bar (quiosque), Jardim Cabo Branco, Hit Cabo Branco (hotel).
- Link do Maps: https://maps.app.goo.gl/fiRujpXKrZJd7Uv77
- Dados reais: OpenStreetMap/Overpass (prédios, ruas) para escala e layout. NÃO extrair texturas/modelos do Google Maps/Street View (termos de uso); use só como inspiração.

## Requisitos da V1
1. **Stack**: Three.js (ou Babylon.js, justifique) + Vite, TypeScript. Sem backend.
2. **Performance**: alvo **30 fps** na V1, mas a arquitetura deve permitir **60 fps trocando uma constante/config** (loop com delta time fixo/variável, qualidade em presets, sem lógica atrelada a frames). Documente como trocar.
3. **Mobile**: jogável no navegador do celular **na horizontal** (landscape). Detectar retrato e mostrar aviso/pedir para girar (tentar travar orientação onde suportado). Tela cheia opcional.
4. **Controles ajustáveis para web e mobile**: teclado+mouse (pointer lock) no desktop; joystick virtual + área de olhar + botões na tela no mobile. Opções: sensibilidade, inverter eixo Y, tamanho/posição/opacidade dos controles, remapeamento de teclas básico. Persistir em localStorage.
5. **Visual**: orla ao pôr do sol (ou noite com postes/néon dos quiosques), sombras, bloom, névoa, tone mapping, mar com movimento, coqueiros, quiosques, calçadão, carros, prédios com variação. Presets de qualidade (baixo/médio/alto) para o mobile.
6. **Gameplay mínimo**: movimento em primeira pessoa e exploração do trecho da orla; se sobrar tempo, uma mecânica simples (ex.: coleta/ondas). Mantenha a mecânica modular — o José ainda decidirá o tipo de jogo.
7. **Áudio**: ondas/vento ambiente (pode ser sintetizado ou arquivo livre com licença registrada).
8. **Assets**: preferir geração procedural/código e modelos leves (glTF otimizado). Registrar licença/origem de qualquer asset externo.

## Entregáveis e regras
- Código em inglês; comentários e README em pt-BR.
- `README.md` com como rodar (`npm run dev`), como mudar 30→60 fps, como testar no celular (mesma rede / host LAN), e estrutura do projeto.
- Servidor de dev rodando e acessível na LAN; informe a URL e a porta quando pronto.
- Um `STATUS.md` que você atualiza com: o que está pronto, o que falta, decisões tomadas, pesquisas feitas.
- Pare e relate ao fim da V1 com: como testar, limitações conhecidas, próximos passos sugeridos. Não invente que testou o que não testou — o Hermes vai testar no navegador e devolver bugs.
- Pasta de trabalho: esta (`games/orla-cabo-branco`). Não altere `../zombies` nem outros projetos.

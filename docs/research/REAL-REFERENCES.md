# Pesquisa de apoio para a execução do Astra (coletada em 17/12/2026, antes das 03:10)

## 1. Onde fica cada coisa (coordenadas e métricas locais)
Origem local = Quiosque de Tororó (OSM): **lat -7.1254135, lon -34.8236273**. Eixos: x=leste, z=sul, metros. Dados completos: `docs/research/OSM-SUMMARY.md`. Bruto: `data/raw/osm-map-cabo-branco.json` (OSM `map.json`, bbox lon -34.829..-34.820, lat -7.130..-7.120; Overpass público estava indisponível/instável, a API `map` funcionou).

Achados que corrigem suposições:
- **A Av. Cabo Branco corre N–S em x ≈ -40…-27** (perto do Tororó). **A linha de costa OSM está em x ≈ +85…+130**, ou seja, **~120 m a leste** do eixo da avenida (areia + mar). Isso confirma o "mar à direita" do mapa: **andando para o norte (z negativo), o mar (leste) fica à direita; para o sul, fica à esquerda.**
- Cruzamentos transversais (centros aproximados): **Av. Mons. Odilon Coutinho** (-311,-50), **Av. Buarque** (-220,19), **Rua Maria Elizabeth** (-169,122) (no OSM é "Rua", não "Avenida"), **Av. Cairu** (-325,-234), **Rua Osiris de Belli** (-78,238), **Rua Dr. Gilvan Muribeca** (-43,381).
- **Gilvan Cabeleireiros NÃO existe no OSM.** A única pista é a **Rua Doutor Gilvan Muribeca** (z≈+380, extremo SUL). Pode ser coincidência de nome. **Sem fotos/endereço não dá para localizar o prédio**; não inventar. Av. Cairu (z≈-234) e a Gilvan Muribeca (z≈+381) ficam a ~600 m uma da outra: **não cabem em 400×300 m**. Escolher o recorte principal ao redor de Tororó/Buarque/Maria Elizabeth/Odilon (z de -120 a +180) e tratar o resto como extensão.
- **Quiosques mapeados (todos junto à avenida, x≈-25…-10):** Tororó (0,0), Zezé (-15,-115), do Nino (-21,-258), Tropical Bar (-18,-236), Estrela do Mar (-18,-248), Barramares (-21,-283), Barraca do Zé (-24,-317), Coco Doce (-21,-352), Esquenta Beach (-20,-329), Nu Butiquim (-20,-342), Terraço (-18,-379), Pérola Bar (-17,-474), Quiosque das Frutas (-16,-530), A Barca/Olho de Lula (+95,+371 — outro trecho).
- **Comércio e hotéis na quadra do Tororó (lado oeste da avenida, x≈-70…-35):** Manaçai, Farina (café), Kopenhagen, Pasta Way, Musta Chefe, Empadinha Barnabé, Cabo Branco Padaria (conveniência), Lua Cheia (hotel), Pousada Costera, Sapore d'Italia, Escuna Praia Hotel, supermercado Jampa, Açaí Empório, Tri Happy e BBS (aluguel de bicicleta), Xenius Hotel; **Igreja N. Sra. de Guadalupe** em (-147,-44).
- **Altura:** só 8 de 497 footprints têm `building:levels` (torres de 33–36 andares em x≈-440…-495, z≈+320…+515, a **oeste**, fundo do skyline; Edifício Unique Cabo Branco 10 andares em (-391,-304)). Resto: **estimar** (maioria 2–5 andares na frente da orla; pousadas/hotéis 4–8). Registrar em `docs/GEO-APPROXIMATIONS.md`.
- **Árvores OSM:** 236 nós `natural=tree`; **postes/torres de energia:** 53 nós `power=tower`/2 portais (torres de alta tensão do OSM, não postes de rua — postes e cabos aéreos terão de ser procedurais). Faixas de pedestre: 76; semáforos: 7; pontos de ônibus: 16 (linha 401/507).
- **Ciclovia:** no trecho do estudo não há ciclovia mapeada junto à avenida (as duas `cycleway` do OSM são a Beira-Rio e uma longa). **Mas a foto real (abaixo) mostra ciclovia vermelha contínua ao lado do calçadão** → modelar mesmo assim e documentar como "fora do OSM, confirmada por foto".
- **Elevação (Open-Meteo, 90 m):** 6–9 m em toda a área (terreno praticamente plano). A **falésia** e o **Farol do Cabo Branco** ficam bem ao sul (fora do recorte): fundo visual, não geometria jogável.

## 2. Referências reais (para atmosfera e fidelidade urbana)
`references/commons/` (Wikimedia Commons; licença e autor em `ATTRIBUTION.json`):
- `commons-orla-tambau-cabo-branco.jpg` — CC BY 2.0 (Rosanetur). **Melhor referência de composição real**: vista de cima da orla. Mostra: **avenida de 2 faixas por sentido com faixas tracejadas, ciclovia vermelha contínua separada, calçadão em pavimento intertravado claro (retângulos/listras) e vermelho, canteiro verde com muitos coqueiros altos entre a calçada e a praia, quiosques com coberturas brancas/telha escura e cadeiras plásticas brancas, postes de concreto com muitas fiações e transformadores, luminárias solares/LED altas junto à praia, carros estacionados em baia diagonal, faixa de pedestres elevada em vermelho/branco, praia larga de areia clara, mar verde-turquesa calmo, skyline de torres altas ao fundo à direita, falésia/ponta verde ao fundo à esquerda**.
- `commons-orla-joao-pessoa.jpg` — domínio público. Complemento.
Use-as como alvo do **modo normal** (luz de fim de tarde, nuvens volumosas, mar calmo e esverdeado). O modo apocalíptico segue `references/nano-banana/01..08`.

## 3. Fotos de rua/prédios que o José ainda vai fornecer
`references/photos/` ainda não existe. Quando chegarem, elas têm prioridade sobre qualquer suposição (principalmente fachada do Gilvan Cabeleireiros).

## 4. Sol, clima e hora
Latitude -7,12° (quase equador): sol alto o ano todo; **pôr do sol ~17h20 em dezembro**, sol nasce a leste sobre o mar (a orla é voltada para **leste**: pôr do sol atrás dos prédios, nascer sobre o mar). Alvos de luz: **modo normal = fim de tarde dourada com nuvens**, direção do sol vindo de **oeste/sudoeste** iluminando as fachadas voltadas para o mar; **modo apocalíptico = tempestade noturna**.

## 5. Atenções
- Respeitar licenças (OSM ODbL com atribuição; Commons com autor; não usar Google Maps/Street View).
- **Overpass instável**: usar o `map.json` já salvo; o script de geração deve partir de `data/raw/` (offline) e só tentar rede quando solicitado.

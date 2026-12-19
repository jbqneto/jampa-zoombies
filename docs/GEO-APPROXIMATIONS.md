# Evidências e limites da reconstrução

## Coordenadas e escala
Plano tangente na latitude do Tororó (-7.1254135, -34.8236273) com raios de curvatura WGS84. Um metro em X aponta para leste, um metro em Z para sul. O norte está no topo da planta. O bruto fornecido é a resposta map.json de 17/12/2026. A API direta substituiu o Overpass instável. O processamento conserva as coordenadas em milímetros de precisão numérica, sem pressupor precisão de campo.

Os cruzamentos da Av. Cabo Branco são os nós comuns às vias, em metros.

| Via | X | Z |
|---|---:|---:|
| Cairu | -37,33 | -257,09 |
| Mons. Odilon Coutinho | -26,89 | -78,72 |
| Buarque | -14,52 | -0,75 |
| Maria Elizabeth | 1,71 | 95,53 |
| Osiris de Belli | 26,90 | 213,85 |

Recorte central de 400 × 300 m com X de -210 a 190 e Z de -120 a 180. Extensões ao norte e sul incluem Cairu, Tropical e Belli. A praia tem a largura do OSM. O farol e a falésia ficam ao sul, fora do recorte. Andando ao norte o mar aparece à direita e o farol fica para trás, ao contrário da composição do conceito 01.

## Evidência ausente
Nenhuma foto em references/photos. Gilvan Cabeleireiros não aparece nos dados. A Rua Doutor Gilvan Muribeca não identifica o salão. O substituto deve ficar sem endereço, sem nome aplicado a qualquer prédio existente e disponível para troca. Oito das 497 plantas têm andares declarados. As demais alturas, detalhes construtivos e usos sem tags são aproximados. Não há levantamento fotográfico individual. As fotos Commons servem para materiais e contexto, sem projeção nas geometrias.

## Edifícios

O gerador em src/buildings.ts trabalha por aresta e reserva uma variante por ID para os marcos. gilvanPlaceholder(null) evita exibir um endereço falso. O substituto neutro recebe uma planta quando o local for conhecido. Não há evidência das fachadas do salão ou dos demais comércios. Cada configuração de vãos, venezianas, cores, brises, recuos, letreiros, acessibilidade e cobertura é uma interpretação procedural, não uma afirmação sobre aparência ou acessibilidade real.

- Padaria 1158836180, Empadinha 696059898, Sal e Brasa 246031870 e Guadalupe 262547186 têm identificação por nome ou nó próximo. Lua Cheia, Costera, Manaçai, Farina, Kopenhagen, Ambassador e Nord usam o prédio mais próximo compatível, com incerteza de unidade.
- A [lista da rede 60 Sabores](https://www.sorveteria60sabores.com.br/lojas) indica Avenida Buarque, 62. O registro da unidade `60-sabores-joao-pessoa` publicado na página inclui latitude −7,1253454 e longitude −34,823956. Pelo mesmo `project` de scripts/projection.mjs, o ponto fica em X −36,310 m, Z −7,531 m. Antes, a placa usava o prédio 935941047, de número 100, a cerca de 80 m desse ponto. Agora ocupa o extremo sudeste da galeria 935941042, a poucos metros do ponto publicado. A numeração individual das lojas e o contorno da sorveteria não aparecem no bruto. O nó Pasta Way 10776913243 está próximo demais para confirmar se os estabelecimentos coexistem. A posição de Musta Chefe segue o nó 10776913244 projetado na mesma fachada. Cores, vitrines e toldos são ilustrativos.
- Jardim usa associação aproximada ao polígono 930742114 pela posição relativa no mapa fornecido.
- A [Dimensional](https://dimensionalconstrucoes.com.br/imovel/hit-cabo-branco/) informa Rua Osíris de Belli, 103. As perspectivas de projeto da construtora orientam a composição vertical do Hit, com térreo, quatro níveis de varandas, andar envidraçado e cobertura parcial. Altura estimada de 3,15 m por nível. O polígono 930717160 ainda tem `ruins=yes`, assim como os vizinhos. Preservamos a planta antiga e aplicamos o estudo somente na frente que dá para Belli. A frente de 19,5 m fica mais estreita que a do projeto. Ainda faltam limites atualizados, levantamento de alturas e fotografia da obra executada. A entrada simulada permanece fechada para colisão. A versão noturna acrescenta uma placa fictícia.
- Os três quiosques diante de Buarque estão nas plantas 788616069–071. O nó Tororó é a origem, na borda do grupo. Seu letreiro está no mais próximo, 788616071, e não numa quarta construção sobre a passagem. As ilhas de quiosques são plataformas pelo centro e orientação da primeira aresta. A disposição de cadeiras e mesas é ilustrativa.

## Espaço público
A largura da pista (10 m), as faixas de estacionamento, o bordo do passeio a 5 m do eixo e a largura variável da ciclovia entre 2,16 e 2,90 m são estimativas visuais. Nos ramais sem largura declarada usei 4 a 10 m conforme classe. Calçadas e acessos aos lotes ainda compartilham um plano. Carros, cabos, transformadores, grelhas, postes, bancos, travessias e tufos são amostras procedurais inspiradas no contexto da foto Commons. As árvores mapeadas são complementadas por coqueiros inferidos. A queda da praia de 3,1 m e a espuma são sintéticas. A foto da falésia olha de fora do recorte e serve de comparação ambiental, não de posição.

## Horizonte e ficção
Para o [farol](https://pt.wikipedia.org/wiki/Farol_do_Cabo_Branco), 7°08′55,43″ S e 34°47′48,03″ O dão X 2977,30 e Z 2578,67 no plano local. A luz a 46 m do nível do mar fica a cerca de 43 m do plano da avenida. A [Paraíba Criativa](https://paraibacriativa.com.br/artista/farol-do-cabo-branco/) cita 18 m de altura, outra ficha indica 19 m. O horizonte usa uma silhueta angular distante com lampejo, não uma torre visitável. O perfil da falésia e as torres distantes ao norte são ilustrativos.
No jogo, danos, incêndios, iluminação, pavimento ondulado, carros largados, barreiras e posições de inimigos são ficção. Não há farmácia cadastrada no trecho central. Não foi atribuído esse uso a uma fachada sem evidência.

A via OSM 241937190 registra uma ciclovia bidirecional de concreto. No ponto Z = −73 m, a distância horizontal entre eixos é de apenas 3,25 m. A combinação de duas faixas, estacionamento paralelo e ciclovia com as larguras estimadas produz sobreposição. No desenho 3D, limito o centro da ciclovia a 6,34–7,16 m a leste da avenida, com largura ajustada entre guia e postes. Na amostragem a cada metro de Z = −285 a +278, o desvio lateral absoluto médio em relação à linha OSM é de 0,79 m, máximo de 3,09 m e 0,18 m na altura do Tororó. A planta de dados mantém os nós originais. A faixa contrastante segue os eixos de caminhada em pedra no passeio. Cor, paginação, juntas, largura das calçadas e acabamentos de acesso são interpretações visuais. O acesso de serviço 965623307 usa piso em blocos conforme a tag de superfície.

 Os nós de travessia marcada no eixo da avenida orientam as zebras. A base vermelha é uma aproximação visual. O abrigo na altura de Z -135,21 m e a parada sem abrigo a +192,15 m seguem os atributos SEMOB dos nós OSM 2635341160 e 2635341223. Recuo, painéis e banco são procedurais. No vazio cadastral a oeste de Buarque, as vagas, jardineiras e carros são ilustrativos.

O letreiro verde “Farmácia” no modo de combate sinaliza um ponto fictício de atendimento de emergência com caixas e um kit de vida ao sul de Buarque. É uma placa avulsa no cenário do jogo. Nenhum imóvel do OSM recebeu a identificação de farmácia. As mesas do lado do calçadão são posições estimadas.

O sentido de circulação de Odilon segue a sequência de nós da via 247349100. As três faixas e a ciclofaixa à direita vêm das tags lanes e cycleway:right. As larguras estimadas são 3 m por faixa, 1,65 m para a ciclofaixa e sua separação, total de 10,65 m. A iluminação das transversais segue lit=yes, com espaçamento e tipo de luminária ilustrativos. A interdição perto da padaria é exclusiva da ficção.

No segmento de 107 m a oeste da esquina da padaria, postes, cabos, transformadores, guias, grelhas e canteiros foram distribuídos em relação ao eixo da via 247349100. Posições, dimensões e espécies são estimativas.

As orientações de Jardim para Maria Elizabeth e Hit para Belli são hipóteses baseadas no lado livre dos polígonos, sem validação do acesso comercial. As vistas individuais no comparador mostram o que foi modelado em cada local. O mapa não permite comparar as fachadas.

Os terraços, toldos, equipamentos de cobertura, letreiros e acabamentos de cada fachada são procedurais e não alteram as plantas OSM. O nó 10776913240 é um restaurante. Não há evidência suficiente de supermercado nessa quadra para atribuir uma marca ou uso específico ao prédio de varejo 935884644. O letreiro genérico “Lojas” representa a tag retail. A farmácia do jogo ocupa a tenda fictícia de triagem, sem alterar o cadastro. A marquise na lateral sul da padaria é uma hipótese de atendimento voltado para Odilon.

O néon HOTEL CABO BRANCO é um recurso fictício da tempestade sobre o local estimado de Hit. Não confirma nome real nem endereço. A luz colorida usa uma textura procedural de intensidade no plano, sem cálculo de oclusão entre edifícios.

Ônibus, itinerário, numeração, motocicletas, orelhões, pontos de estacionamento e danos são composições procedurais ilustrativas. A posição do abrigo usa o nó SEMOB. Os veículos não representam uma frota ou linha identificada.

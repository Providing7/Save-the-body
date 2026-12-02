# Salve o Corpo — CardioRunner

Jogo infinite runner 2D, educativo, sobre fisiologia cardiovascular. Você controla uma hemácia dentro de um vaso sanguíneo: coleta oxigênio e glicose, desvia de ateromas, coágulos e patógenos, e tenta sobreviver o máximo possível enquanto a correnteza acelera.

O projeto roda 100% no navegador, com Phaser 3 e Vite, e também pode ser instalado como PWA no celular.

## Sumário

- [Sobre o jogo](#sobre-o-jogo)
- [O intuito do código](#o-intuito-do-código)
- [Como jogar](#como-jogar)
- [Regras e mecânicas](#regras-e-mecânicas)
- [Stack e requisitos](#stack-e-requisitos)
- [Como rodar](#como-rodar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Arquitetura](#arquitetura)
- [Balanceamento](#balanceamento)
- [Conteúdo educativo](#conteúdo-educativo)
- [Mobile e PWA](#mobile-e-pwa)
- [Verificação](#verificação)

## Sobre o jogo

O cenário é o interior de um vaso sanguíneo. A hemácia avança automaticamente e o jogador só decide quando pular e quando se abaixar. O objetivo é percorrer a maior distância possível somando pontos, sem deixar a saturação de oxigênio chegar a zero nem acumular três pontos de dano.

O jogo alterna automaticamente entre dois estados fisiológicos:

- **Repouso**: batimentos mais baixos, velocidade normal, consumo de oxigênio normal.
- **Exercício**: batimentos mais altos, correnteza mais rápida e consumo de oxigênio maior.

Essa alternância é o coração da proposta educativa: mostra, de forma jogável, que o esforço aumenta a demanda de oxigênio e que o organismo precisa equilibrar oferta e consumo.

## O intuito do código

O código foi organizado para ser pequeno, legível e fácil de estender, servindo tanto de jogo quanto de material de estudo. As decisões principais são:

- **Nenhum número mágico no gameplay.** Todos os valores de balanceamento e todos os textos ficam em `src/config/constants.js`. Ajustar dificuldade ou reescrever mensagens educativas não exige mexer na lógica.
- **Gameplay dirigido por tempo (`delta`), não por frames.** Movimento, rolagem e spawn usam o tempo real decorrido, então o jogo se comporta igual em monitores de 60 Hz, 120 Hz ou com queda de FPS.
- **Responsabilidades separadas.** Cenas cuidam do fluxo, entidades cuidam de spawn e movimento, sistemas cuidam das regras de estado, UI cuida da apresentação.
- **Feedback educativo em toda colisão.** Cada impacto exibe uma mensagem curta explicando o que aquela estrutura faz no sistema cardiovascular.
- **Limpeza ao trocar de cena.** Listeners, timers e tweens são removidos no `shutdown` para que reiniciar o jogo várias vezes não acumule estado.

## Como jogar

### Desktop

| Ação | Controle |
| --- | --- |
| Pular | `Espaço` ou `Seta para cima` |
| Abaixar | `Seta para baixo` (segurar) |
| Pular com o mouse | Clique em qualquer lugar da tela |
| Iniciar no menu | `Enter`, `Espaço` ou botão JOGAR |
| Abrir o tutorial no menu | `T` ou botão COMO JOGAR |
| Navegar no tutorial | `Seta esquerda` / `Seta direita`, `ESC` volta ao menu |
| Reiniciar no game over | `Espaço` ou botão JOGAR NOVAMENTE |
| Voltar ao menu no game over | `M` ou botão MENU |

### Celular e tablet

| Ação | Controle |
| --- | --- |
| Pular | Toque na metade direita da tela |
| Abaixar | Segure a metade esquerda da tela |

Em dispositivos com toque, o jogo pede tela cheia ao iniciar e trava a orientação em paisagem quando o navegador permite. Se o aparelho estiver na vertical, o jogo pausa e mostra um aviso para girar a tela.

## Regras e mecânicas

### Saturação de oxigênio

- Começa em **100** e cai conforme a distância percorrida.
- O consumo é de **1 ponto a cada 6 metros** em repouso.
- Em exercício, o consumo é multiplicado por **1,3**.
- Coletar oxigênio devolve **15 pontos**, até o máximo de 100.
- Se a saturação chega a **0**, a partida termina por **hipóxia tecidual**.

Na prática, sem coletar nada, a hemácia tem cerca de 600 metros de fôlego em repouso e menos que isso em exercício.

### Integridade

- A hemácia suporta **3 pontos de dano**.
- Cada obstáculo tem um dano próprio: ateroma causa 1, coágulo causa 2 e patógeno causa 1.
- Ao levar um impacto, o jogador fica **invulnerável por 800 ms**, com o sprite piscando, e o obstáculo é destruído.
- Se o dano acumulado chega a **3**, a partida termina por **obstrução vascular**.

### Itens

| Item | Efeito |
| --- | --- |
| Oxigênio | Recupera 15 de saturação e soma 50 pontos |
| Glicose | Soma 200 pontos e ativa boost de velocidade por 3 segundos (multiplicador 1,3) |

Os itens nascem em alturas variadas acima do endotélio: alguns são coletados andando, outros exigem salto.

### Ameaças

| Obstáculo | Dano | Comportamento |
| --- | --- | --- |
| Ateroma | 1 | Placa na parede do vaso, baixa e fácil de pular ou passar por cima |
| Coágulo | 2 | Bloqueio mais alto, exige salto bem calculado |
| Patógeno | 1 | Ameaça aérea que aparece apenas em velocidades altas e deve ser evitada abaixando |

Ateromas e coágulos aparecem sozinhos no início. Em velocidades maiores, o jogo começa a formar **grupos** de dois ou três obstáculos no chão e a introduzir **patógenos aéreos** na faixa de altura em que atingem o jogador em pé, mas passam por cima dele agachado.

### Repouso e exercício

O ciclo é automático e não depende do jogador:

- **10 segundos** em repouso.
- **15 segundos** em exercício.
- Ao entrar em exercício, o BPM sobe de 75 para 140 ao longo de 3 segundos.
- Durante o exercício, a velocidade base é multiplicada por **1,15** e o consumo de oxigênio por **1,3**.
- Durante o boost de glicose, o BPM exibido ganha mais 20 e a velocidade é multiplicada por **1,3**.

### Progressão de velocidade

- A velocidade base começa em **160 px/s**.
- A aceleração é de **3,5 px/s por segundo**.
- O teto é **380 px/s**, alcançado em cerca de 63 segundos de partida.
- O spawn de obstáculos é por distância, não por tempo: o vão entre padrões cresce junto com a velocidade, para continuar justo.

### Pontuação

A pontuação é a soma de bônus e distância:

```text
score = bônus de itens + floor(distância em pixels * 0,025)
Como 10 pixels equivalem a 1 metro, isso dá 0,25 ponto por metro percorrido. Oxigênio vale 50 pontos e glicose vale 200. O placar final mostra distância em metros e pontuação total.
Stack e requisitos
- Phaser 3.90 (Arcade Physics, escala FIT)
- Vite 7 (dev server e build)
- JavaScript ESM, sem TypeScript e sem framework de UI
- Node.js 20.19+ ou 22.12+ (requisito do Vite 7)
Como rodar
# instalar dependências
npm install

# servidor de desenvolvimento em http://localhost:5173
npm run dev

# build de produção em dist/
npm run build

# servir o build localmente
npm run preview
Estrutura do projeto
.
├── index.html                  # viewport mobile, metatags PWA, overlay de rotação
├── public/
│   ├── assets/                 # sprites do jogo
│   ├── icons/                  # ícones do PWA
│   └── manifest.webmanifest    # manifesto do PWA
└── src/
    ├── main.js                 # instancia Phaser.Game
    ├── config/
    │   ├── constants.js        # todos os números e textos do jogo
    │   └── gameConfig.js       # resolução, física, escala e lista de cenas
    ├── scenes/
    │   ├── BootScene.js        # preload dos assets
    │   ├── MenuScene.js        # título, jogar e tutorial
    │   ├── TutorialScene.js    # guia em quatro páginas
    │   ├── GameScene.js        # loop principal, colisões, HUD e fim de jogo
    │   └── GameOverScene.js    # placar, dica e reinício
    ├── entities/
    │   ├── Player.js           # hemácia, pulo, agachamento e sprites
    │   ├── ObstacleManager.js  # spawn, movimento e limpeza de obstáculos
    │   └── CollectibleManager.js # spawn, movimento e limpeza de itens
    ├── systems/
    │   ├── VitalSigns.js       # oxigênio, dano, distância e pontuação
    │   ├── PhysioState.js      # ciclo repouso/exercício e BPM
    │   ├── SpeedRamp.js        # aceleração progressiva da velocidade
    │   ├── InputController.js  # teclado, mouse e toque
    │   └── MobileLayout.js     # tela cheia, pausa e orientação
    └── ui/
        ├── HUD.js              # BPM, saturação, integridade, score e distância
        ├── MessageBanner.js    # mensagens educativas de colisão
        └── TouchHint.js        # dica visual de controles no celular
Arquitetura
Fluxo de cenas
BootScene -> MenuScene -> TutorialScene
                    \-> GameScene -> GameOverScene
                                      |-> GameScene (reiniciar)
                                      |-> MenuScene (menu)
- BootScene carrega todas as imagens de public/assets e inicia o menu.
- MenuScene apresenta o título e os botões JOGAR e COMO JOGAR.
- TutorialScene explica vida, itens, ameaças e o ciclo fisiológico em quatro páginas.
- GameScene concentra o loop da partida, colisões e transição para o fim.
- GameOverScene mostra causa da morte, distância, pontuação e uma dica educativa, com botões de reinício e menu.
Loop principal
O método update da GameScene executa, em ordem:
1. Atualiza o estado fisiológico (PhysioState).
2. Atualiza a velocidade base (SpeedRamp).
3. Calcula a velocidade efetiva, combinando exercício e boost.
4. Rola o cenário com paralaxe e atualiza os sinais vitais.
5. Atualiza spawn e movimento de itens e obstáculos.
6. Atualiza o HUD.
7. Aplica agachamento e consome o pedido de pulo.
8. Verifica se o jogador morreu.
A velocidade efetiva é:
velocidade efetiva = velocidade base * fator de exercício * fator de boost
Todo deslocamento usa velocidade * delta / 1000, portanto é independente da taxa de quadros.
Entidades e gerenciadores
- Player é um Phaser.Physics.Arcade.Sprite com origem no pé. A hitbox tem 40 px de largura e altura do sprite em pé, e 24 px quando agachado. O sprite muda entre parado, salto e agachado, mantendo a física coerente.
- ObstacleManager acumula a distância percorrida e gera padrões quando atinge o próximo vão. A escolha do padrão depende da velocidade base: obstáculo único, grupo no chão ou patógeno aéreo. Cada obstáculo recebe metadados (kind) e é movido com setVelocityX(-velocidade).
- CollectibleManager gera itens em intervalos decrescentes, com 70% de chance de oxigênio. Cada item recebe metadados (type) e é movido no mesmo padrão.
- Ambos os gerenciadores destroem objetos que saem da tela, evitando acúmulo de corpos físicos.
Regras de estado
- VitalSigns guarda oxigênio, dano, distância, bônus e pontuação. É a única fonte de verdade para o HUD e para o game over.
- PhysioState alterna repouso e exercício, calcula BPM com rampa e expõe fatores de velocidade e consumo.
- SpeedRamp apenas acumula velocidade até o teto.
- InputController converte teclado, mouse e toque em duas intenções: jumpRequested e duckHeld. No toque, a metade esquerda segura o agachamento e a metade direita pula. No mouse, qualquer clique pula.
Colisões
As colisões são registradas com physics.add.overlap e usam metadados para decidir o efeito:
- Item de oxigênio: soma saturação e pontos.
- Item de glicose: soma pontos e ativa boost.
- Obstáculo: aplica dano conforme o tipo, mostra a mensagem educativa no MessageBanner, faz o sprite piscar e respeita a invulnerabilidade de 800 ms.
A morte é verificada por duas condições independentes: oxigênio zerado ou dano máximo atingido. A GameScene garante que finish() só executa uma vez, evitando troca dupla de cena.
UI
- HUD mostra BPM com estado atual, saturação em porcentagem, barra de oxigênio, três ícones de integridade, pontuação e distância. A barra muda de cor quando a saturação fica abaixo de 25%.
- MessageBanner exibe mensagens centralizadas com fade automático.
- TouchHint mostra uma dica de controles por alguns segundos no celular.
Ciclo de vida e limpeza
- GameScene remove o listener de resize no shutdown.
- InputController remove listeners de teclado, ponteiro e blur no shutdown.
- MenuScene e GameOverScene removem listeners de teclado e de resize no cleanup.
- installMobilePause remove listeners de orientação, visibilidade e tela cheia no shutdown.
- O GameOverScene ignora entradas nos primeiros 300 ms, evitando reinício acidental por toque residual.
Balanceamento
Todos os valores vivem em src/config/constants.js. Os principais:
Constante	Valor	Efeito
GAME_WIDTH x GAME_HEIGHT	800 x 450	Resolução lógica, escalada com FIT
GRAVITY_Y	900	Gravidade da física Arcade
GROUND_TOP	410	Altura do topo do endotélio
PIXEL_PER_METER	10	Conversão de pixels para metros
PLAYER.JUMP_VELOCITY	-600	Impulso do pulo
PLAYER.BODY_WIDTH	40	Largura da hitbox
PLAYER.DUCK_BODY_HEIGHT	24	Altura da hitbox agachado
SPEED.BASE	160	Velocidade inicial em px/s
SPEED.MAX	380	Velocidade máxima em px/s
SPEED.ACCELERATION	3,5	Aceleração em px/s por segundo
OXYGEN.MAX	100	Saturação máxima
OXYGEN.DRAIN_PER_METER	1/6	Consumo por metro em repouso
OXYGEN.PICKUP_VALUE	15	Recuperação por oxigênio
BPM.REST / BPM.EXERCISE	75 / 140	Batimentos em repouso e exercício
PHYSIO.REST_MS / EXERCISE_MS	10000 / 15000	Duração de cada fase
PHYSIO.SPEED_FACTOR	1,15	Multiplicador de velocidade em exercício
PHYSIO.OXYGEN_FACTOR	1,3	Multiplicador de consumo em exercício
DAMAGE.MAX	3	Dano que encerra a partida
HIT_INVULNERABILITY_MS	800	Janela de invulnerabilidade após impacto
SCORE.OXYGEN / GLUCOSE	50 / 200	Bônus por item
SCORE.DISTANCE_COEFFICIENT	0,025	Pontos por pixel percorrido
GLUCOSE_BOOST.DURATION_MS	3000	Duração do boost
GLUCOSE_BOOST.SPEED_FACTOR	1,3	Multiplicador do boost
OBSTACLE_GAP.BASE	120	Folga mínima entre padrões
OBSTACLE_GAP.SPEED_FACTOR	1,1	Folga proporcional à velocidade
OBSTACLE_TIERS.GROUP_SPEED	220	Velocidade em que grupos começam
OBSTACLE_TIERS.AERIAL_SPEED	290	Velocidade em que patógenos aéreos começam
OBSTACLE_TIERS.AERIAL_Y	330, 338, 346	Faixa de altura segura dos patógenos
Para deixar o jogo mais fácil, reduza SPEED.ACCELERATION, aumente OXYGEN.PICKUP_VALUE ou reduza OXYGEN.DRAIN_PER_METER. Para deixar mais difícil, faça o inverso e aumente as chances de grupo e de patógeno aéreo.
Conteúdo educativo
Cada elemento do jogo mapeia um conceito cardiovascular real:
- Hemácia: transporte de oxigênio.
- Saturação: oferta de oxigênio disponível para os tecidos.
- Glicose: substrato energético e boost metabólico.
- Ateroma: placa que aumenta a resistência vascular e reduz o fluxo.
- Coágulo: obstrução que eleva a pressão a montante e reduz a perfusão.
- Patógeno: agente que pode desencadear resposta inflamatória e lesão do endotélio.
- Repouso e exercício: aumento da demanda de oxigênio e do débito cardíaco durante o esforço.
- Hipóxia: sem oxigênio, a cadeia respiratória para e a célula não produz ATP.
- Obstrução vascular: ateromas e trombos aumentam a resistência periférica total.
As mensagens de colisão e as dicas de game over ficam em COLLISION_MESSAGES e GAME_OVER_TIPS, em src/config/constants.js. Alterar esses textos não exige tocar na lógica do jogo.
Mobile e PWA
O jogo foi pensado para funcionar bem no celular:
- Metatags de viewport, theme-color e apple-mobile-web-app em index.html.
- Manifesto em public/manifest.webmanifest, com ícones de 192, 512 e apple-touch.
- Pedido de tela cheia ao iniciar partida em dispositivos de toque.
- Tentativa de travar a orientação em paisagem.
- Overlay de "gire a tela" quando o dispositivo está na vertical.
- Pausa automática quando a aba fica oculta ou a orientação fica bloqueada.
- Controles por toque divididos entre as metades da tela.
- Vibração curta no impacto, quando o navegador oferece suporte.
Em iOS, a tela cheia real só acontece quando o jogo é adicionado à Tela de Início; no Safari, o comportamento é limitado pelo sistema.
Verificação
Não há suíte de testes automatizados. A verificação do projeto é feita com:
npm run build
E um roteiro manual:
1. Abrir o menu e iniciar uma partida.
2. Pular, agachar e coletar oxigênio e glicose.
3. Confirmar que o boost de glicose acelera o jogo por 3 segundos.
4. Colidir com cada tipo de obstáculo e verificar dano, mensagem e invulnerabilidade.
5. Deixar a saturação zerar e confirmar o fim por hipóxia.
6. Acumular três pontos de dano e confirmar o fim por obstrução.
7. Reiniciar pelo game over e confirmar que não há listeners ou timers duplicados.
8. Testar no celular: toque para pular, segurar para agachar, girar a tela e trocar de aba.

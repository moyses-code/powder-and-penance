# Powder & Penance

Jogo 2D de sobrevivência em waves, em pixel art e com tema medieval sombrio. Você escolhe uma classe, enfrente tudo que aparecer e tente chegar o mais longe possível.

**[▶ Jogar no navegador](https://moyses-code.github.io/powder-and-penance/)** (teclado e mouse, por enquanto)

![Tela inicial do jogo](imagens/tela-inicial.jpg)

![Partida com a Classic](imagens/partida.gif)

## Sobre o projeto

Estou aprendendo programação e queria aprender fazendo um jogo, me divertindo no processo. A referência são jogos Top‑down arena shooter, como Vampire Survivors e Brotato, e o clima dos monstros vem da franquia Dark Souls, medieval e sombrio.

### Uso do Claude no projeto

- Eu trago a ideia geral, construída e estruturada de acordo com as minhas ideias e definições, ele critica e faz perguntas com base no que passo, e então conversamos até não restar dúvida.
- Eu decido o que entra e o que não entra, quando algo acontece ou não.
- Ele escreve o código de maneira estruturada e documentada. Desta forma eu mesmo consigo mediar e entender o jogo internamente.
- Eu testo o jogo, noto o que somente os jogadores conseguiriam, balanceamento entre classes, diversão e imersão.

Eu não escrevi este código sozinho. Estou aprendendo no decorrer do projeto, e este repositório mostra essa evolução, versão por versão.

## As classes

![As cinco classes](imagens/classes.png)

O ataque é automático, o Jogador escolhe a direção do ataque. A barra do poder enche matando inimigos, e o **Espaço** lança o especial único de cada classe.

| Classe | Arma | Poder |
| --- | --- | --- |
| Classic | Revólver | **Laço:** prende na parede ou no pilar e te puxa sem tomar dano |
| Berserk | Machado grande | **Giro do Machado:** gira enquanto anda e acerta todo mundo em volta |
| Martial Artist | Socos e chutes | **Passo Relâmpago:** tudo fica em câmera lenta e você escolhe cada alvo |
| Mage | Varinha gigante | **Buraco Negro:** não dá dano, mas deixa os inimigos lentos e puxa para um ponto |
| Archer | Arco e flecha | **Chuva de Flechas:** duas rajadas no mesmo lugar |

![Passo Relâmpago do Martial Artist](imagens/passo-relampago.gif)

No nível 5, a Classic ainda escolhe uma trilha: **Pistoleiro** (duas pistolas), **Artilheiro** (metralhadora) ou **Caçador de Feras** (doze de cano duplo).

## Os inimigos

São 3 inimigos comuns: o Penitente, que cerca em grupo, o Lanceiro, que investe em linha reta, e o Besteiro, que atira de longe. Da wave 6 em diante, outros mais fortes podem aparecer, cada um com a sua mecânica:

![Os inimigos avançados](imagens/inimigos-avancados.png)

- **Guardião Oco** (wave 6+): o escudo bloqueia tudo pela frente.
- **Carneiro do Sino** (6+): foge de você e deixa os outros mais rápidos e resistentes.
- **Coveiro** (11+): ergue zumbis sem parar até ser morto.
- **Carrasco** (11+): o golpe abre uma onda de choque no chão.
- **Vulto** (16+): atravessa paredes e só toma dano quando vai atacar.
- **Incensário** (16+): deixa um rastro de fogo por onde anda.

A cada 5 waves, uma porta se abre e leva para outro mapa. Se morrer o jogo reinicia. Só o recorde fica salvo.

## Controles

| Ação | Tecla |
| --- | --- |
| Andar | W A S D |
| Mirar | Mouse ou setas |
| Usar o poder | Espaço (dá para trocar nas Configurações) |
| Escolher melhoria | 1, 2, 3 ou clique |
| Pausar | P ou Esc |

## Evolução

| Versão | O que mudou |
| --- | --- |
| [v0.1](https://github.com/moyses-code/powder-and-penance/releases/tag/v0.1) | Primeiro protótipo: 1 personagem, 3 inimigos, 3 mapas |
| [v0.2](https://github.com/moyses-code/powder-and-penance/releases/tag/v0.2) | 5 classes com poderes, 6 inimigos avançados, porta entre os mapas, som e música |
| [v0.3](https://github.com/moyses-code/powder-and-penance/releases/tag/v0.3) | Inimigos redesenhados e animados, alerta de vida baixa, classes mais equilibradas |
| Em teste | Trilhas da Classic e limite das melhorias |

**Ideias futuras:** trilhas da Mage, versão para celular e refazer o jogo em uma engine especifica, com novas classes, personagens, inimigos e a incrementação de bosses novos.

## Como foi feito

JavaScript puro com Canvas, sem engine e sem instalar nada. Os desenhos, os sons e a música são gerados pelo próprio código, sem arquivos de imagem ou de áudio no jogo. As imagens daqui são só para esta página.

Para rodar no seu computador, abra a pasta no VS Code, instale a extensão **Live Server**, clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Quer entender o código? O [LEIA-ME.md](LEIA-ME.md) mostra onde fica cada coisa, por onde começar a ler e alguns experimentos para fazer.

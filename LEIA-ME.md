# Powder & Penance

Jogo de sobrevivência por rodadas para navegador. JavaScript puro com Canvas, sem engine e sem instalação de pacotes.

## Como rodar no seu computador

1. Abra esta pasta no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Abrir o `index.html` com dois cliques não funciona: o navegador bloqueia módulos JavaScript fora de um servidor.

## Controles

| Ação | Tecla |
| --- | --- |
| Andar | W A S D (duas juntas = diagonal) |
| Mirar | Mouse ou setas |
| Mira automática | Fique 2 s sem mexer o mouse |
| Usar o poder | Espaço, com a barra cheia (a tecla muda em Configurações) |
| Escolher o alvo no Passo Relâmpago | Mouse ou setas, durante a câmera lenta |
| Trocar a carta de classe | A e D, setas do teclado ou clique nas setas |
| Começar com a classe da carta | Enter ou clique em Jogar |
| Direção do Laço | Mouse ou setas (ou o movimento, se mudar em Configurações) |
| Escolher melhoria ou trilha | 1, 2, 3 ou clique |
| Pausar | P ou Esc |

## Onde fica cada coisa

| Arquivo | Responsabilidade |
| --- | --- |
| `js/classes.js` | As 5 classes: atributos, ataque básico e habilidade |
| `js/trilhas.js` | As 3 trilhas da Classic: arma, números e melhorias retiradas |
| `js/configuracao.js` | Números de inimigos, rodadas e experiência |
| `js/principal.js` | Laço principal |
| `js/jogo.js` | Estado da partida e ordem dos acontecimentos |
| `js/entrada.js` | Teclado e mouse |
| `js/camera.js` | O zoom do Passo Relâmpago e que parte da arena aparece |
| `js/teclas.js` | Teclas ocupadas e nomes das teclas |
| `js/mapas.js` | Desenho e cores de cada arena |
| `js/mapa.js` | Colisão e linha de visão |
| `js/navegacao.js` | Como os inimigos contornam paredes |
| `js/interface.js` | Painel, HUD, menus e botões |
| `js/entidades/inimigoBase.js` | O que todo inimigo tem em comum |
| `js/entidades/inimigos.js` | Penitente, Lanceiro, Besteiro e Zumbi |
| `js/entidades/inimigosAvancados.js` | Os 6 inimigos da rodada 6 em diante |
| `js/entidades/habilidades.js` | As 5 habilidades: laço, giro, passo relâmpago, buraco negro e chuva |
| `js/sistemas/preferencias.js` | Escolhas da tela de configurações |
| `js/sistemas/cargaDaHabilidade.js` | A barra que enche com os inimigos derrotados |
| `js/entidades/efeitosDoTiro.js` | O que as melhorias das trilhas fazem quando um tiro acerta |
| `js/entidades/zonas.js` | Brasas e ondas de choque no chão |
| `js/entidades/quedas.js` | O tempo das animações de morte e dos braços que o Zumbi perde |
| `js/entidades/` (demais) | Jogador, projéteis, essências e partículas |
| `js/sistemas/melhorias.js` | As melhorias gerais e das trilhas, o sorteio e o limite |
| `js/sistemas/` (demais) | Rodadas, porta e recorde |
| `js/som/efeitos.js` | A receita de cada som: armas, poderes, inimigos e menus |
| `js/som/sonoplastia.js` | Decide o que soa e evita repetição e excesso |
| `js/som/musica.js` | Compõe a música durante a partida |
| `js/som/temas.js` | Escala, andamento e instrumento de cada mapa |
| `js/som/` (demais) | Peças dos sons, instrumentos, melodia e mesa de som |
| `js/desenho/renderizador.js` | Desenha a partida a cada quadro, inclusive a porta e os avisos de ataque |
| `js/desenho/personagens.js` | O desenho das 5 classes do jogador e das armas delas |
| `js/desenho/sprites.js` | A montagem de todos os personagens em imagens |
| `js/desenho/comuns/` | O desenho e as poses do Penitente, do Lanceiro e do Besteiro, um arquivo para cada |
| `js/desenho/comuns/animacoes.js` | Que animação e que quadro mostrar em cada momento, para todos os inimigos |
| `js/desenho/comuns/armasDosComuns.js` | A lança e a besta |
| `js/desenho/avancados/` | O desenho e as poses do Guardião Oco (com o escudo), do Carneiro do Sino, do Coveiro (com a pá), do Zumbi, do Carrasco, do Vulto e do Incensário, um arquivo para cada |
| `js/desenho/escultor.js` | Monta um personagem peça por peça, com volume, textura e movimento |
| `js/desenho/materiais.js` | Cores e texturas: osso, trapo, aço, malha, penas, lã, bronze, pedra, véu |
| `js/desenho/habilidades.js` | O visual das habilidades |
| `js/desenho/cenario.js` | Chão, paredes e fachada de cada mapa |
| `js/desenho/objetos.js` | Pilares, estátuas, túmulos e fogareiros |
| `js/desenho/atmosfera.js` | Escuridão, luzes, névoa e bordas vermelhas de vida baixa |
| `js/desenho/telaInicial.js` | A paisagem animada do menu |
| `js/desenho/pincel.js` | Ferramentas de desenho usadas por todos os outros |
| `index.html` e `css/estilo.css` | Os textos e a aparência das telas |

Existem dois `habilidades.js`: em `entidades/` ficam as regras e em `desenho/`, o visual.

O Carneiro do Sino se chama `sineiro` no código, porque substituiu o antigo Sineiro.

## Ordem sugerida de leitura

1. `classes.js` e `configuracao.js`
2. `principal.js`
3. `jogo.js`
4. `entidades/jogador.js`
5. `trilhas.js`, `sistemas/melhorias.js` e `entidades/efeitosDoTiro.js`
6. `entidades/habilidades.js`
7. `entidades/inimigoBase.js` e `entidades/inimigos.js`
8. `entidades/inimigosAvancados.js`
9. `sistemas/rodadas.js`
10. `desenho/materiais.js`, `desenho/escultor.js` e depois `desenho/comuns/penitente.js`
11. `desenho/renderizador.js`, começando pela função `desenhar`
12. `som/efeitos.js` e `som/sonoplastia.js`

## Primeiros experimentos

- Em `classes.js`, mude `ataquesPorSegundo` da Classic para 10 e veja o efeito.
- Em `trilhas.js`, mude `NIVEL_DA_TRILHA` para 2 e escolha a trilha logo no começo.
- Em `trilhas.js`, mude `chumbosPorTiro` do Caçador de Feras para 12.
- Em `configuracao.js`, mude `chanceDeAvancados` para 1 e `rodadaInicial` do Carrasco para 1.
- Em `configuracao.js`, mude `vidaDeAviso`, em `ALERTA_DE_VIDA`, e veja as bordas vermelhas mais cedo ou mais tarde.
- Em `configuracao.js`, mude `tempoComPoucos`, em `RESTOS`, para 5 e veja os restos se acumularem no chão.
- Em `mapas.js`, troque alguns pontos por `P` para criar pilares.
- Em `classes.js`, mude `mortesParaCarregar` da Mage para 3 e use o Buraco Negro à vontade.
- Em `desenho/materiais.js`, mude a `quantidade` de ferrugem do `aco` para 0.5 e veja o Lanceiro.
- Em `desenho/comuns/penitente.js`, mude os números de `golpear` e veja outro golpe.
- Em `entidades/inimigos.js`, mude `VIDA_AO_PERDER_BRACO` e veja o Zumbi perder os braços mais cedo ou mais tarde.
- Em `desenho/avancados/vulto.js`, mude `tamanho` em `DEDOS` e veja as garras crescerem.
- Em `configuracao.js`, mude `velocidadeDaFuga` do Carneiro do Sino (`sineiro`) para 90 e tente alcançá-lo.
- Em `som/efeitos.js`, mude os números de `classic` e ouça outro tiro.
- Em `som/temas.js`, troque o `solista` do claustro por `flauta`.
- Em `sistemas/melhorias.js`, copie um item da lista e invente uma melhoria.

## Histórico de versões

A pasta guarda as versões do jogo com o Git. No VS Code, abra **Controle do Código-Fonte**
para ver o que mudou. No terminal, dentro da pasta:

- `git log --oneline` lista as versões, da mais nova para a mais antiga.
- `git diff` mostra o que você mudou e ainda não guardou.
- `git restore .` desfaz tudo que você ainda não guardou.
- `git add .` e depois `git commit -m "o que mudou"` guardam uma versão nova.

Na primeira vez, o Git pede seu nome e e-mail para assinar as versões.

## Som

Música e efeitos têm volume e mudo separados em Configurações.

Todos os sons e a música são calculados pelo próprio código, com a Web Audio do
navegador. O jogo não usa nenhum arquivo de áudio nem material de terceiros.

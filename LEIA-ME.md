# Abadia dos Esquecidos

Protótipo 1 de um jogo de sobrevivência por rodadas. JavaScript puro com Canvas, sem engine e sem instalação de pacotes.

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
| Escolher melhoria | 1, 2, 3 ou clique |
| Pausar | P ou Esc |

## Onde fica cada coisa

| Arquivo | Responsabilidade |
| --- | --- |
| `js/configuracao.js` | Todos os números de balanceamento |
| `js/principal.js` | Laço principal |
| `js/jogo.js` | Estado da partida e ordem dos acontecimentos |
| `js/entrada.js` | Teclado e mouse |
| `js/mapas.js` | Desenho e cores de cada arena |
| `js/mapa.js` | Colisão e linha de visão |
| `js/navegacao.js` | Como os inimigos contornam paredes |
| `js/interface.js` | Painel, menus e botões |
| `js/entidades/` | Jogador, inimigos, projéteis, essências e partículas |
| `js/sistemas/` | Rodadas, melhorias e recorde |
| `js/desenho/` | Personagens, cenário, luzes, tela inicial |

## Ordem sugerida de leitura

1. `configuracao.js`
2. `principal.js`
3. `jogo.js`
4. `entidades/jogador.js`
5. `entidades/inimigos.js`

## Primeiros experimentos

- Em `configuracao.js`, mude `tirosPorSegundo` para 10 e veja o efeito.
- Em `mapas.js`, troque alguns pontos por `P` para criar pilares.
- Em `melhorias.js`, copie um item da lista e invente uma melhoria.

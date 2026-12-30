# Portfólio de Eduardo Botelho

Base estática para o portfólio pessoal, criada com HTML, CSS e JavaScript. Não precisa instalar dependências ou fazer uma etapa de build.

O projeto usa as mesmas linguagens presentes nos seus repositórios públicos e pode ser mantido editando apenas três arquivos: `index.html` para conteúdo, `styles.css` para visual e `script.js` para interações.

## Ver localmente

Abra `index.html` no navegador ou execute um servidor estático na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois, visite `http://localhost:8000`.

## Onde editar

- **Nome, apresentação e sobre:** textos das seções `hero` e `sobre` em `index.html`.
- **Fotos:** o card da Hero usa o avatar público do GitHub em `.portrait-frame`. A seção Sobre usa `img/Group 2.png` em `.about-portrait`. Para trocar qualquer uma delas, altere o `src` da imagem em `index.html`.
- **Projetos:** cada planeta é um botão dentro de `#projetos` em `index.html`. Os títulos, descrições, tecnologias e links do painel ficam no objeto `projects` em `script.js`. Para incluir um projeto, adicione um botão com `data-project` e a entrada correspondente nesse objeto.
- **Jornada:** cada `.journey-row` em `index.html` é um registro. O contador do arquivo acompanha automaticamente a quantidade de linhas.
- **Contato:** seção `#contato` e botões do GitHub em `index.html`. Adicione e-mail ou LinkedIn quando quiser divulgá-los.
- **Cores e detalhes visuais:** variáveis no início de `styles.css`.
- **Movimento e easter egg:** `script.js` e regras de animação em `styles.css`.
- **BT-01:** o retrato vetorial usado nos diálogos de Projetos e Contato está no template `#bt-template` em `index.html`. Na Hero, o robô de corpo inteiro e a xícara seguem a mesma órbita externa no sentido horário e na mesma velocidade; ambos também giram lentamente em torno de si. A ilustração frontal completa está em `img/bt-01-illustrated.png` com transparência. A versão `img/bt-01-rig.svg` tem grupos independentes para antenas, cabeça, lentes, indicador facial, pescoço, tronco, controles, articulações, pernas e pés; cada grupo principal tem um ponto de pivô em `data-pivot`. A xícara é o SVG original `img/coffee-orbit.svg`. As mensagens restantes ficam no objeto `botMessages` e os estados são controlados por `setBot` em `script.js`.
- **Salto para projetos:** o botão `.explore-link` mantém o link `#projetos` como alternativa sem JavaScript ou com movimento reduzido. O efeito usa o Canvas apenas durante o clique.

## Padrão do código

O arquivo `.editorconfig` define UTF-8, quebra de linha LF e indentação de 2 espaços. No CSS, cada declaração fica em uma linha e as regras são agrupadas por seção. No JavaScript, use nomes claros, aspas simples e ponto e vírgula. Os nomes de classes CSS usam palavras separadas por hífen.

Para manter a página leve, as animações usam CSS e as interações usam JavaScript nativo. Não há framework, pacote ou etapa de compilação.

A ênfase em Engenharia de Software, com dados como foco e espaço para outras áreas, segue a direção definida nesta conversa. Nome, localização, avatar e GitHub vieram do [perfil público de Eduardo](https://github.com/edubotelho). Revise a apresentação pessoal antes de publicar.

O mapa de projetos usa uma galáxia original feita com CSS e SVG. A rotação é lenta, os planetas ficam parados para facilitar o clique e a animação respeita a preferência por movimento reduzido. O núcleo abre uma mensagem curta e a troca de planeta aciona um brilho de escaneamento discreto. Os glifos do mapa também são SVG originais e apenas decorativos. As órbitas, o BT-01 e o modo hiperespaço são referências discretas à ficção científica, sem usar arte, marcas ou personagens de jogos ou filmes.

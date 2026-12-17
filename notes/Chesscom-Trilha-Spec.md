# Trilha de Aulas do chess.com — ESPECIFICAÇÃO MEDIDA (17/12) 
Fonte: DOM/CSS de https://www.chess.com/learn (conta logada). Copiar a GEOMETRIA/cores/animação com arte própria (não copiar os SVGs de peças deles).

## Estrutura
- `.learn-path-component` (rolável, altura = viewport − ~92px, largura painel ~300): dentro `.learn-path-scale-container` (flex column-reverse, 290px, transform-origin center top) → um `.learn-path-course-wrapper` por SEÇÃO (NEW→BEGINNER→INTERMEDIATE→ADVANCED), da 1ª embaixo para a última em cima.
- Cada seção: SVG de chão (`.learn-path-pattern-bg`, 260×altura) com `<pattern>` 130×98 (x=50%): `<path M0 0h100v100H0z fill=#262421 transform=scale(1.3 .98)>` + diamante `M50 0 0 50l50 50 50-50Z transform=scale(1.3 .98)` com a cor 400 da seção e opacity .1 → chão de losangos 130×98 (largura 130, altura 98, quadriculado isométrico).
- Cada célula da rede = SVG 130×98 posicionado `left:50%; top:0; transform: translate(x%, y%)` onde x∈{-100%,-50%,0%,...} (±65px) e y em múltiplos de 49px (50%) — blocos consecutivos andam (+50%, −50%) i.e. zigue-zague de ±65px horizontal por 49px vertical; peças decorativas ficam nas células vazias (SVG 130×98 cada, `position:absolute; pointer-events:none`, z-index crescente 14,16,18,20,22...), alternando rei/dama/torre/bispo/cavalo/peão.
- Cabeçalho da seção: `.learn-path-section-start-area` (altura 10rem, z-index 998, abs bottom 0): subtítulo 12px/600 branco ("PRÓXIMA SEÇÃO", capslock) + título grande (heading-small-bold, branco, text-shadow 0 .1rem 0 rgba(0,0,0,.2)).

## Bloco (tile) — dentro de `<g transform="translate(20.72 12.65)">`
- BASE (espessura 3D): `<path class=tile-base>` d="M88.556 33.472v5.757c.042 1.783-.84 3.575-2.645 4.936L50.69 70.706c-3.528 2.66-9.25 2.66-12.778 0L2.69 44.165c-1.826-1.377-2.707-3.196-2.643-5v-5.63c-.064-1.804.817-3.623 2.643-5l35.222-26.54c3.529-2.66 9.25-2.66 12.778 0l35.222 26.54c1.805 1.361 2.687 3.154 2.645 4.937z" (losango arredondado com lateral). transição `fill .8s`, easing cubic-bezier(.2,1,.3,1).
- FACE (topo): `<rect width=60 height=60 x=-30 y=25.4 rx=8 transform="matrix(.8 -.6 .8 .6 0 0)">` (quadrado rotacionado em perspectiva isométrica 2:1), `transition: fill .8s`.
- ÍCONE: `<svg width=35 height=35 x=27 y=15 viewBox 0 0 24 24>` glifo de peça preenchido, `fill: rgba(255,255,255,.5)` (padrão) ; `filter: drop-shadow(0 .1rem rgba(0,0,0,.14))`; ACTIVE/HOVER → branco puro; COMPLETED → cor-75 da seção.
- Opacidade do conjunto: `.tile-tile{opacity:.4}` (futuro = MESMA cor mas a 40%, NÃO cinza) ; COMPLETED/ACTIVE/HOVER = 1; `transition: opacity .5s ease-in-out`.
- Estados (face / base): normal = cor-400 / cor-600; COMPLETED = face cor-300 / base cor-500 (ícone cor-75); ACTIVE (próximo) = face cor-200 / base cor-400 (ícone branco); HOVER = face cor-100 (ou 400 se concluído) / base cor-400. 
- Link `<a>` por bloco (href da lição), cursor pointer.

## Paleta (tokens reais)
aqua(NEW): 75 #CCFFEC · 100 #ADFBD8 · 200 #62F6CA · 300 #26C2A3 · 400 #109888 · 500 #10777C · 600 #09505F
green(BEGINNER): 75 #EBFFBD · 100 #D8FA9D · 200 #B2E068 · 300 #81B64C · 400 #5D9948 · 500 #45753C · 600 #305730
orange(INTERMEDIATE): 75 #FFE5A8 · 100 #FFD591 · 200 #FFA459 · 300 #FA742C · 400 #DC501D · 500 #A93616 · 600 #7A1A0B
purple(ADVANCED): 75 #D5C6FF · 100 #C9ACFF · 200 #9881F2 · 300 #7A66F4 · 400 #5E53D9 · 500 #303D8A · 600 #212E5D
Fundo do painel #262421 (cinza quente); texto escuro #312E2B.

## Balão "Próximo" (`.next-tooltip-tooltip`)
fundo #F8F8F8, radius .5rem, padding .6rem, texto #312E2B (negrito), **glow dourado** box-shadow 0 0 .365rem rgba(247,198,49,.25), 0 0 .75rem rgba(247,198,49,.5); rabinho (triângulo) embaixo centrado (bottom −.7rem); animação `next-tooltip-bounce 1s cubic-bezier(.5,0,.5,1) infinite` (sobe/desce); pointer-events none; fica acima do bloco ACTIVE.

## Rodapé fixo
Título da seção atual (ex.: "Aprenda a jogar") em branco bold ~20px + botão quadrado de lista (ícone lista) + botão verde largo "Próxima Aula" (gradiente verde, borda inferior grossa, texto branco 700); fundo com gradiente escuro (fade da trilha) acima; botão ↓ flutuante quadrado escuro quando o atual sai da tela.

## Lição (tela)
Cabeçalho: seta voltar | ícone+título | alto-falante. Treinador 64px (Rive) à esquerda + balão branco (radius ~16px, texto #312E2B 14–16px/600) com rabinho para o avatar; "Desafio 3/3" + barra verde arredondada + losango verde com glifo (#, +, peça); feedback: balão muda texto, botões "Tentar novamente"/"Próximo".

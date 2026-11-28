---
tags: [brutalchess, pedidos]
---
# Pedidos (log)

Formato: data — pedido → status. Ver [[Contexto]].

## 2026-11-28
- Raio-X: tela interativa ao vivo, aviso de que pode sair, partidas subindo em tempo real → **feito (v35)**
- Impedir mentira em "esta conta é minha" → **feito**: conectar conta
- Verificação parecia golpe/difícil → **feito**: Lichess com login oficial em 1 clique; Chess.com com texto claro ("não pedimos senha")
- Salvar conta conectada e não pedir de novo → **feito** (`S.verAcc`)
- Damas: animação de entrada (VS), setas, lista de lances, desfazer, igual ao xadrez → **feito**
- Damas: arrastar peças → **feito**
- Damas: retratos nos bots (6 bots), destaque das peças que podem jogar → **feito**
- Damas: variantes (Brasileira, Internacional 10×10, Americana, Russa) → **feito**
- Damas: aulas (6 lições interativas) → **feito**
- Captura obrigatória 'bugada' → era a lei da maioria; agora explica na hora → **feito**
- Xadrez: modo personalizar (montar posição, escolher peças de cada lado e bot, iniciar dali) → **feito** (botão 'Personalizar posição' em Jogar; `edOpen()`)
- Damas: rating próprio (Elo, começa 800) e XP proporcional à força do bot (bot fraco dá pouco XP) → **feito** (`S.dmr`)
- Damas: tela de fim (Revanche, Rever lances, Escolher bot) → **feito** (`dmPop`)
- Minigame de plataforma (pular de fase em fase, peças como inimigos, dificuldade crescente); corrigir tiro (peças sobrepostas) → pendente
- Tabuleiro da tela inicial mais realista/estúdio (relevo, destaque) → pendente
- Brilhantes descontados ao reanalisar / contas de outros → **feito**: reanálise nunca desconta; só soma se for o mesmo lado; reparo único do total
- Peças Tripulação bugadas → **feito**: refeitas em 2D (base clássica + acessórios)
- Verificação dá muito trabalho → **feito**: removida; contas analisadas ficam salvas à parte, sem somar no perfil
- Login com Google → explicado: não prova dono da conta de xadrez; serviria só p/ salvar na nuvem (precisa projeto Firebase do Gustavo) → pendente de decisão
- Mostrar foto e nick oficial da conta analisada; destacar no perfil → **feito**
- Olho do lobo bugado (expressão 'h', olhar de lado) → **feito**: 'h' agora usa a expressão de óculos (nst). Fonte do mascote: `dev/mascot4.json`
- Raio-X diferente do Chess.com (rating 738 −210) → **feito**: rating separado por ritmo (Bala/Blitz/Rápida pelo TimeControl), mostra o ritmo mais jogado + os outros
- Análise mais fiel que Chess.com → **feito**: padrão prof. 20 (Máxima 24), Raio-X 15 (Máxima 18), Hash 64, nuvem do Lichess (`cloudEv`) nas 40 primeiras posições, reanálise se a profundidade salva for menor
- Assistir mais 'uau' → **feito**: TV com barra de avaliação ao vivo, relógios, títulos explicados (`TTL`), bandeira, bio, ratings, foto do Chess.com (mesmo nick ou nome real, título precisa bater; `tvAvatar`), narrador Fenrir por ritmo (`tvNarrate`/`tvComment`: blitz fala pouco e empolgado, clássica explica; nunca corta a fala)
- Damas: marcar captura obrigatória antes do clique; aviso só 1x; setas com botão direito → **feito**
- Estrelas 3/2/1 contra bots; só 3★ dá XP cheio e rating (`S.cr`, `S.stars`) → **feito**
- Rating não sobe infinito no mesmo bot: teto = rating do bot + 150 (xadrez e damas) → **feito**
- Arrasto do xadrez com leve atraso → **feito** (transform direto no pointermove, sem filter)
- Chat: centenas de falas/intenções (`AIX`), jogadores (`AIP`), peças, Wikipédia para perguntas gerais (`aiWiki`), contas (`aiMath`), recusa indecente (`AIBAD`); IA real no artifact responde tudo menos indecente → **feito**
- Som de digitação sumiu / delay / som continua ao trocar de aba → **feito**: digitação mais rápida, só na tela inicial, a cada 30–90 s, para ao trocar de tela, também no chat
- Avatares levemente animados e bordas cortadas → **feito**
- Memes prontos famosos no lugar de emojis → pendente (memes costumam ter foto de pessoa real/direitos; ver com Gustavo)
- Dicas do Fenrir repetidas/fracas → **feito**: 120 dicas práticas por nível (`TIPS2`, fonte `dev/tips.py`) × 25 aberturas marrentas; não repete até esgotar; 75% do nível do jogador
- Recarregar a página repetia a fala com som → **feito**: mesma fala, sem som, se recarregar em até 15 min (`S.homeMsg`)
- Som de digitação incômodo → **feito**: seno suave, mais baixo, 1 a cada 3 letras
- Assistir: bandeiras viravam texto 'UA' no Windows → imagem (flagcdn); avatar sem foto = círculo com iniciais e anel dourado p/ titulados; narrador no topo e comentando periodicamente; fala envelhece e some após alguns lances; mate some quando deixa de existir; zera ao trocar de partida → **feito**
- Contas já analisadas: mostrar brilhantes no chip + botão Reanalisar (só partidas novas, rápido; `xRe`, `XS.quick`) também no cartão e no perfil → **feito**
- Borda feia no avatar do perfil → **feito** (imagem com zoom 1.14 e fundo escuro)
- Níveis desbalanceados (nível 11 em 1 dia) → **feito**: `need(L)=150·(L−1)^2.2+50·(L−1)`; 23 níveis; Mestre a partir do 14, Grande Mestre 18, Lenda 23. 5206 XP = nível 5
- Lobo mudo e sem expressões nas partidas lendárias → **feito**: expressões por tipo de lance (`MOOD`), digitação durante reprodução automática, passo 3,4 s
- Xadrez de Tiro: personagem segue o mouse sem segurar → **feito**
- Mais modos engraçados → **feito**: Rei Fujão (`fleeGo`), Brilhante ou Capivarada? (`capbrGo`). Pendente: plataforma estilo 'pular fases' com peças
- Barra de rolagem branca e card do perfil estourando → **feito**: barras escuras finas, menu lateral compacto e sem barra, XP em %
- Chat não entendia 'to de boa'/erros de digitação → **feito**: vocabulário de conversa na correção, desempate certo, 'estou bem' antes de 'como vai', Wikipédia só em pergunta
- Fonte do título 'esfarelada' → **feito**: Unbounded trocada por Sora (Google Fonts) em títulos e números
- Tutorial: som de fundo solto e áspero → **feito**: texto do tutorial digita com som sincronizado; todo som de fala = seno suave, volume ~40% menor
- Tutorial igual para todos os níveis → **feito**: passos por nível (`lv`) e textos por nível (`tl`) em `TSTEPS`; Nunca joguei 14 passos (inclui Aulas), Sei mexer 12, Jogo bem 11 (sem Personalizar), Sou forte 9 (breve, sem Puzzles/Personalizar)
- Composição desktop (sobra à direita, logo pequena, menu sem graça) → **feito**: conteúdo até 1720px centralizado, menu 268px com seções (Jogar e treinar/Aprender/Explorar/Você), item ativo com brilho laranja, logo maior, cartão de sequência, grade sutil no fundo, sem contorno verde de foco; adapta a telas baixas
- Foto de perfil 'Tranquilo' (w_smug, olho bugado) → **feito**: removida; quem usava vira 'Chefe'
- Ao escolher lobo no tutorial, o Fenrir vira aquele lobo e fala uma frase própria (`AVLINES`, 2 por lobo) → **feito**
- Recomendações do que adicionar → respondido no chat
- Registrar tudo no Obsidian e consultar antes → **feito** (esta pasta `notes/`)

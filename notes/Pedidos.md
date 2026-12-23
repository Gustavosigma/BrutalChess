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
- Tabuleiro da tela inicial mais realista/estúdio (relevo, destaque) → **feito** (moldura de madeira, reflexo, perspectiva, flutuação, brilho)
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
- Tutorial iniciante raso → **feito**: 5 mini-aulas jogáveis no próprio tutorial (peão, cavalo, captura, mate, roque; painel `mini`), depois Aulas/Jogar/Puzzles/Análise; Personalizar só no fim
- Lobo no tutorial com fundo/sem animação → **feito**: recortes sem fundo (`avatars.json` modo `c`, gerados por cor exata do fundo) + animação de reação
- Xadrez de Tiro: não dava pra parar de atirar; cursor sumia na pergunta → **feito**: atira só segurando clique/toque/espaço; cursor aparece nas perguntas
- Casas vermelhas presas no tabuleiro → **feito**: marcas da peça cravada agora são removidas individualmente
- Celular: capturadas feias, botões quebrando, chat cobrindo Desistir → **feito**: capturadas agrupadas com contador, botões só com ícone, chat escondido em partidas no celular
- Saudação imprevisível → **feito**: recarregou <30 min = mesma fala sem som; voltou >3h = saudação com som; entre isso = fala nova sem som
- Peças capturadas pretas sumindo no fundo escuro, números sem destaque → **feito**: chips com contorno claro e números em destaque
- Tutorial iniciante mais completo → **feito**: 10 aulas (casas/coordenadas, peão, torre, bispo, cavalo, dama, rei, captura, mate, roque) com exemplo animado, casa-alvo destacada, tabuleiro grande, botões 'Já sei, próxima' e 'Pular aulas de peças'
- Fotos de perfil animadas no seletor → **feito** (respiração + pulinho ao escolher)
- Análise pós-partida lenta → **feito**: até 4 motores em paralelo, limite de tempo por posição (celular 0,65 s, PC 1,1 s; Máxima sem limite) junto com a profundidade, Hash 24 MB no celular; 40 lances ≈ 16 s
- Animações de erro exageradas / brilhante feio → **feito**: sem tremor, sem 'Brutal'; erro = preenchimento suave; brilhante/ótimo = brilho + anel discreto
- Modo online → **feito**: botão 'Jogar online' em Jogar. Com amigo: sala P2P (PeerJS/WebRTC, servidor público 0.peerjs.com), código ou link `?sala=CODE#jogar`, revanche. Aleatório: Lichess Board API (login OAuth com escopo board:play, token em localStorage `bc_lit`, seek casual 10+0/10+5/15+10/30+0). Chess.com não tem API para jogar. Código: `NET`, `p2pHost/p2pJoin/p2pWire`, `liSeek/liPlay`, `PL.net`
- Celular: tela de bots → **feito**: barra fixa 'Jogar contra [bot]' acima do menu (`mCta`), rótulos curtos, avatares e cartões ajustados, botão 'Jogar online' em destaque
- Voz 'Brutal' de volta no brilhante (animação continua suave) → **feito**
- Amigos no site: @usuário, adicionar amigo, convidar para partida → **feito** (presença PeerJS `brutalchess-u-<usuario>`, `S.uname`, `S.friends`, aba Amigos em Jogar online; amigo precisa estar com o site aberto)
- Chess.com: sem API para jogar/rating → explicado; online externo = Lichess
- Imagem principal (rei preto/rei branco) → testada e REVERTIDA: Gustavo prefere o tabuleiro 3D animado. Não trocar o tabuleiro da home. Não mudar o lobo (estilo dele é o certo; só melhorar animação).
- (antes) Imagem principal → agendada (ForgeGUI sem créditos até 08/12; Figma renova 29/11 00:00 UTC)
- Site mais impressionante e que segura a pessoa; lobo interativo → **feito (rodada 1)**: lobo da home com idle animado, entrada animada, toque = expressão + fala (`WOLFPOKE`, `wolfPoke`); cartões 'Continuar' (revanche/próximo bot), 'Meta de hoje' (anel de missões) e 'Sequência' com prêmios em 3/7/14/30/60/100 dias (`STKM`, `stkCheck`, `homeNext`); microinterações em botões/cartões
- Lichess online funcionou (testado pelo Gustavo). Pré-lance no online → **feito**
- Jogar sem login/conta → **feito**: aba 'Rápida' em Jogar online (fila P2P `brutalchess-q-<min>`, 3/5/10 min, `quickMatch`)
- Online travava ao minimizar no celular → **feito**: Lichess reabre o stream ao voltar (`NET.resume`) e ressincroniza; P2P reconecta sozinho (`NET.remoteId`, sala dedicada `brutalchess-g-*` na Rápida), troca 'need/state' e reenvia lances pendentes
- Toque no lobo com expressões aleatórias sem sentido → **feito**: sequência coerente (susto → curioso → bravo → bravo → convite), transição suave e movimento por emoção (`WOLFSEQ`)
- Lichess: partida sumia ao recarregar / travava ao minimizar → **feito**: jogo ativo salvo (`bc_lgid`) e retomado via /api/account/playing; reconexão em focus/pageshow/online + vigia de 15 s sem dados (`NET.beat`)
- Rápida sem ninguém → oferece Lichess após 20 s, com rótulo claro (pedido de disfarçar Lichess como jogadores do site: recusado, explicado)
- Login Lichess parecia estranho → painel de confiança (site oficial, sem senha, só permissão de jogar, desconectar)
- Lobo mais animado → idle contínuo com balanço + reações espontâneas a cada ~16 s
- Título e logo simples/pequenos → **feito**: título gigante com nome em gradiente animado e revelação letra a letra (`greet`), fundo com aura que segue o mouse, brasas flutuando (canvas), 'BRUTAL' fantasma ao fundo, borda em gradiente (`heroFx`); logo do menu maior com wordmark metálico
- Hero exagerado e destoando do resto (quente dentro, frio fora) → **feito**: luz ambiente quente no fundo do site inteiro, cartões/menu em vidro fosco translúcido iguais em todo o site, hero no mesmo material, brasas mais sutis, sem 'BRUTAL' fantasma, nome em âmbar suave
- Pré-lance: peça fica na casa de destino enquanto espera; vale ou volta → **feito** (`drawPre` no Board, classe `.pc.pm`)
- Lichess sem confiança → recomendado Firebase (login Google, perfil na nuvem, pareamento próprio); aguardando Gustavo criar projeto e mandar firebaseConfig. Rápida (sem login) virou aba padrão
- Visual com 'cara de IA' → **feito (rodada 1)**: tema grafite/metal (`--metal`, `--panel`), cantos menores, sem vidro, ícones monocromáticos, números e título metálicos, barras finas prateadas, botões com relevo, textos mais curtos
- Expressões do lobo paradas e sem som → **feito**: animação por emoção em todo lugar (img.fen[data-m]), sons sutis sintetizados (`wolfSfx`: rosnado baixo no bravo, 'oh' na surpresa, risadinha no feliz)
- Ficou sem graça → **feito**: grafite mantido + cor de volta nos ícones com brilho, título com brilho animado, barras/anel em laranja, hover com brilho e reflexo, brasas mais presentes
- Folha de 8 expressões do Fenrir (Figma) → gerada, NÃO usada: estilo diferente do lobo do Gustavo (`dev/art/fenrir_sheet_try.png`)
- Fundo atrás do tabuleiro da home sem graça → **feito**: palco com chão de xadrez em perspectiva (`.hfloor`), foco de luz quente (`.hspot`) e sombra do tabuleiro
- Braços bugados nos retratos (expressão "falando" com mão cortada/solta) → **feito**: t = n para lia, nina, bia, carla, duda, marta, jade, yuki, leo, neide, tonho, caio, rafa, ze. Novos retratos: gerar sem mãos
- Conjunto de peças novo estilo pirata (Figma) → **feito**: "Piratas" original (capitão, capitã, farol, papagaio, cavalo-marinho, marujo × lorde esqueleto, bruxa do mar, canhão, navegador, tubarão, esqueleto). One Piece literal recusado (personagens com direitos)
- Retratos novos: fernanda, dante, omar, lucia → **feito** (`dev/addport.py <ids>` com fig/<id>.png)
- Influencers reais (Gotham, Speed) → não gerar rosto de pessoa real; usar personagens inspirados com nome próprio
- Bots fracos demais pro rating (1100 com lances óbvios) → **feito**: sem lance aleatório acima de 700; escolha entre os 5 melhores dentro de margem de centipeões que cai com o rating (1100 ≈ 51 cp, 1400 ≈ 26, 2000 = 8); chance rara de erro maior (1100 ≈ 2%); nunca larga mate
- Peças Tripulação refeitas como na referência do Gustavo: Staunton de madeira com só 1 acessório (chapéu de palha, laranja, óculos, franja+terno, faixa verde, óculos de aviador) → **feito**
- Braços estranhos nos retratos → **feito**: todos os retratos com zoom em cabeça e ombros (marca `_z`); helena adicionada
- Tempo com acréscimo (3+2, 5+3, 15+10) → **feito** (`PL.inc`, `addInc`)
- Retratos vívidos demais → **feito**: cor suavizada no tom do Gustavo (saturação 60%, contraste menor, fundo puxado pro ardósia com vinheta; marca `_g`; backup em scratchpad/gen/avatars_backup_vivid.json)
- Home "cheiro de IA" por causa das caixinhas → **feito**: layout aberto editorial — topo sem moldura, números e cartões separados só por linhas finas, seções com linha no topo em vez de caixa
- Foto de perfil animada (perfil, menu, partida) → **feito** (`.myav-anim`: respira e balança; pulinho ao passar o mouse)
- Usar foto própria → **feito**: botão "Usar minha própria foto" no seletor (recorte quadrado 256px, `S.avImg`, `S.avatar=custom`)
- Foto aparece pro adversário no online (Rápida, Amigos, Link) → **feito** (`pic` no hi/hi2, `NET.oppPic`)
- Tutorial iniciante travava em "Toque em Aulas" (seletor errado data-v="aulas") → **feito**: aberturas + botão Próximo
- Pré-lance: só 1 lance → **feito**: fila de até 3 pré-lances (`PL.preQ`, `preRun`, `b.vState`), roque arrastando rei até a torre, cancela tudo se um ficar ilegal; vale contra bot e online
- Aulas novas: promoção, en passant, garfo, cravada, espeto, xeque descoberto → **feito** (goal promo/move+sol)
- Retratos infantis → novo estilo "vetor adulto como o Gustavo" (prompts em dev/p2.txt). Lia feita; resto agendado (créditos Figma voltam 30/11 00:00 UTC)
- Letras pixeladas → **feito**: sem filtro sobre texto com gradiente
- Cartões de bots grandes e sem graça → **feito**: avatares redondos de 58px, anel laranja no escolhido, nome e rating embaixo
- Fenrir pouco inteligente → **feito**: IA de verdade no site (Pollinations, grátis, sem chave), com contexto da conversa, do jogador e da partida; regras locais como reserva
- Lichess limitado → **feito**: 3+2, 5+3, opção valendo rating, desafiar o computador do Lichess nível 1–8 (`liAI`)
- Reanálise travava o site → **feito**: leitura e laço cedem a vez para a tela (máx ~80 ms travado)
- 32 novidades → em andamento (ver Roadmap.md)
- Ícones embaçados → **feito**: retratos restaurados do backup nítido, saturação 82% + nitidez (sem vinheta)
- Fenrir parava de responder (limite do serviço) → **feito**: endpoint /openai com referrer, 3 tentativas com espera, alternativa GET, prompt mais humano; reserva local entende "to meio mal"
- Recomendações do que adicionar → respondido no chat
- Registrar tudo no Obsidian e consultar antes → **feito** (esta pasta `notes/`)
- Tabuleiro da home cortado na lateral + barra de rolagem feia → hero sem clip no desktop, scrollbar oculta (v128)
- Agentes: animações novas, online social (chat rápido/empate/série), análise: brilhante em posição vencendo, ótimo exige >3 lances, lobo neutro em partida alheia, som brutal mais baixo (v131)
- Pedido: agente diretor de arte (design) — pausado pelo limite, retomar
- Revisão do diretor de arte aplicada em parte (v133): tabuleiro da home volta no celular, botão laranja com contraste AA, textos cinza legíveis, sem 'Fala, Você', bio do Lichess oculta na TV, caixa alta menos espaçada, minigames sem 12 botões laranja. Pendentes: aulas em lista, perfil vazio, torneios vazio, abas unificadas, retrato Mel, toolbar única na partida mobile
- Pedido: bot de design de peças — Tripulação em 2D flat fiel ao Staunton (brancas = tripulação heroica de chapéu de palha, pretas = vilões), remover set Piratas, revisar sets bugados, 3-4 sets 2D novos, efeitos novos no tabuleiro
- Pedido: retratos todos no mesmo estilo (olhos iguais, traço limpo) + damas sem rabisco → tarefa agendada 30/11 00:10 UTC (Figma) com dm_* em gen/p2.txt
- Pedido: aulas maiores/animadas com voz calma de professor + módulo Raciocínio e foco (agente)
- Pedido: Fenrir com animação de fala fluida + desempenho (agente)
- Peças 2D (v135): Tripulação refeita (brancas heróis chapéu de palha / pretas vilões), Piratas removido, sets novos Neon/Papel/Vitral/Geométrico, efeitos rastro/captura/promoção, painel Aparência estilo seletor com prévia e Salvar
- Precisão: fórmula igual Lichess/Chess.com (média ponderada por volatilidade + harmônica, 1 casa decimal) e usa precisão OFICIAL do Chess.com quando a partida vem da API
- Tripulação v2 fiel à referência (chapéu de palha no rei, tangerina dama, goggles bispo, cavalo loiro de terno, torre brincos+haramaki, peão aviador; pretas vilões roxos) v136
- Tripulação v3: recortada da referência nova do dono (dev/art/tripulacao_ref.png, script dev/cutref.py), 2D suavizado, escala uniforme (v138)
- Tripulação: peças mais largas e maiores (estilo ícone), contorno claro nas pretas, sombra suave (v139)
- Aulas v2 (agente): voz frase a frase com legenda e controles, aulas em passos animadas, módulo Raciocínio e foco (9), finais e estrutura de peões (6)
- Tripulação compacta estilo ícone: corpo encurtado, contorno preto, cores chapadas, bispo sem bolsa, falha do cavalo corrigida (v141)
- Pedido NOVO: contas (Google), tutorial só 1x na criação da conta, painel ADM gigante (mensagem na tela de todos, IA que edita, cores), checar níveis/brilhantes
- Fenrir: animação de fala (FENX), desempenho: Raio-X em worker, Stockfish 1x, avatares divididos em av/ (rodar dev/split_av.py após addport), polimentos (v142)
- ATENÇÃO publicar Artifact: arquivos novos (pieces/*.json, av/*) precisam ir em 'files' — artifact não puxa do repo
- Progressão (v143): 9 bugs (nuvem apagava progresso, partida alheia contava, reanálise inflava, vitória sem 3 estrelas, dica grátis...) + subir de nível animado, escudo de sequência, meta semanal, desafio com handicap, partida do dia, recordes, linha do tempo
- Pedido: professora com nome, voz feminina jovem, sincronia das falas, aulas de movimentos (agente)
- Conta 1x + Painel ADM (Ao vivo, Site, Agente IA, Jogadores, Estatísticas) via login do Claude (v144). Capabilities: user profile, db rules ranking/live/gifts, room, sample, tts
- v94 publicado (rastro desligado no celular)
- Pedido: sugestões de UX (vitrine na home, mobile sem rolar, Stockfish lazy, opções avançadas na análise, Arena Arcade, card compartilhável, veredito pós-partida, chama de sequência, tela online com 3 cartões) → agente feat_ux2
- Retratos estilo único rodando (agente, Figma) — revisar antes de publicar
- Retratos estilo único: 10 feitos (nina tonho bia caio ze carla neide duda rafa leo). Resto (marta edu jade yuki... dm_*, mel e 42 só-letra) quando o crédito Figma voltar 03/12 00:00 UTC; gerar linhas de gen/p2.txt sem fig2/<id>.png
- UX v147: vitrine na home + Raio-X/puzzle do dia/missões, mobile sem rolar, opções avançadas na análise, Arena Arcade (Minigames/960/Damas saíram do menu), aulas com progresso e combo, card de jogador PNG, veredito do Fenrir, chama de sequência + som de moeda, online com 3 cartões e busca de perfil
- Bugs dos vídeos (v148): aulas en passant/garfo, botão Continuar escondido, fundo próprio, peças pretas em tabuleiro escuro, fantasmas na home, vão na barra Jogar, legenda da prévia
- Vídeo 3 (narrado): home trava rolagem no tabuleiro, topo poluído, partida: subir tabuleiro e adversário, controles escondidos → agente
- Profa. Lumi (v149): voz feminina (Francisca/Thalita/Google; TTS airy no artifact), sincronia frase↔seta/lance, aulas de movimento corrigidas (peão completo, cavalo pula, rei/roque regras). Card baixa via capability downloads
- v150: home rola sobre o tabuleiro, topo da home enxuto no celular, partida com tabuleiro/adversário mais altos e controles visíveis
- Vídeo 4 (narrado): tremor das peças, celular mal proporcionado/cara de IA, Jogar espaçoso (quer tipo Chess.com), letras estranhas nas abas, minigames rasos. Pedido de arquitetura: 100dvh + touch-action none no tabuleiro, barra inferior 5 itens (Início/Jogar/Puzzles/Análise/Aprender) + bottom sheet, vibração, cockpit desktop, veredito com 'erros→puzzles', backup JSON → agentes feat_lay e feat_mg2
- Pendentes (02/12): agentes feat_lay (layout mobile/desktop, tremor, fonte pixelizada, papel de parede) e feat_mg2 (minigames, backup, veredito, brilhante c/ aura e voz rara, memes de xadrez) em andamento; retratos restantes 03/12 00:15 UTC (inclui Punk=c_jade, Marta, Edu, Yuki); Firebase aguardando Firestore criado pelo dono
- 02/12: lupa de busca no histórico da Análise (adversário, data, abertura, resultado + filtros). AVER 151.
- 02/12: análise 2 passadas (rápida + profunda só nos lances críticos), até 6 motores, cache; ~2x mais rápida. Precisão calibrada com 37 partidas revisadas no Chess.com (erro médio 7.7→5.4 pts) + busca da precisão oficial do Chess.com quando a partida foi revisada lá. Nomes iguais ao Chess.com (Excelente=!, Ótimo=👍, Livro). Chance perdida mais fiel. Layout etapa 1 (agente) aplicado. AVER 153.
- 02/12: minigames refeitos, backup JSON, veredito estendido, brilhante com aura, memes (agente mg2) aplicados. Análise determinística (go nodes). AVER 154.
- 02/12 PEDIDO: "melhor interação do mundo", renovar tudo com agentes (dono pediu agentes explicitamente): partida mobile limpa + lag + capturadas estilo Chess.com; veredito com textos estranhos; revisão guiada estilo Chess.com (coach animado + voz); novidades em peças/tabuleiro/mecânicas.
- 02/12: removida a precisão oficial copiada do Chess.com (análise só nossa). Símbolos: ! = Ótimo, 👍 = Excelente. Agentes: game, rev, arte, home retomados; novos: motor (NNUE + calibração), online (novos modos + Fenrir Ops no ADM).
- 02/12: símbolos DEFINITIVOS iguais Chess.com: ! = Excelente, 👍 = Ótimo, Livro, Chance Perdida; ordem Brilhante, Excelente, Livro, Melhor, Ótimo, Bom, Imprecisão, Erro, Chance Perdida, Capivarada. Memes com IA: sem créditos (ForgeGUI volta 08/12; Figma no agendamento de 03/12 00:15 UTC, que agora faz memes primeiro).
- 02/12: feat_arte aplicado (7 animações de peça, painel Aparência estilo Chess.com, temas Jade/Obsidiana, peças Jade/Brasa/Staunton(linha)/Brutal, Tripulação corrigida). AVER 155.
- 02/12: feat_home aplicado (home nova com partidas históricas no tabuleiro 3D + eventos raros, painel Hoje, Rival, missões da semana, perfil novo, fontes sem negrito sintético). AVER 156.
- 02/12: feat_rev aplicado (Revisão da Partida estilo Chess.com com Fenrir falando, gráfico interativo, brilhante novo com selo único). AVER 157.
- 02/12: 30 avatares de memes gerados por IA (Pollinations/FLUX) em memes/*.webp. AVER 158. Conectores novos: Pollinations funciona; AICreate sem cota hoje.
- 02/12: feat_online aplicado (partida rápida 1/3/5/10, salas com relógio+QR, correspondência por link, espectador, arena relâmpago, chat rápido, Lichess sem login 1+0/1+1, painel Chess.com novo, Fenrir Ops no ADM com telemetria/notícias/conteúdo automático). Firestore: publicar dev/firestore.rules e ligar FB.tele. AVER 159.
- 02/12: painel Aparência refeito (grade com prévia, abas, aplica na hora; bug data-sp corrigido). AVER 160.
- 02/12: feat_motor (Stockfish 19 NNUE, erro 5.5→4.0 vs Chess.com, 3x mais rápido, livro 12k posições) e feat_game (partida mobile estilo app, capturadas Chess.com, modal resultado novo, veredito de treinador, 1+1, bots recalibrados, lag 3x menor) aplicados. AVER 162. Todos os agentes concluídos.
- 02/12 Personalizar: modal compacto (640px), prévia do tabuleiro em cima (220px) + abas embaixo; Peças antes, Combinações prontas por último e menores. ✅ (não publicado)
- 02/12 Vídeo home: tabuleiro 3D sutil e nítido (sem inclinação forte nem efeito no mouse), barra laranja da legenda removida, selo de sequência maior na linha do CHESS. ✅
- 02/12 Jogar desktop: tabuleiro cabe na altura da tela (barra do jogador não corta mais). Manutenção semanal atualizada p/ build3 (falhou hoje por limite de uso). ✅
- 02/12 PEDIDO (agentes autorizados): QA mobile multi-aparelho + minigames (tiro infinito, plataforma) [m_qa]; harmonia Jogar/bots, login só Google, modal vitória/derrota, dicas de recursos escondidos [m_ux]; voz realista/aveludada + Fenrir falando com boca [m_voz]; marketing/diferencial [m_mkt]. Em andamento.
- 02/12 Home celular: tabuleiro reto (sem inclinação), moldura fina. ✅
- 03/12 Retomados agentes após limite. Novos pedidos: tela de bots estilo app (cabeçalho com balão, grade quadrada por categoria, rodapé Opções/cor/Jogar) [m_ux]; tutorial contextual [m_ux]; Fenrir animado de verdade (cabeça/olhos/boca, sem delay) [m_voz]; toque no número do resumo da Análise leva ao lance [m_qa]; amostra de 3 retratos com detalhe nível app (mel, lia, caio) p/ aprovação [m_art].
- 03/12: Jogar estilo app (cabeçalho bot+balão, grade por categoria, barra Opções/cor/Jogar), login só Google, modal de resultado, dicas de recursos, tutorial contextual.
- 03/12: QA mobile: tiro só no botão Atirar, novo minigame Rei Saltador, pausa global, número da Análise leva ao lance (pílula ›/×), carga 2x mais rápida, barra Jogar não cobre cards.
- 03/12: Personalizar: miniaturas das combinações com casas quadradas (3x2) e peças dentro da casa.
- 03/12: Fenrir animado (mandíbula sincronizada ao áudio, piscar, cabeça, troca sem atraso) + 26 falas gravadas; vozes do sistema filtradas (sem voz feminina com tom grave forçado).
- 03/12: Recursos opcionais (desligados por padrão): Narrador Fenrir + clipe narrado, DNA do Lobo no Perfil (pôster), Detector de Trapaça na Arena, cartão compartilhável, Análise com exemplo/Colar PGN, Perfil com metas.
- 03/12: Jogar com abas Bots/Online/Amigos: partida rápida com ritmo, amigos por @ com status online, desafio com ritmo, link de convite (?add=) que adiciona dos dois lados; modos extras em 'Mais modos'.
- 03/12: 44 bots sem retrato ganharam retrato (neutro+feliz, AICreate grátis; Pollinations recusou); Damas usa bots com retrato completo.
- 03/12: Conta com @usuário único + senha (medidor fraca/média/forte, aceita média+), entrar, troca de nome/@ a cada 14 dias, Google pede @ depois; precisa ativar E-mail/senha e Firestore no Firebase.
- 03/12: Online: corrigido bug da peça voltando (checagem de amigo online roubava a conexão da partida); sem avaliação/dica/desfazer/análise durante partida online; chat escrito; emojis animados reais + aplausos; limitador anti-spam progressivo.
- 03/12: Online: modo Análise bloqueado durante a partida (sai sozinho se estiver ligado).
- 03/12: Online: partida termina quando o tempo do adversário zera (não depende mais do aparelho dele) e, se ele cair por 30s, opção Reivindicar vitória/Esperar.
- 04/12: Online: lances voltam a chegar ao adversário (conexão nova da partida não era usada); @ aceita maiúsculas; erro de senha desativada no Firebase explicado.
- 04/12: Online: chat num botão com contador de mensagens (painel por cima, tabuleiro não encolhe ao digitar), reações pequenas ao lado da foto estilo live, aplausos leves; narração sem voz na partida; voz do Fenrir mais grave/aveludada; grade de bots mais espaçosa.
- 04/12: Online: ao atualizar a página aparece 'Partida em andamento → Voltar à partida' (reconecta e recupera os lances, até 10 min).
- 04/12: Caça a bugs: tela cheia refeita (modais visíveis, iPhone com pseudo tela cheia), duplo clique em modal, timers de puzzle, relógio do bot pausa fora da tela, celular deitado, texto vazando em 320px.
- 04/12: Fim online: placar da série e seu relógio no lugar de 'Sem rating/—'; Análise: botão 'Ver exemplo' sem vazar; PC: lista de bots grande com Jogar fixo embaixo, cabeçalho do bot sem sobrepor.
- 04/12: Conta com senha corrigida (erro de escopo GA impedia criar); Perfil mostra Sair, Editar nome/@ e esconde Google quando logado; testado com Firebase real.
- 12-03 Troca rápida de abas: snapshot da transição cobria a barra; barra fora da transição + sem transição sobreposta. (Perfil/PC pendentes)
- 12-03 Transição de abas (View Transition) desativada: bug de sobreposição persistia.
- 12-03 Perfil enxuto: 7 cards secundários recolhidos (details) e lista de conquistas com rolagem.
- 12-03 Polimento: entrada escalonada das abas, feedback de toque em botões/nav (respeita reduzir movimento).
- 12-03 APK: projeto Capacitor em apk/ + workflow GitHub Actions (gera Release apk-latest) + aviso de atualização no app.
- 12-03 Narrador na partida: tom de treinador (sem futebol), só lances importantes, intervalo longo, botão Gravar removido.
- 12-03 Aula: botão de voz com aviso/estado correto; boca do Fenrir sincronizada com a fala (palavra a palavra). Voz neural pendente.
- 12-03 Home mobile enxuta: sem textos de apoio/selos/novidades/semana; título e espaçamento refinados.
- 12-03 Dicas do Fenrir na partida: até 5 por jogo, 60 dicas sem repetir entre partidas; eventos limitados a 3 por jogo.
- 12-03 Acabamento anti-IA e desempenho: botão sólido, 'Erro grave' no lugar de Capivarada na UI, content-visibility, sem blur no mobile.
- 12-03 Balão do Fenrir: duração proporcional ao texto (6,5–16s), fora do tabuleiro, até 4 linhas.
- 12-03 Lance brilhante sóbrio: removidos raios/brilho neon/faíscas/tremor; fica anel fino + selo.
- 12-03 Boca do Fenrir: sem mandíbula animada nas poses surpreso/bravo (boca já desenhada).
- 12-03 Prévia de efeitos (TEMPORÁRIA, remover quando o dono pedir): card no Perfil; bloco PREVIA_FX no fim do script.
- 12-03 Fenrir de óculos: removida a mandíbula sobreposta (boca dupla).
- 12-03 Brilhante com impacto seco (anel + corte + pancada); confete discreto na paleta da marca.
- 12-03 Boca do Fenrir refeita: geometria medida na pose de óculos, abertura leve (7°) logo abaixo do lábio; todas as poses falam com essa face (idle animado desalinhava).
- 12-03 Boca do Fenrir por pose: óculos, bravo e coroa com mandíbula própria (7°, recorte abaixo do lábio). Surpreso e mão-no-queixo trocam p/ óculos ao falar.
- 12-03 Chat do Fenrir: sem efeito de digitação (cortava/piscava a resposta), indicador de 3 pontos, overflow-x clip, max_tokens 600.
- 12-03 Fenrir: boca antiga ficava desenhada por cima da pose surpreso (traço vermelho) -> limpa ao trocar de pose; piscada removida (pálpebras desalinhadas).
- 12-03 Fenrir: fala por quadros inteiros (fechada/meio/aberta) gerados da própria arte nas poses óculos/bravo/coroa; nada sobreposto.
- 12-03 Fenrir em SVG (prévia, não integrado): dev/fenrir_svg/preview.html — aguardando aprovação.
- 12-03 Removido rascunho dev/fenrir_svg (vetor descartado).
Tela de vitória: fala do bot/lobo não sobrepõe mais, avatar sem animação de pulo, rótulo curto
Entrada: removida listra vermelha do mascote e reduzido tamanho (fonte 220px estava borrada)
APK: login Google desativado no app (WebView não suporta redirect); usar e-mail
Tutorial: sem tremor (altura do texto fixa) e não aparece em login de conta existente (e-mail ou Google já criado)
Tutorial: termina sozinho ao iniciar partida (não manda mais ir a Puzzles)
Progresso salvo na nuvem (Firestore saves/{uid}) para contas com login; regra em notes/firestore-saves.rules.txt
Partida mobile: tabuleiro alinhado ao topo (sem vão de ~140px acima)
APK: login Google nativo (plugin social-login + google-services.json); falta SHA-1 registrado no Firebase
APK: google-services.json atualizado com cliente Android (SHA-1 registrado)
APK: ícone novo do Fenrir (fundo brasa, contorno laranja) em apk/icons
APK: ícone v3 (aura sombria, peças com brilho, lobo maior)
APK: ícone v4 flat (disco laranja + lobo), sem efeitos
APK: ícone v5 (tabuleiro escuro sutil, lobo, BRUTAL, sem laranja grande)
APK: ícone v6 (tabuleiro em losango, moldura laranja, sem texto)
APK: ícone v7 (rei e cavalo brancos atrás do lobo)
APK: ícone v8 com peças 3D renderizadas (three.js) e profundidade
APK: ícone v9 = v7 com rei e cavalo sombreados em 3D
APK: ícone v10 com peças do set brutal (rei e cavalo de pedra)
APK: ícone v11 com peças clássicas (rei e cavalo) sobre chão escuro em perspectiva
APK: ícone v12 (peças clássicas atrás, maiores e inclinadas 20°)
APK: ícone v13 (peças do set maestro, marfim)
APK: ícone v14 centralizado e equilibrado
APK: ícone v15 com dama e torre atrás do lobo
APK: ícone v16 simétrico (lobo centralizado, duas torres iguais), revisado por agente de design
APK: ícone v17 (dois cavalos Maestro atrás do lobo, espelhados, olhando para fora)
APK: tela de entrada compacta (sem rolagem) e login Google nativo com fallback de token e erro visível
Boas-vindas: hero fixo com arte do ícone, fundo brasa, botão Criar conta com destaque, texto curto
Partida: peças capturadas com a cor do lado, tabuleiro ~10% mais baixo
APK: atualização em tempo real (app carrega o site; sw.js cache offline; aviso 'Atualização pronta')
Voz do Fenrir: -8% de volume e ~7% mais lenta/calma
Voz: frases curtas mais fortes, explicações calmas; voz nativa do Android (TTS) nas aulas do APK
- 2026-12-03 Xadrez de Tiro: 2 joysticks no mobile; novo minigame Salto do Cavalo.
- 2026-12-03 Atualização automática silenciosa fora de partida.
- 2026-12-03 Tela de fim de partida/conquista simplificada (sem confete, coroa, chips, marcadores no tabuleiro).
- 2026-12-03 Ícone do APK: adaptive icon 432px, sem borda apagada.
- 2026-12-03 Fenrir do card de nível +6%.
- 2026-12-03 Botão Conferir atualização nas Configurações (web + APK).
- 2026-12-03 Otimização mobile (sem backdrop-filter/animações decorativas).
- 2026-12-03 Peças pretas com contorno claro na lista de aulas.
- 2026-12-03 Personalizar: removidas combinações prontas; miniaturas de tabuleiro com textura em 4x4.
- 2026-12-03 Peças: removidas 9 sets feios; 4 novos (Jade/Brasa/Gelo/Ouro) sobre o Maestro; miniaturas 5x5.
- 2026-12-03 Tela de Puzzles refinada no celular.
- 2026-12-03 Peças: restauradas todas; Brutal/Jade/Brasa/Neon/Papel/Vitral refeitas sobre o Maestro com detalhes temáticos.
- 2026-12-03 Tripulação refeita: Maestro + acessórios vetoriais.
- 2026-12-03 Tripulação: gradientes, brilhos, sombra projetada e detalhes nos acessórios.
- 2026-12-03 Tripulação rebaseada na Merida.
- 2026-12-03 Tripulação original restaurada e recortada no formato da Merida.
- 2026-12-03 Tripulação: busto (rei/dama cortados), maiores, cores chapadas 2D.
- 2026-12-03 Tripulação: originais, só recorte leve.
- 2026-12-03 Tripulação: originais encurtados (rei/dama/bispo) e ampliados, acessórios intactos.
- 2026-12-03 Otimização: script principal externo (app.js) com cache de código; index.html 1,8MB -> 365KB.
- 2026-12-03 Capturadas sempre em clássico; Tripulação com proporções iguais às da Merida.
- 2026-12-03 Tripulação: molde exato da Merida (corpo, torre, bispo, cavalo esquerda só cabeça, peão) + acessórios.
- 2026-12-03 Início: seta do lance e toque para pausar no tabuleiro da home.
- 2026-12-03 Otimização: APK só rebuilda com mudanças nativas; JS minificado; Tripulação original restaurada; mensagem do Google mais clara.
- 2026-12-03 Brilhante: 10 variantes sorteadas por raridade (zoom seguindo a peça, trilha, funk sintetizado, voz grave), com proteção contra enjoo; botões 1-10 na prévia.
- 2026-12-03 Profa. Lumi com rosto (foto) e voz nativa mais natural (voz de rede, tom normal); confete da barra de aula removido.
- 2026-12-03 Fenrir na Revisão: texto aparece palavra a palavra junto com a fala, menos atraso, voz um pouco mais fina e ritmo mais natural.
- 2026-12-03 Fenrir na Revisão: clipe de classe (Imprecisão/Erro) não repete; no máx. 1x a cada 90s e nunca dois em 15s.
- 2026-12-03 App: botão 'Baixar o app mais recente' (instala por cima, mantém conta), aviso de nova versão e APK leve (sem pastas, só carrega o site).
- 2026-12-03 Voz da aula e da revisão para ao sair da tela, trocar de aba ou minimizar o app.
- 2026-12-03 Mais: ajustes rápidos (volume, som, vozes, animações, vibração) e botão Atualizar com versão; avatares de bots sem piscada ao trocar expressão; menos motores no celular; animações pausam em segundo plano.
- 2026-12-03 Corrigido: as 10 variantes de brilhante não apareciam (função antiga sobrescrevia a nova); agora zoom, trilha, partículas, funk e voz funcionam.
- 2026-12-03 Atualização do app dentro do próprio app (baixa e abre o instalador, sem ir ao repositório); permissão de instalação e plugins no APK.
- 2026-12-03 Mais: volume da música (0 = silêncio) e liga/desliga com estado; análise volta a 3 motores no celular.
- 2026-12-09 Brilhante: zoom forte estilo edit (punch-in com giro, recortado), voz BRUTAL normalizada e alta, sem funk; botão Atualizar só aparece quando há atualização.
- 2026-12-09 Offline: chess.js agora local (antes vinha da CDN e quebrava a interface sem internet); cache do app renovado.
- 2026-12-09 Análise: resumo estilo chess.com (gráfico, avatares, precisão em caixas), ícone do Gustavo corrigido, Fenrir com voz única, 'um erro grave'; reações calmas/menores; barra pós-jogo simétrica; sem confete; 22 retratos novos (4 bots novos: Grom, Lobisomem, Elara, Visitante). Calibração: 37 partidas chess.com, erro médio 4,0 pts (motor 7x mais fundo só melhora 0,16).
- 2026-12-09 Puzzles: tela de trilha (casas isométricas, Fenrir dica, rating/sequência, presente a cada 10, botão Resolver); análise: brilhante menos raro p/ <1200 e imprecisões revalidadas com motor mais fundo (regras confirmadas: pontos esperados por rating, 2/5/10/20).
- 2026-12-09 Puzzles: trilha refeita em estilo próprio 'Escalada' (noite/montanhas, medalhões, avatar do jogador, patentes Peão→Rei a cada 10). Análise: gabarito do vídeo (Felix x Slobodarac) 13/17 lances iguais ao chess.com; corrigido sacrifício (Tfc1!! agora brilhante), Ótimo ao capturar peça largada, livro estendido, motor 3-4x mais fundo.
- 09/12: Jogar abre painel de modos (online, bots, amigo, link, 960, torneios, damas), minimalista, sem fundo; botão ‹ volta aos modos; bots neutros na tela de bots; fim da piscada ao trocar de aba.
- 09/12: Painel Jogar em cartões com profundidade + topo estilo chess.com (ritmo e botão Jogar online direto).
- 09/12: Online estilo chess.com (seletor de tempo Bullet/Blitz/Rápida/Personalizado, Começar partida, botões). Pareamento: espera 5–12s por pessoa real; se não houver, bot no nível do rating com nick aleatório, sem conversa. Corrigido: busca continuava ao trocar de aba; Jogar contra bot depois de partida online.
- 09/12: Tela de resolver puzzle no estilo do vídeo: Fenrir com balão (lado que joga + dica do tema), barra rating/sequência/tempo/nível, Opções·Dica·Voltar·Avançar → Reiniciar·Análise·Seguinte, etiquetas Resolvido/Xeque-mate/Vencedor, pontos voando pro rating, tela de nível concluído a cada 10.
- 09/12: Bots do online: tempo humano variado (abertura um pouco mais rápida, meio-jogo mais lento, recaptura/xeque rápido, rating alto mais rápido) e falhas ocasionais (pendurar peça, deixar garfo) conforme rating. PC: Jogar abre direto no layout tabuleiro + painel (abas com ícone, Adversário em espera com relógio).
- 09/12: Fenrir (chat) sem espera de 15s e com busca na Wikipédia (en/pt) para fatos atuais + data de hoje. Resumo da análise: contagens alinhadas sob o avatar/precisão de cada jogador (estilo chess.com). Botão do chat não fica mais coberto.
- 09/12: PC: puzzles direto no tabuleiro com painel à direita (Fenrir+balão, rating/sequência/tempo, ações embaixo); pular puzzle classificado conta como erro; Resumo da análise no PC sem gráfico duplicado e sem botão sobreposto; título do lance sem corte; partida no PC sem setinhas (usa teclado) e só um botão de análise no fim; chat do Fenrir espera o limite da API e tenta de novo (não cai mais em 'não sei responder').
- 09/12: Personalizar no PC estilo chess.com (tabuleiro grande + painel de abas); Atualizar não fecha partida em andamento (espera acabar); lista notes/Pendentes.md para não perder pedidos.
- 09/12: Bots online refeitos: erros proporcionais ao rating, sem trocar peça maior por peão defendido acima de 600, pensam ~5s no meio-jogo.
- 09/12: Início enxuto para iniciantes; miniaturas dos minigames limpas + animação do Salto do Cavalo.
- 09/12: Varredura visual: sequência removida da barra lateral (já está no Início); Detector de Trapaça com miniatura de dois tabuleiros.
- 09/12: Aulas no PC em trilha estilo Aprender do chess.com (tabuleiro + painel com Lumi, fases em losango, Próxima Aula, botão lista).

- 09-12: Trilha Aulas 2D com relevo; metas Perfil; prevFx só dono; voz Lumi .92 + pausa menor.
- 09-12: Avatar Lumi circular (cantos escuros); aba Música direta no Personalizar.
- 09-12: Aulas PC v3 cartão minimalista (paleta tabuleiro, verde concluído, Lumi em card).
- 09-12: Aulas: tabuleiro da trilha mostra posição da aula + prévia no hover; dica da Lumi por aula; painel da lição em cartão; transição entre aulas.
- 09-12: Aulas: estrelas reais + estourinho; Lumi reage a lance fora da estrela; hover sem piscar (debounce) + caminho colorido até a aula sob o mouse; setas de módulo sem misturar aulas (timers limpos, tabuleiro mantido); cores do painel seguem tema do tabuleiro; Revisar em módulo concluído.
- 09-12: varredura 9 telas PC/celular sem erros; referrer policy; window.open noopener.
- 09-12: Aulas trilha v4: paleta fixa (sem marrom do tema), caminho concluído verde permanente até a última aula + troféu da unidade, barra de progresso/XP, total de aulas, CTA Próxima unidade, troca de unidade animada (slide+crossfade, cliques rápidos), transição trilha↔aula, foco de teclado, CSS consolidado.
- 09-12: Aulas PC sem rolagem extra (padding).
- 09-12: Aulas PC: tabuleiro e painel mesma altura em qualquer tela (ltSize), troféu centralizado, trilha cabe no painel (zoom), módulo completo mostra troféu+aulas.
- 09-12: Aulas PC: cartão de prévia ao clicar no nó (Começar/Revisar, XP, status), selo ✓ nas concluídas, ícone colorido por unidade.

- 09/12 Vídeos 8d95ca20/615082ad/5b1f0381: voz Lumi neural, Fenrir sem voz feminina no APK, brilhante cinemático (3 estilos), peças mais fluidas, Jogar/Aulas celular, APK sem scrollbar — entregue.

## 10/12
- Pedido (7 itens, em ordem): 1 Análise fiel chess.com · 2 Aulas paleta :root · 3 Puzzles PC · 4 Início/tabuleiro sem cara de IA · 5 Bots · 6 Personagens grupo1/2 · 7 Segurança/bugs.
- 10/12 Item 1 ENTREGUE: classificação por perda de win% (fórmula Lichess 0.00368208; melhor 0, excelente <2, bom <5, imprecisão <10, erro <20, capivarada ≥20); brilhante = melhor/quase melhor + sacrifício (SEE ou captura imediata na PV/partida), fora de posição já ganha (exceto mate forçado único) e sem recaptura; ótimo = único lance (2º melhor ≥20% pior); chance perdida = não punir erro do rival; precisão Lichess (média ponderada por volatilidade + harmônica). Nomes chess.com: great=Ótimo, excellent=Excelente, blunder=Capivarada. Mais nós (prof. 20 = 5e5/1,5e6), reanálise de saltos de avaliação, cache IndexedDB por FEN (reanálise ~1 s). Validado: Ópera → Nxb5, Rxd7, Qb8+ brilhantes; Jogo do Século → Na4, Be6 brilhantes. Fenrir: sem voz em partidas que não são do usuário (revisão, narrador, Assistir), frases sem repetir (rotação por categoria + frases novas).
- 10/12 Item 2 ENTREGUE (Aulas): trilha e lição usam só a paleta do :root (cinzas quentes e laranja #ff6a2b trocados por --s1..s4/--br/--g/--ink/--mut); fade nas bordas da trilha (nó não fica cortado sob o balão); lição PC ganhou lista da unidade estilo chess.com (✓ concluídas, "Agora", clique abre a aula; some em telas baixas <800px); celular: balão da Lumi rola até a frase lida, avatar fixo, fade inferior.
- 10/12 Perfil ENTREGUE: 2 colunas limpas (lances/partidas/recordes | conquistas em grade de medalhas/conta/ranking), seções secundárias recolhidas, ícones mono; card Brilhantes clicável → lista dos lances brilhantes (miniatura do tabuleiro, lance, partida, precisão; abre a análise no lance); brilhantes salvos por partida (`g.br`). Toasts discretos (sem quadrado amarelo). Revisão: Fenrir fala 1x por lance (voltar/avançar não repete; narrador idem).
- 10/12 Jogar/Bots ENTREGUE (parte 1): grupos em acordeão estilo chess.com (avatar + nome + faixa de rating + "N bots" + coroas; aberto mostra grade 5 col). Nomes: Primeiros Lances, Clube da Praça, Elite do Tabuleiro, Grandes Mestres, Lendas Imortais, Salão dos Campeões, Criaturas da Noite (Vlad, Grom, Lobisomem, Elara, Visitante), Zona Meme, Máquinas de Guerra. Bot Personalizado com barra 100–3000 (nível ao vivo, salvo em S.cbr). Falta: força/erros/tempo/falas dos bots (item 5).
- 10/12 APK atualizar: download nativo (Filesystem.downloadFile), erro com motivo + passo a passo da permissão (Apps › ⋮ › Acesso especial › Instalar apps desconhecidos) + link "Baixar APK" pelo navegador. App carrega o site ao vivo → vale sem reinstalar. Menu Mais: "Personalizar" (Aparência/Efeitos/Movimento) separado de "Configurações" (Sons/Música/Dados).

- 10/12 Análise: texto do coach não some mais; !! único (badge some durante fx); zoom 3D menor e ancorado na borda (não corta peça).
- 10/12 Análise PC: painel ocupa a altura toda, lista de lances rola até o lance atual, barra de botões numa linha; Home/End; setas não navegam no Resumo mobile.
- 10/12 Online: reconexão após refresh/fechar app corrigida (convidado não escutava conexões; retry sobrescrevia conexão aberta); volta automática à partida (<5 min); lance perdido pede estado; premove online testado ok; site e APK usam o mesmo PeerJS.
- 10/12 Partida rápida: refresh dos 2 lados reconecta (id certo salvo; convidado escuta conexões).
- 10/12 Segurança: foto do adversário só aceita data:image base64 válido (fechava XSS por atributo). Varredura de telas PC/mobile sem erros JS nem overflow.
- 10/12 Robô novo (4 grades em dev/art/robo): R2-Xeque (azul), TurboFish (âmbar), Neuron-X (vermelho, aura) e Glitch (verde, peças) trocados pelos SVGs bugados com 4 reações cada; Bot Personalizado agora muda a aura (4 níveis) conforme o rating da barra. Gerador: dev/mkbot.py.
- 10/12 Personalizado: aura cresce contínua com o rating (+4 imagens por faixa), barra com cor por faixa, pontinhos prontos (400…2800) com ímã/clique animado e vibração; antes o app do celular mostrava o robô antigo por cache (atualiza ao reabrir).
- 10/12 Atualização do app: botões saíram de Personalizar; agora em Configurações › Dados › Aplicativo (verifica e diz se há versão nova; botão Baixar só aparece se houver APK novo) e no Mais só com APK novo. Análise em segundo plano: pílula de progresso em qualquer tela + 'Análise pronta · Ver' + notificação do sistema (APK precisa de nova versão com plugin local-notifications; navegador usa Notification).
- 10/12 Análise: curva de pontos esperados agora depende do rating de quem joga (curva mais achatada em rating baixo; padrão Lichess em 2500+); tela fica acesa durante a análise. Limitação: Android/WebView pode pausar o JS com o app fechado; serviço nativo em primeiro plano exigiria novo plugin e teste de build do APK.
- 10/12 Revisão V2: Stockfish 18 NNUE completo (113 MB em 3 partes, cache, progresso; Lite só como fallback rotulado), Pontos Esperados por rating+ritmo, Classificação V2 (0,02/0,05/0,10/0,20), Brilhante com confiança, Ótimo, Chance perdida, teoria só pela base Lichess, mate entregue = capivarada, PGN com FEN corrigido, linha técnica no coach. 42/42 testes; relatório em tests/analysis/RELATORIO.md.
- 10/12 Início refeito (agente): hero 'Jogue. Erre. Entenda por quê.', Jogo rápido (bot certo), atalhos Puzzles/Aulas/Análise, porta de entrada limpa, tutorial interativo novo (lance real, nível, pular/Esc).
- 10/12 (agente) Puzzles PC estilo chess.com (tabuleiro maior, painel limpo, tela 'nível concluído', repetir não conta rating); toasts no canto inferior esquerdo no PC; modais, Mais, Torneios, Assistir, Arena e Perfil sem poluição.
- 10/12 (agente) Jogar: tela 'Partida abortada' (não conta derrota, rating intacto), Desistir vira Abortar antes do 2º lance, telas finais limpas (sem chiado/rachadura), aviso discreto de reconexão, conexão morta detectada (abandono de 30s volta a funcionar), painel de bots com rodapé fixo, tabuleiro maior em 1133, menu ⋯ na partida.
- 16/12: integrados no main — PGN colado analisa a partida certa; Online (fim no Lichess, retomada, botões lado a lado); fim de partida enxuto; nível concluído sem confete; Jogar celular centralizado; Personalizar unificado (Peças/Tabuleiro/Jogo/Animação/Som), Música com play/pausa, Perfil sem CAIXA ALTA + "Comece por aqui"; menu Mais com Personalizar no topo e "Som e animações" numa folha própria.
- 16/12: App em 2º plano — notificação persistente (análise com %, partida online com a vez), 'Análise pronta' abre a revisão; APK novo necessário (serviço em primeiro plano).
- 16/12 (2º lote): análise única (sem rápida/normal/profunda, orçamento fixo igual em todo aparelho); trilha de puzzles em biomas progressivos (vale → bosque → cânion → picos → templo); Aulas com entrada animada, estrelas reais, lance ilegal explicado, cores de acerto/erro e Continuar fixo; Início do celular enxuto + boas-vindas do Fenrir + tutorial sem Home animando; Online P2P com relógio sincronizado e reconexão; fim de partida/minigame/copa no padrão limpo.
- 16/12: trilha com 6 biomas (Vale, Bosque do Rio, Cânion Rubro, Picos Nevados, Templo das Nuvens, Mar de Estrelas), marcos a cada 10/50/100/500/1000, partículas com parallax, mais leve; Aulas sem tremor; encaixe Início/Assistir/Arena.
- 16/12: Análise mais fiel ao chess.com (perda sem viés, perda zero = Melhor, teoria fora da precisão, livro ampliado; 28 testes ok); Assistir/Torneios/Início com encaixe fino.
- 16/12: Análise pelo link (Chess.com/Lichess, com lance e lado), importação limpa, 'você' só quando o nome bate, resumo sem poluição, progresso que não volta; Início/tutorial/Arena/Torneios/Assistir revisados.
- 16/12: Online prioriza pessoas (25 s só gente real, depois oferta de bot identificado como bot, ~25 abaixo do seu rating); força dos bots recalibrada (tabela única Elo→parâmetros, 2000+ não perde mais no tempo); P2P com reconexão automática e relógio sincronizado. Trilha: objetos variados, estátua de peça a cada 10 etapas, textos legíveis, PC 720px, mais fluida.
- 16/12: diagnóstico vs chess.com concluído (tests/analysis/RELATORIO_CHESSCOM.md): rei nunca é brilhante, aviso do Stockfish fora do balão, 52/52 testes com Stockfish 18. Decisão pendente do dono: nomes '!'=Excelente / 👍=Ótimo como no chess.com PT.
- 16/12: identidade visual unificada no app todo (títulos sem CAIXA ALTA, 1 botão primário plano, escala 12/14/16/18/22, raios 8/14, 2 sombras); Torneios em 'Jogar e treinar'; chat no PC virou 'Pergunte ao Fenrir' no menu. Pendente decisão: alinhar --br (#ff5a3a) com o laranja dos botões (#e8532f).
- 16/12: Coach com dados do motor (melhor linha em SAN + motivo concreto: mate permitido/perdido, peça sem defesa, material perdido/ganho, avaliação), Momentos-chave com motivo; resumo leve por partida (abertura, erros por fase, Complicados); Perfil com Últimos 7 dias, tendência de precisão, onde você erra, aberturas, treino e coleções (só com dados suficientes); Meus erros vira fila priorizada com contexto; chips da Análise/Aulas quebram linha no celular; avaliação do Assistir 13px.
- 16/12 Branch `legal`: páginas legais no app (`legalOpen`; links em Mais, Personalizar→Dados, Perfil, onboarding; `#privacidade` etc.), Exportar/Apagar meus dados, diagnóstico desligável, XSS (news https, nmTxt), a11y (diálogos, foco, Tab preso, lance pelo teclado, reduced motion, laranja #d4441f). Notas: `AUDITORIA_LEGAL.md`, `VIABILIDADE.md`.
- 16/12: servidor de análise (server/, fila, cache, prévia+completa, import por link) — não publicado em hospedagem
- 16/12: classificador v5 (Brilhante F1 0.80→0.85, Complicado aproximado, precisão Lichess, nomes PT chess.com)
- 16/12: copyright removido (peças/sons/mp3/memes), voz Lumi melhor; PC 1240px centralizado, jogo sem setas/personalizar no PC
- 16/12: trilha polida + amigos na trilha; aba Amigos (pedidos, chat, perfil) — falta publicar regras Firestore
- 17/12: revisão da análise no PC (tabuleiro maior, painel largo, lobo 96px) + mapa de curso nas Aulas PC
- 17/12: bots com retratos originais restaurados + herói 96px; amigos: feed, gaveta, cartões no Início
- 17/12: painel de análise profissional no PC (abas, lista densa, barra de navegação, PGN)
- 17/12: fim de partida sem pulo, modal com animação, ícones novos, bolinhas persistem, slider sem piscar + raio na barra, PC sem rolagem
- 18/12: desempenho (CPU ociosa Jogar 24→5%, Análise 18→1%, abas 2-4x mais rápidas), precisão 0% corrigida
- 18/12: explicação de sacrifício certa; análise/Raio-X em 2º plano + retomada após atualizar; notificação nova (APK)
- 18/12: brilhante não vale em posição já ganha (≥80% win, ~+2,7)
- 18/12: brilhante exige peça (≥3) e não vale para lance único/obrigatório
- 18/12: Puzzles abre mais rápido (250→~170ms), bugs de clique rápido corrigidos, tabuleiro maior
- 16/12 Dono: ver tudo do chess.com no Edge, foco em animações; não abrir/fechar a janela. Entregue: medição de animações e telas (bots, puzzles, análise) em Chesscom-Referencia.md.
- 17/12 Animação de lance padrão alinhada ao chess.com (med: 200 ms, ease-in-out simétrico) em dev/src.html + index.full.html; build via split.py. Aulas do BrutalChess já têm rastro/brilho na captura; comparação de textos e "+1" ainda pendente. Não commitado.
- 17/12 QA mobile (Edge, 320/360/390/430 px, 10 telas): sem overflow horizontal e sem erro de JS. Alturas: Início ~2030 px, Assistir ~3500 px (lendas 6 cartões em coluna ≈1420 px; lista de partidas 1130 px), Perfil ~2050, Jogar ~1670. Início/Amigos não tem cartão vazio desperdiçado (são 3 cartões úteis). ACHADO: `dev/src.html` está DESATUALIZADO (não tem sc-side etc.); a fonte única real é `dev/index.full.html` (split.py). Editar só o index.full.html. Pendente: encurtar Assistir no celular; medir análise vs chess.com.
- 17/12 Análise: Partida da Ópera no BrutalChess = SF18 NNUE completo, prof. média 23, 24,4 s (desktop); Brancas 98,7% / Pretas 82,7%; Qb8+ Brilhante (bate c/ chess.com). Pretas: 3 Imprecisões + 1 Gafe (não confirmado). chess.com analysis usa "Stockfish 19 Lite" depth ~18-19 com 3 linhas. Game Review do chess.com BLOQUEADO: sessão do Edge expirou (login_and_go) — precisa logar de novo para comparar lance a lance. Único 404 no site: perfil de streamer removido do chess.com (inofensivo).
- 17/12 Selos de fim de partida (coroa verde no vencedor, rei caído + casa rosada no mateado) no tabuleiro da Análise; verificado na Partida da Ópera. Animação do brilhante intacta. Pendente: calibrar brilhante em posição ganha e Forçado (ver Chesscom-Referencia.md).
- 17/12 Ícone do mate refeito (rei em pé, branco no círculo vermelho); __bc.an() p/ depurar classificação; regra brilhante em posição ganha (best+sac>=3).
- 17/12 Selos de fim de partida agora com SVG/cores/posição exatos do chess.com (círculo vermelho c/ rei preto, verde c/ coroa, casas tingidas).
- 18/12: Puzzles visual limpo; aviso do brilhante removido; Raio-X não cobre botão
- 17/12 Início: tilt 3D do tabuleiro suavizado (interpolação por quadro, sem transition). Tutorial: +3 passos (objetivos múltiplos, tempo/dia, aparência: tabuleiro/peças/som) e plano personalizado no fim.
- 18/12: poluição visual removida (trilha, Aulas, menu, logo)
- 17/12 Início: faixa 'Por que o BrutalChess' (4 argumentos; carrossel no celular; some após 3 partidas).
- 17/12 Início: tilt mais forte + brilho que segue o mouse (também com movimento reduzido, metade). Assistir: 'Sobre os jogadores' recolhido (duplicava info). Aulas: unidades em 1 linha no desktop (mais espaço p/ tabuleiro).
- 17/12 Aulas: caminho de progresso com peças em losango isométrico (espessura, concluída verde, próxima laranja com selo 'Próxima aula'), desktop e celular.
- 17/12 Aulas: corrigido painel colapsado em notebooks (1024-1366); cores por unidade, cabeçalho 'Próxima seção', peças decorativas, coach compacto, painel mais alto.
- 17/12 Aulas: treinador com balão branco estilo chess.com e avatar animado (respira, pulinho por frase).
- 17/12 SEGURANÇA: dev/firestore.rules — update de usernames só pelo dono (antes qualquer logado sequestrava o @). PRECISA publicar as regras no Firebase Console (o repo não publica sozinho).
- 17/12 Selos de mate/vitória também no tabuleiro de Jogar (automático pela posição). Animação de lance medida no Brutal: ~201 ms (chess.com 190–200).
- 17/12 Aulas: botão ↓ 'ir para a aula atual', troféu em losango dourado ao concluir, sem peça sobreposta.
- 17/12 Aulas (celular): coach com balão branco também no modo travado.
- 17/12 Aulas REFEITAS do zero: trilha única com as 6 unidades (1ª embaixo), blocos SVG com a geometria medida do chess.com (base 3D + face isométrica, ícone da peça), estados concluído/próxima/futuro a 40%, balão "Próxima" com brilho dourado que pula, chão de losangos, peças 3D (Staunty) nas casas vazias, cabeçalhos de seção, chips que rolam até a unidade, rodapé com seção visível + "Próxima aula" verde + lista, botão ↓/↑, teclado (setas) e aria. CSS antigo (.ltm/.lt-*/ltiso/ltmap) apagado. Lição: cabeçalho do painel (voltar | ícone+título | voz), "Desafio n/m" com barra e losango, treinador com avatar fora do balão branco com rabinho, botão verde.
- 17/12 Lição (PC): progresso 'Desafio n/m' sobe para logo abaixo do treinador, controles de voz discretos, rodapé escuro; coach da trilha some no celular.
- 18/12: menu Mais limpo (sem subtítulos/caixas/linhas)
- 17/12 Vistoria: barra lateral enxuta (secundários em 'Mais'), removido bloco de 4 cards genéricos do Início.
- 17/12 Lição: sem vazio entre treinador e 'Desafio n/m' (margin auto duplicada), balão com ✕ Incorreto/✓ Correto + tremida/pop, cartão de fim de aula (estrelas escalonadas, XP contando, desafios/erros/tempo, próxima aula; estrelas salvas em S.lstars); medidas de lição/puzzles do chess.com nas notas.
- 17/12 Puzzles: balão branco igual à lição (✓/✕ + tremida no erro), rating 30px com delta em pílula (+ verde / − vermelho, agora também no erro), barra de nível com transição, chip de nível duplicado oculto no PC, Tema/Próximo automático no rodapé.
- 18/12: Aulas em capítulos próprios, revisão e marco, 5 bugs corrigidos
- 17/12 Amigos: estado vazio único (ícone, título, texto, Entrar + Adicionar amigo) no lugar de 2 caixas repetidas. Testes 33/33; sweep sem overflow (Edge com 3 abas extras do BrutalChess deu OOM de WASM, ambiente).
- 17/12 Aura: professora pula no acerto e balança no erro; linhas de amigos com hover/press de mola; Rush ganhou botão Começar no rodapé do painel (antes vazio no PC). Medidas do Rush do chess.com nas notas.
- 17/12 Vídeo do dono (análise): animações secas/prévias sem efeito → 'reduzir movimento' do SO desligava tudo; corrigido com opt-in em Personalizar › Animação (rmos), lance Natural por padrão, 54 blocos CSS reduce neutralizados; ícones de classificação chapados (estilo chess.com); rodapé da análise com rótulos em <span.rl>; painel de revisão mais chapado.
- 18/12 Pílulas flutuantes (Raio-X #xPill e análise #anPill) arrastáveis (pillDrag): posição salva em bc_pill_x/bc_pill_an, segurar 0,7 s restaura; padrão escolhe o canto que menos tampa botões. Ícones de classificação v3 (centralizados, cores vivas).
- 18/12: revisão da análise — contador de Brilhante redesenhado com número centralizado e iluminação presa ao algarismo; carregamento ganhou painel de progresso premium e varredura animada sobre o tabuleiro. Aguardando teste visual do dono.

- 18/12: Início — tilt 3D do tabuleiro mais forte; a cena do Gambito Alienígena de Witty_Alien toca um disco voador em órbita ao redor do tabuleiro no sacrifício Nxf7. Testado visualmente no Pages.
- 18/12: análise — resumo móvel abre primeiro no topo, tabuleiro oculto até entrar na revisão e navegação de revisão presa na base; contadores de classificação abrem o lance correspondente. Loader mostra o tabuleiro. Testado com a partida exemplo em 390 px.
- 18/12: polimento — gráfico de rating dos puzzles ganhou pontos acessíveis, tooltip por teclado/toque; feed ganhou remoção dos próprios posts e erros visíveis ao apagar posts remotos; eventos de marcos de rating/nível; cache de avaliação separado por versão de motor e orçamento; análise externa pede consentimento explícito; pequenos ajustes de hierarquia das aulas.
- 18/12 QA: teste de sintaxe do bundle passou; validação manual do resumo, abas, primeiro carregamento, home 3D e UFO, e exclusão de post temporário no feed. O gráfico ficou sem dados de teste porque o perfil de QA não tinha histórico de puzzles.
- 18/12 QA de engine: partida pública de teste foi analisada pelo motor Lite após falha do Stockfish 18 completo neste navegador; a fórmula CAPS2 do Chess.com não é publicada integralmente, então não se promete paridade nos percentuais.
- 20/12: primeira rodada de revisão; retry de puzzles, timer pausado, seleção de bots e cache do SW restrito a assets públicos; validado em navegador móvel/desktop e testes do servidor → concluída. Próxima rodada: restante das telas e dispositivos reais.
- 23/12: fonte dev/index.full.html ressincronizada com app.js/index.html (7 commits do Codex editaram só os gerados)
- 23/12: Aulas no estilo do vídeo: trilha isométrica, lição com balão, estrelas, revisão, fim de aula/curso
- 23/12: desempenho da partida no celular: histórico do chess.js em cache, sem lista escondida, faixa de lances sem layout forçado; medição antes/depois em PERF.md
- 23/12 Bugs das partidas: retomada da partida contra bot, bot parado após online, pré-lance de roque, Dica, empate no tempo sem material, promoção aberta, revanche (modal, bot do dia, finais), copa, resultado fora da tela, empate nas damas. Teste: tests/partida/run.js
- 23/12 Início redesenhado (`#v-inicio.hz`, estilos em `<style id="hz-home">`, JS `hzDay`/`hzSheet`/`hmRender`).
- 23/12 Outras telas na linguagem da Início (`<style id="hz-screens">`; abas do Perfil: `showTab`/`tagTabs`).
- 23/12 Aulas refeitas (vídeo do chess.com como referência, identidade própria): trilha 'travessia do peão' (`a4Trail`/`a4Capture`/`a4Promo`), lição sem balão, nota !!/!/✓, 16 aulas curtas com 2 a 4 desafios (`LS3`). Estilos em `<style id="au4">` (`tv-*`).
- 23/12 Depois da partida: resultado não congela, revisão rápida no celular (`evalEco`, 2 passadas), gráfico do resumo, explicações com formatação (`coachHTML`), avisos sem repetição e fora do tabuleiro. Teste: tests/partida/fim.js
- 23/12 Aulas v2: lição numa moldura só (busto da Lumi, tabuleiro, barra de objetivo `#tvGoal`), peças 3D em `dev/lesson-art/tv/`, trilha com profundidade, rei que tomba no mate, peça capturada voa para a barra, fim de aula com holofote e nível.
- 23/12 Rodada 2 de bugs: Voltar do Android fecha a janela antes; celular deitado (partida `lland`, puzzles e revisão `lside`); avisos no topo; aula "A Torre" cortada; copiar PGN sem permissão.
- 23/12 Tela dos bots: catálogo contínuo com retratos, palco com fala, próximo desafio (`muxList`/`muxHero`, `<style id="hz-bots">`). Revisão: balão troca com `rvSwap`, selo chega com a peça, rastro no toque, gráfico desenha, carregamento sem estourar (`<style id="hz-review">`).
- 23/12: desempenho 2ª rodada: tela não é mais remedida a cada lance; bot escolhe lance com metade do custo (PERF.md)
- 23/12 Perfis refeitos (código `pv*` antes de `maxRun` e estilo `hz-perfil` em dev/index.full.html). Novo: `S.crh` (histórico do rating contra bots) e `S.pfCv` (capa). Corrigido: botões de Treino e coleções do Perfil não faziam nada.
- 23/12: chat com UI otimista, digitando, reações, picker de emojis, prévia/não lidas, banner; push em paralelo, Web Push via sw.js, /test /request /accepted; limites no Durable Object. Regras e Worker aguardam deploy manual
- 23/12 Aulas v3: caminho único de losangos no estilo do vídeo do chess.com (`a4Map`/`a4Draw`/`a4Light`), sem abas; peças ilustradas do conjunto Celtic em `dev/lesson-art/path/`; toque abre a aula direto; lição sem moldura 3D e com balão.
- 23/12 Rodada 3 de bugs: `loadGame` (0-0, variações, resultado, aviso de corte), botões do Raio-X, Enter em buscar conta, mensagem de falha da busca, editor de posição.
- 23/12 Amigos/perfil da pessoa: `openPf` virou perfil completo (capa, números, comparação, atividade); lista única `friendsHtml`/`bindFriends` na aba e na gaveta; favoritos em `S.frFav`; `ask` escolhe o ritmo antes do desafio. Regras do Firestore não mudaram; texto livre do feed só aparece entre amigos.
- 23/12 Tela dos bots v2: tela cheia no celular, capa com o tabuleiro na abertura do bot (`muxCover`), abas por grupo (`muxSpy`), retratos coloridos com nome, busca na capa (`muxFind`), rodapé com tempo/cor e Jogar largo.
- 23/12 Conta/avisos: `cloudInit` rodava antes de `gaLoad` existir e `AC` apontava para o áudio (`let AC`), então a conta só ligava ao abrir Amigos. Agora roda depois do script e usa `window.AC`. `saveLocal` para estado de conversa; `sysNote` avisa pelo sistema com o app Android em segundo plano. Teste: tests/amigos/run.js (emuladores do Firebase).
- 23/12 Avisos: cartão/convites de notificação só no app (`inApp`: nativo ou instalado); aba Avisos (`newsHtml`) sem mensagens de chat, com ações do dia, curtidas, comentários, desafios e conquistas dos amigos. A bolinha das mensagens só some ao abrir a conversa (`SO.nm`).
- 23/12: fluidez geral: pausa de animações fora da tela, Assistir 3x mais rápido, bots sem remontar lista (PERF.md)
- 23/12 Início v2: cartaz do próximo duelo (`hmRender`, `<style id="hz-poster">`), tabuleiro joga sozinho no celular por 40 lances (`HC.left`), abertura da partida com os dois lados (`vsIntro`).
- 23/12 Início v3: placar do duelo (`hmRender`, `hmRivals`), sem tabuleiro no celular. Retratos HD com expressões em `av/hd` (`BCHD`), movimento e piscar por `bcActor`/`BCRIG`, reação por `bcReact`. Bots novos `c_*` e Viking novo.
- 23/12 Aulas: peças próprias (`dev/pecas.py` gera `dev/lesson-art/path/`), casas chanfradas, trilho com marcos e placas de curso; a peça cai na casa ao concluir a aula.
- 23/12 Bots v3: palco limpo sem quadrados (`hz-bots3`), Personalizado na capa (`cusPanel`/`cusSet`), toque e deslize na capa, expressões por contexto (`avMood`, `bcHiM`, `bcPoke`).
- 23/12 Aulas minimalistas: peças e ícones vetoriais próprios em `A4PZ`/`A4GF` (saíram `dev/pecas.py` e `dev/lesson-art/path/`), faixa em curva contínua, anel que corre e pode ser arrastado, abertura e fim de aula refeitos.
- 23/12 Bots v4 (`hz-bots4`): retrato de 96px em círculo grafite, nome e Elo no topo, miniaturas em `av/hd/s` (`bcThumb`), zoom por arte (`BCZ`), troca só com o retrato pronto. As fontes têm 192px: não ampliar retrato acima de ~100px CSS.
- 23/12 APK novo com chave nova (ambiente `android-release` no GitHub). Até a v86 a chave era outra: o app abre `bcApkSwap` e explica a reinstalação única.
- 23/12 Tempo real: ouvintes `fr`/`freq` só com o app visível, perfis dos amigos só em Amigos; sinais de lida sem bloqueio de 6 h; convite único `bcPushInvite`; `cloudSaveFs` (transação, limite de 1 MiB, nova tentativa) e `cloudFlush` antes da reinstalação.
- 23/12 Início v5 (`hz-home5`): cartaz `.hp` com `av/ui/cavalo.svg`, sem retrato nem foto; modos `.hp-m`; puzzle `.hz-pz`. Abertura da partida com retratos de 112px.
- 23/12 Aulas com relevo leve: casas, faixa, placas e botões com espessura e luz, chão de losangos (`a4Floor`, vira bitmap em `a4FloorTo`), peças em volume (`a4Pz`), luz que segue o anel; rolagem mais leve.
- 23/12 Personalizado: barra elétrica `#muxCr` em `cusPanel`, artes originais `av/custom_N_cut.webp`, troca de pose em `cusXf` (abaixa, troca, volta).
- 23/12 Abertura do app: `#bcBoot` (cobertura), fontes em `fonts/`, SDK da conta sem bloquear, `dev/split.py` sobe os estilos e carimba `?v=`/`bc-build` pelo conteúdo, atualização compara `bc-build`. Teste: tests/partida/abertura.js
- 23/12 Início e bots: cavalo sem faixa laranja, títulos sem ponto, "Com amigo", lista de bots abre no título do grupo do bot escolhido.

- 23/12 Fluidez geral: marcadores `data-hz` no lugar de `html/body/main:has()`, miniaturas do Personalizar sob demanda.
- 23/12 Cara de IA: bloco `hz-acabamento` no fim de `dev/index.full.html` (laranja `--ac-pri`, `.cb` sem borda lateral, avisos cobrindo o topo, Damas/Torneios/Assistir/Minigames/Arena). `tvOff()` trata a TV sem conexão.
- 23/12 Notificações: Worker com `/photo` e trecho da mensagem; APK desenha a conversa (`apk/java/BcMessagingService.java`, agente `BrutalChessRich`) e a barra da análise (`bc_progress*.xml`); ícone do cavalo. Troca de conta guarda o progresso da anterior em `bc_prog_<uid>` (`cloudSwap`).
- 23/12 Início no PC (`hz-pc`, só a partir de 901px): cartaz `--ph`, dois tabuleiros iguais `--bs` e lista `.hz-rs`; véu quando há imagem de fundo (`body.cbg`).
- 23/12 Análise v5: bloco `AV:BEGIN/END` e estilos `hz-analise` em `dev/index.full.html`. Vários Stockfish em paralelo (`nEngA`), esforço por etapa (`EVBUD`), precisão `accGame` (CLS_VERSION 9). Saíram o resumo antigo (`.rvs`, `bcMobileSummary`) e o painel com o cavalo.
- 2026-12-23 Fotos dos bots: recorte refeito em 21, original de volta em 51, Jade nova (8 expressões, falas). Script `dev/recorte_bots.py`.
- 23/12 Aulas sem brilhos: tabuleiro de frente com casas de 124 (`A4RW`), aula e nome centrados em casas vizinhas, cor sólida com espessura, placa do curso com par de peças espelhadas.
- 23/12 Puzzles e Bots sem cara de IA: trilha `.tb` (10 casas por nível, cores do tabuleiro do jogador) no lugar da fazenda; Modos em folha; Bots abre no grupo do bot escolhido; Puzzle Rush agora é "Corrida".
- 23/12 Fluidez: 1ª abertura de Aulas mais leve (tabuleiros escondidos em tempo livre, áudio depois do 1º toque).
- 23/12: fim de partida, desistir e abortar refeitos num painel único (`geHead`, `geDock`, `quitSheet`, estilo `hz-fim`); marcas do mate e da vitória redesenhadas; primeiro lance com contagem e aborto automático (`fmLimit`: 15/20/60 s no pareamento, 5 min por link). Teste: `tests/partida/aborto.js`
- 23/12 Aulas: trilha completa abre embaixo (antes ia ao topo); borda do tabuleiro com letras no lugar do vazio; fileiras numeradas, casas em relevo, placa com um traço por aula, faixa que se desenha na abertura (`a4Intro`) e peças que fazem o próprio lance (`a4Idle`); com tudo feito, fala e botão seguem o curso visível (`a4DoneAt`).
- 23/12: resumo da análise compacto (`.avs`), resultado compacto e faixa `#gmEnd` no pós-jogo (`hz-fim`), Jogar refeita (`hz-jogar`, `.jg-*`; saíram os `.ph-*`), "Sala por link" volta a abrir a sala.
- 23/12 Puzzles: caminho ilustrado de volta (sai a trilha em tabuleiro): relevo com degraus e escadas, rios e pontes, lagos, bichos, vilas, casas de pedra com tampo, partículas leves e sombra de nuvem. Código no IIFE `pz_trail`.
- 23/12 Varredura geral: Torneios, Assistir, Minigames, Arena e Personalizar sem ícones em botão, rótulos repetidos, subtítulos de enchimento e caixas.

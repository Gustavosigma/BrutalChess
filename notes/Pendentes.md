# Pendentes (fonte da verdade — ler SEMPRE antes de trabalhar)
Economia de tokens: screenshots só recortados (crop) e no máx. 1 por verificação; grep sempre com cut -c1-200; nunca imprimir linhas minificadas inteiras; respostas curtas.
Atualizar esta lista a cada pedido novo e riscar ao entregar. Nunca depender da memória do chat.

## Abertos
- [x] 10/12 Análise padrão Chess.com COMPLETA (prompt longo): auditoria, Stockfish 18 NNUE completo, EP por rating, Classification V2, detectores !!/!/Miss, livro (base de aberturas), precisão, análise adaptativa, cache, 20+ testes, relatório técnico. Em andamento. → FEITO: SF18 NNUE completo (rede nn-c288c895ea92), PE/Classificação V2/detectores, 42/42 testes (tests/analysis/RELATORIO.md).
- [x] 10/12 MEGA UI (+ remover tudo que faz a pessoa desistir; telas mais fluidas e fáceis): melhorar TODAS as telas (fluidas, bonitas, profissionais, animações/3D impecáveis, sem poluição/bug de IA); bots melhor; Início mil vezes melhor/persuasivo; tutorial melhor; gameplay sem perder conexão; tela de partida ABORTADA; arrumar todas as telas finais. Usar agentes p/ revisar (pedido explícito). → FEITO (3 agentes): Início/tutorial, Jogar/telas finais/abortada/reconexão, Puzzles PC e demais telas.
- [ ] Resíduos MEGA UI: Lichess fim por tempo sem vencedor diz "encerrada pelo servidor"; m_resume pode abrir partida nova após fim; dica "Revisão" cobre barra no celular; Empate quebra linha online 1440; abas Personalizar cortam "Mais" em 360; código do tutorial antigo (TUT/TSTEPS/#tut) sem uso.
- [ ] 10/12 Revisor da Análise: [x P0, x !! dup, x zoom, x painel PC altura/lances auto-scroll/ícones, x teclas no Resumo mobile, x Home/End] P0 texto do coach some (FENX type() x wrapper hide() .rvw); P1 !! duplicado (bAn.fx .mfx + bAn.badge); P1 zoom do brilhante corta peças (Qb8+); P1 painel PC sem altura (Precisão/Bom cortados, Lances 3 linhas sem ícones/sem rolar); P1 celular setas navegam no Resumo; P2 controles duplicados, Home/End; abas cortadas celular; !! na borda cortado; toasts sobre o tabuleiro; avatar 'G' em partida de outro; P3 precisão varia entre execuções; apkver.js 404.
- [ ] 10/12 [x reconexão p2p refresh/fechar, x premove online, x XSS foto do adversário, x varredura erros/overflow ok] Caça de bugs geral; online (rápida/amigos/link/Lichess) funcionando e entre plataformas (site↔APK); não desconectar ao fechar app/atualizar página (retomar); manter pré-lances.
- [x] 10/12 APK: atualizar app falha ("permita Instalar apps desconhecidos" mas a permissão não aparece em Permissões) → corrigir manifest/intent e texto de ajuda. Menu Mais (celular): separar Configurações de Personalização (painel confuso).
- [x] 10/12 Toasts (conquista/XP) com cara de IA (ícone amarelo em quadrado, caixa pesada) → estilo discreto chess.com.
- [x] 10/12 Bots: agrupar estilo chess.com com nomes fortes por grupo (ex.: criaturas — vampiro, ogro, lobisomem juntos); bot personalizável com barra deslizante de nível (sem digitar).
- [x] 10/12 Análise URGENTE: [x] fala 1x por lance; brilhante na análise do PC sem os efeitos 3D da prévia e com 2 símbolos !! duplicados (feio). Agente revisor (pedido explícito) com olhar de usuário novo.
- [ ] 10/12 (prints chess.com Jogar com Bots) Tela Jogar vs bots: painel direito estilo chess.com (coach+balão do bot, nome+rating, categorias em acordeão Novo/Iniciante/Intermediário/Avançado/Mestre com grade de avatares, coroas de vitórias, cadeado; rodapé Opções + cor + botão Jogar grande), menos poluição, relevo/acabamento premium. Também: Início muito mais atrativo/persuasivo nível empresa; Tutorial muito melhor e interativo.
- [x] 10/12 (print Perfil) Perfil com poluição visual → limpar estilo chess.com; card 'Brilhantes' clicável abrindo lista dos brilhantes do usuário (partida, lance, abrir na análise), harmonioso/profissional.
- [x] 10/12 Item 1 Análise fiel chess.com (win% Lichess, brilhante por sacrifício, precisão Lichess, cache FEN, Fenrir mudo em partidas alheias) — ver Pedidos.
- [x] 10/12 Item 2 Aulas paleta :root + lista da unidade na lição.
- [ ] 10/12 Itens 3–7: Puzzles PC · Início/tabuleiro · Bots · Personagens · Segurança/bugs (apkver.js 404 no site).
- [ ] HANDOFF 09/12: 6 agentes caíram por limite de uso SEM entregar. Refazer (um por vez, poupar uso): Puzzles PC (WIP não revisado na branch ag-pz), Aulas cores BrutalChess, caça de bugs, Início/tabuleiro sem cara de IA, Análise fiel chess.com (classificação win% + brilhante por sacrifício, Fenrir sem repetir e mudo em partidas alheias), Bots personalidade + segurança. Brilhante 3D Insano/Voo JÁ entregue (439e622).
- [ ] Novos personagens enviados (2 grades 4x2 de expressões: homem loiro camisa laranja, mulher franja blusa verde, homem dreads camiseta preta, mulher loira pixie brincos) em dev/art/personagens/grupo1.png e grupo2.jpg — recortar em avatares/bots com expressões (neutro, aceno, susto, pensando, joinha, bravo, apontando, rindo, facepalm, entediado, ideia).
- [ ] (09/12, msg longa) Tirar toda 'cara de IA' e poluição visual do site; Início 1 milhão de vezes melhor; tabuleiro mais profissional/maduro; Análise fiel ao chess.com e PRECISA (brilhantes batendo com chess.com, motor forte); lobo não falar repetido nem durante partidas dos outros; bots mais inteligentes com personalidade; melhorar todas interfaces/interações; segurança nível app profissional; site e app.
- [ ] (print nível puzzle 86.png, 09/12) Brilhante: peça ERGUIDA e pousada (pulo/arco, sombra), câmera 2.5D com zoom seguindo a peça até a casa, igual vídeo chessfxs; 2 variantes: Voo (normal, só voa) e 3D Insano. Puzzles PC desarmônico → refazer. Aulas: cores não combinam com BrutalChess, feio, ser mais fiel/melhor que chess.com. Caçar todos os bugs; usar agentes (pedido explícito).
- [x] (vídeos 615082ad/5b1f0381 chessfxs, 09/12) Voz: "tudo horrível", melhor voz possível; na Análise o lobo fala com voz de mulher robótica no celular. Lance brilhante: efeitos fluidos tipo chessfxs (câmera inclina/zoom, casa neon, feixe de ataque, partículas, aura, flash) menos exagerado, como opção. Animações de peças ainda não fluidas como chess.com.
- [x] (vídeo 8d95ca20, 09/12) Celular: remover barra de rolagem lateral; Jogar cabe numa tela sem rolar, compacto e bonito estilo chess.com; Aprender/aulas no celular redesenhar (está horrível); voz da Lumi no celular muito ruim. "Corrija tudo que falta".
- [x] Aulas (PC) trilha estilo Aprender — feito 09/12.
- [ ] Puzzles (PC) igual chess.com: painel direito do mesmo estilo (coach+balão, trilha/progresso, barra de baixo). Dono acha o atual feio/estranho.
- [ ] Poluição visual (varredura 09/12): Análise e Torneios com metade direita vazia no PC; Perfil mostra card "Prévia de efeitos TEMPORÁRIO" a todos (regra: não apagar PREVIA_FX — perguntar se pode esconder p/ não-dono); 3 "Meta" repetidas no Perfil.
- [ ] Arena Arcade: ícones dos minigames confusos → miniaturas animadas simples (tipo thumbnail de vídeo) que mostram o jogo.
- [ ] Análise igual ao vídeo do chess.com: texto do coach digitando, animação fluida entre lances, mesmo layout. (vídeo da análise: pedir de novo se não estiver em uploads)
- [ ] Letras pixeladas no começo (possível Edge + Oswald nos títulos) — localizar.
- [ ] Unificar TODAS as telas de PC no mesmo estilo de painel (jogo, análise, puzzles, aulas, perfil).
- [ ] Modal de fim de partida (Você perdeu/venceu) feio — refazer estilo chess.com.
- [ ] Tutorial / Início — redesign.
- [ ] Voz da Lumi mais humana; voz do Fenrir só funciona no site (no APK não).
- [ ] Aulas no celular: UI pequena demais.
- [x] Fenrir repete a mesma frase em lance errado — variar. (10/12)
- [ ] Chat Fenrir: respondeu "não sei" para "tudo bom" — retry feito, confirmar ao vivo; saudações simples devem ter resposta local.
- [ ] Listas de bugs de QA.

## Referências (vídeos enviados pelo dono)
- 07adec4e-150084.mp4 (09/12): Problemas do chess.com celular — trilha de casas numeradas com avatar, balão do coach no topo, barra rating + sequência (chama) + barra de progresso do nível, botão "Resolva problemas"; no puzzle: balão "Brancas jogam" + dica, rodapé Dica/Voltar/Avançar; ao acertar: "+55" verde, Reiniciar/Análise/Seguinte; tela "Você completou o Nível N!" com Continuar/Compartilhar; "Solucionador Diário" 1-2-3.
- f4912d1d-lv_0_20261204030240.mp4 (04/12): navegação geral chess.com celular — Início (Suas partidas, Amigos, Histórico, Jogar), Problemas (trilha), Aprender (trilha hexagonal de aulas, "Próxima Aula"), Assistir (agenda), Mais (lista de menus).

## Entregues recentemente
- 09/12 Lumi com 746 falas neurais pré-gravadas (Kokoro pf_dora, voice/lumi + index.json; TTS só p/ falas fora do índice). Fenrir no APK: sem voz masculina → boca anima em silêncio (nunca voz feminina). Lance brilhante: Cinemático (câmera inclina/zoom, casa neon, anel, feixe, vinheta, faíscas, flash, !!) / Suave / Clássico em Personalizar › Movimento com prévia. Movimento das peças: início imediato + duração pela distância. Celular: Jogar sem rolar, aulas trilha+lição redesenhadas, APK sem barra de rolagem (precisa APK novo).
- 09/12 Início enxuto (sem faixa ao vivo, destaque do dia, Raio-X, semana, notícias). Minigames sem coordenadas nas miniaturas; Salto do Cavalo ganhou animação.
- 09/12 Bots online: força por rating (ghostCurve), sem entregar peça por peão acima de 600, tempo mais rápido (meio-jogo ~5s). Em 2000 ainda parece 1500 — aumentar profundidade se o dono pedir.
- 09/12 Personalizar no PC estilo chess.com (tabuleiro grande à esquerda, abas e ajustes à direita, controles segmentados).
- 09/12 Botão Atualizar não fecha mais partida em andamento (atualiza ao fim dela).
- [x] Aulas PC: redesign painel trilha (cartão minimalista estilo chess.com, cores harmônicas c/ tabuleiro, avatar Lumi melhor, interação fluida)
- [x] Aulas: ao passar p/ próxima aula a interface não atualiza (trilha/coach/título)
- [ ] Aulas: alvos viram estrelas de verdade; Lumi reage a lance errado; interação mais fluida/bonita
- [ ] Aulas trilha: hover rápido pisca; caminho concluído colorido; harmonia geral da tela (chess.com, colorido, minimalista)
- [ ] Aulas: setas de módulo piscam/misturam aulas; centralizar/simetria; tons do painel seguir tema do tabuleiro (usuário usa marrom)
- [ ] Varredura geral: bugs, poluição visual, segurança (pedido 09-12)
- [ ] Ideias diferencial: destaque/canal de análise (chessSigma), rede social do site (aguardar domínio)
- [x] Aulas trilha v4 (agente): tirar marrom do tema; caminho concluído fixo colorido (não só hover); mais conteúdo; harmonia total, sem poluição
- [x] Aulas PC: tabuleiro menor que painel, troféu desalinhado, trilha vazia/2 nós, nada combina (print 1416px, tudo concluído)
- [x] Aulas PC: ainda simples — elevar (banner da unidade, cartão de prévia no hover, selos ✓, cor por unidade)
- [ ] 10/12 'Faça tudo que falta': fechar todas as pendências abertas + polir tudo (bonito, impecável)
- [ ] 10/12 Conferir TODAS as interfaces (celular/PC): nada bugado, nenhuma palavra cortada/fora do encaixe, otimizado e bonito.
- [ ] 10/12 (vídeo 9c4a3774-150084) Testar todo aparelho/zoom; online funcionar de TODAS as formas (PC↔celular, app em 2º plano sem cair); notificação/análise rodando com app aberto em 2º plano; Puzzles refeito do zero no nível da referência (próprio, sem copiar, sem cara de IA) — dono NÃO gostou do atual; Aulas melhor; animações 3D mais da hora.
- [ ] 10/12 Animações 1000x mais fluidas/insanas nível chess.com; corrigir bugs de animação (imagens cortadas, textos fora das caixas). Publicar cada parte assim que pronta (dono quer ir vendo).
- [ ] Trilha de puzzles ainda fraca: árvores flutuando, cenário feio → refazer 1000x melhor, maduro, sem cara de IA, sem erros
- [ ] Animação do brilhante: peça some às vezes; mais fluida/da hora; balão do brilhante fica atrás da peça e feio; áudio da fala deve tocar no fim, depois da animação; +3 variantes
- [ ] Zero erros: textos fora de botões, espaçamentos, Personalizar (textos/botões/configurações mais variadas, fluidas, inteligentes) → agente de design/harmonia
- [ ] Telas finais/conquista (fim de partida 'Você perdeu', nível concluído etc.) feias, cara de IA, poluídas → agente olhar como pessoa nova e simplificar (print: botão Revanche estourando)
- [ ] Trilha infinita até o total de puzzles (não parar na casa 14); avatar só avança ao ACERTAR puzzle (pular não conta)
- [ ] Aulas: tela pequena demais → mais profissional, harmoniosa, nível chess.com
- [ ] Análise: analisar partida colando o LINK (chess.com/lichess)
- [ ] 10/12 vídeo 8d797a60: análise de PGN abriu OUTRA partida (bug crítico); tirar modos rápida/normal/profunda → análise única real igual chess.com; telas tortas; visual igual ref (efeitos/animações)
- [ ] Diagnóstico lance a lance vs chess.com (karol2150 x Felix2447: precisão 69,6/87,7 vs nossa 75,4/94,6; Ótimo/Excelente/Bom/Livro/Erro/Chance perdida divergem) → corrigir mecanismo, regressão, relatório antes/depois
- [ ] Bots do online fortes demais; priorizar jogadores reais; funcionar em todas plataformas
- [ ] Análise no celular bugada/feia → simplificar, harmônico
- [ ] Aulas insanas: animações fodas no tabuleiro inicial; tudo harmônico sem poluição
- [ ] Dono pediu 50 agentes investigando tudo (agentes bloqueados pelo limite até 17h UTC)
- 16/12: retomar tudo após limite semanal (agentes param no meio).
- 16/12: transformação completa (servidor de análise, classificação Brilhante/Complicado, legal/LGPD, acessibilidade, coach, viabilidade)
- [x] 16/12 Legal: auditoria LGPD/terceiros, páginas Privacidade/Termos/Armazenamento/Licenças/Seus dados, exportar/apagar dados, XSS, acessibilidade WCAG (axe 54→1), viabilidade (branch legal). Dono: preencher [NOME DO RESPONSÁVEL]/[E-MAIL DE CONTATO] e ver pendências em AUDITORIA_LEGAL.md §6.
- 16/12: lembrar Firebase (limite de contas); remover tudo com copyright; hospedar servidor; PC menos esticado/estilo chess.com; trilha mais bonita/cartunesca + amigos na trilha; aba Amigos (adicionar, mensagens, perfil); voz da professora melhor; tela de jogo sem setas/personalizar (menos poluição)
- 16/12: tela de revisão da análise feia/apertada (lobo pequeno, balão grande, espaço sobrando); Aulas no PC feia; Oracle pede CNPJ
- 17/12: sem servidor: otimizar app (abas travando, mais leve); amizade estilo chess.com (feed, painel amigos, interações); bots mais bonitos e variados, separados por nível; melhorar tudo
- 17/12: tela de análise mais fluida/profissional (ref.: abas Análise/Partidas/Explorar, lista de lances com tempo, barra de nav grande, ações Novo/Salvar/Revisar)
- 17/12: fim de partida: tabuleiro dá pulo; modal final com animação de 'sorteio/carregando'; ícones de classificação fracos (cores fortes); bolinhas de lance somem quando bot joga segurando peça; foto do bot personalizado pisca no slider; energia/raio NA barra
- 18/12: notificação 2º plano feia (ícone do app) e demora; análise/Raio-X bugam em 2º plano (app e aba oculta no PC)
- Puzzles: travando ao abrir; otimizar, mais bonito/profissional/maior; bugs ao passar rápido pelas fases
- Tirar toda poluição visual (site inteiro)

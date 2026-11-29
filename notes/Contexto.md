---
tags: [brutalchess, contexto]
atualizado: 2026-11-28
---
# Contexto atual (ler primeiro)

Resumo do estado do trabalho para retomar sem reler código. Pedidos em [[Pedidos]]. Mapa em [[BrutalChess]].

## Preferências do Gustavo
- Respostas em português, diretas, economia máxima de tokens.
- Não desenhar arte própria: usar assets prontos/arte dele. Sem fotos de pessoas reais.
- Voz só em início/tutorial/aulas (estilo "arcade blip" preferido). Nada de voz nas partidas.
- Efeitos sutis; site com cara profissional, não "cara de IA".
- Análise não sobe nível. Capivarada = "brutal/seco".
- Som de hover só na barra lateral e na lista da análise.
- Toda ordem vai registrada em [[Pedidos]].

## Fluxo de trabalho (Claude)
- Fonte de trabalho: `src4.html` no scratchpad → `build3.py` → `/home/user/xeque-lab/index.html` → copiar para `index.html` e `dev/src.html` do repo.
- Patches: `patchNN.py` com `R(a,b)` (troca exata, falha se não achar).
- Teste: Playwright em `localhost:8765` (servidor na pasta xeque-lab).
- Push: `git pull --rebase` antes (a Action de notícias commita sozinha).
- `AVER` (cache dos assets): hoje `108`.

## Estado (v35–v36)
- Raio-X ao vivo: aviso "pode sair desta tela", estatísticas ao vivo (#xLS), lista "Analisadas agora" (#xLive). Clicar numa partida pausa o Raio-X e abre a análise.
- **Verificação removida (dava trabalho).** Raio-X de qualquer conta fica salvo em `S.xs[site:user]` (lista "Contas já analisadas", máx. 8) e NÃO soma no perfil do site. Cartão `xPfCard` mostra foto, nick, título e ratings do perfil oficial (API Chess.com/Lichess) + link. "Destacar no meu perfil" → `S.xpin`, cartão `pfPinCard()` no Perfil.
- (antigo, desativado) "Esta conta é minha" exigia conectar:
  - Lichess: botão **Entrar com Lichess** (OAuth PKCE, client_id `brutalchess-site`, sem escopo; token revogado logo depois).
  - Chess.com: código público `BRUTAL-XXXXX` em Configurações → Perfil → Localização (Chess.com não tem login para sites).
  - Fica salvo em `S.verAcc[site]`; não pede de novo para aquela conta.
  - Sem conectar: a análise roda igual, mas não soma no perfil.
- Filtro de nomes/palavrões: `nameClean()`.

## Damas (v37)
- Motor genérico `DMVAR` (N, rows, back, fly, maj, mid). Bots `DMB` com retrato (índice 7 = id do avatar). Aulas `DMLES`. Estado `DM` (on, vi, hist, les).

## Próximo
- Xadrez: personalizar posição e peças. Minigame de plataforma. Tabuleiro da home com cara de estúdio.
- Agendado 29/11: retratos dos bots (Figma AI) e folha de 8 quadros do Fenrir.

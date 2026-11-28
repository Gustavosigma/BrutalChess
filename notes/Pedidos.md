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
- Recomendações do que adicionar → respondido no chat
- Registrar tudo no Obsidian e consultar antes → **feito** (esta pasta `notes/`)

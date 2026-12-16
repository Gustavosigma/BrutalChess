---
tags: [brutalchess, negocio]
atualizado: 2026-12-16
---
# Viabilidade (resumo honesto)

## Mercado
- **Chess.com** domina: 243 mi+ de membros em dez/2025 e 252 mi+ em mar/2026 [1]. Tem análise, aulas, bots, puzzles e app maduro; o Premium trava a revisão completa.
- **Lichess**: gratuito, sem anúncios, código aberto, banco com mais de 7 bilhões de partidas [2]. Ganhar dele em "grátis" é impossível; ele é parceiro (API, puzzles CC0), não alvo.
- **ChessKid** (infantil, Chess.com): plano Gold pago, foco em escolas [3].
- **Aimchess**: treino por análise das suas partidas; cerca de US$ 8–10/mês ou US$ 58–72/ano [4].
- **DecodeChess**: explica lances com IA; freemium a partir de ~US$ 8/mês [5].
- Conclusão: o mercado é grande, mas os gigantes já oferecem quase tudo. O espaço do BrutalChess é **nicho**, não substituição.

## Público-alvo
Jogador casual brasileiro (12–35 anos), que joga no Chess.com/Lichess pelo celular, não lê inglês com conforto e quer **entender por que perdeu** sem pagar assinatura em dólar.

## Diferencial real
1. **Português primeiro**: voz, aulas, IA e humor brasileiros (Fenrir, "Capivarada"). Os concorrentes traduzem; aqui é nativo.
2. **Raio-X grátis** das partidas do Chess.com e do Lichess, no navegador (Stockfish local, sem custo de servidor).
3. **Personagens e bots** com personalidade + tom de meme: bom para vídeo curto (TikTok/Reels).
4. **Leve e sem login obrigatório**.
Fraquezas: sem base de jogadores própria (online depende de P2P/Lichess), um único dono, nota de precisão diferente da do Chess.com (expectativa do usuário).

## Monetização sem estragar o núcleo grátis
| Opção | Prós | Contras |
|---|---|---|
| **Apoio voluntário (Pix, Apoia.se, Catarse)** | Zero atrito, combina com o grátis | Receita baixa e irregular |
| **Premium leve** (R$ 9–15/mês): análise mais profunda/rápida em lote no Raio-X, relatórios mensais, treinos personalizados das próprias partidas | Cobra por conveniência, não por vitória | Exige login, pagamento (Play Billing/Stripe), política de reembolso e CDC (arrependimento de 7 dias, art. 49) |
| **Cosméticos** (peças, tabuleiros, avatares, vozes) | Sem pay-to-win | Só com arte **própria**: os conjuntos do Lichess CC BY-NC-SA/"não livres" não podem ser vendidos |
| **Escolas/professores** (turmas, relatórios) | Ticket maior, B2B | Venda ativa, LGPD de menores, ECA Digital |
| **Anúncios** | Fácil de ligar | Piora a experiência, exige banner de consentimento, rastreio e regras para menores; contradiz o "sem anúncios" atual. Evitar ou só banner discreto fora do tabuleiro |
Regras: **nada de pay-to-win, nada de caixas de recompensa pagas** (proibidas para menores no ECA Digital [6]), análise básica sempre grátis.

## Custos aproximados (hoje quase zero)
- Hospedagem GitHub Pages: grátis (site até 1 GB, banda ~100 GB/mês de limite flexível). **Risco**: o motor completo (108 MB) e as músicas (54 MB) consomem banda; com milhares de usuários novos por mês vale mover para CDN (Cloudflare Pages/R2, gratuito ou poucos dólares).
- Firebase (plano Spark grátis: ~50 mil leituras e 20 mil gravações por dia); acima disso, pago por uso (centavos por 100 mil operações).
- Domínio .com.br: ~R$ 40/ano. Google Play: US$ 25 uma vez. Apple: US$ 99/ano.
- IA do Fenrir (Pollinations) é grátis e sem garantia; IA paga custaria ~US$ 0,001–0,01 por conversa.
- Maior custo real: **tempo do dono** e moderação do online se crescer.

## Riscos
- **Marcas**: não usar logo/nome do Chess.com/Lichess como se fosse parceiro; já há aviso de não afiliação. "Brilhante", símbolos e cores parecidos com o Chess.com são aceitáveis, mas não copiar ícones/sons deles.
- **GPL/AGPL**: Stockfish (GPLv3) e peças/sons AGPL exigem manter o código-fonte público e a licença visível (feito na aba Licenças). App fechado na loja continua tendo de oferecer o fonte.
- **Licenças NC e não livres** (peças alpha, companion, leipzig, riohacha; sons standard/woodland; CC BY-NC-SA): impedem receita até serem trocadas. Ver `AUDITORIA_LEGAL.md`.
- **Dependência de APIs** de Lichess/Chess.com (limites, mudança de termos) e do PeerJS público.
- **LGPD/ECA Digital**: com login e chat entre desconhecidos, há dever de proteção a menores; multa pode ir a R$ 50 mi por infração no ECA Digital [6].
- **Play Store**: autoatualização com `REQUEST_INSTALL_PACKAGES` é rejeitada na loja.

## Recomendação
Manter grátis, crescer por vídeos curtos e pelo Raio-X em português. Antes de cobrar qualquer coisa: trocar assets NC/não livres, publicar o código-fonte, preencher responsável/contato, e começar por **apoio voluntário + cosméticos próprios**. Premium só se houver ~10 mil usuários ativos/mês.

## Fontes
1. Chess.com, relatórios trimestrais: https://www.chess.com/board-reports/2025-q4 e https://www.chess.com/board-reports/2026-q1
2. Lichess, "End of year update 2025": https://lichess.org/@/Lichess/blog/lichess-end-of-year-update-2025/YRiNKoaQ
3. ChessKid, Gold Membership: https://www.chesskid.com/learn/articles/how-to-buy-upgrade-and-manage-gold-memberships2
4. Aimchess na App Store: https://apps.apple.com/us/app/aimchess-learn-chess-online/id1524941307 ; preços de terceiros: https://www.itechguides.com/products/aimchess/
5. DecodeChess (AlternativeTo): https://alternativeto.net/software/decodechess/about
6. Lei 15.211/2025 (ECA Digital): https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm ; Conjur sobre jogos: https://www.conjur.com.br/2025-out-22/impactos-do-eca-digital-no-segmento-de-jogos-eletronicos/
7. Licenças dos assets do Lichess: https://github.com/lichess-org/lila/blob/master/COPYING.md

---
tags: [brutalchess, legal, lgpd]
atualizado: 2026-12-16
---
# Auditoria legal e de privacidade (16/12/2026)

Base: código real em `dev/index.full.html` (fonte única), `sw.js`, `manifest.json`, `apk/`, `.github/workflows/`. Jurisdição principal: Brasil (LGPD, CDC, Marco Civil, ECA Digital); GDPR para quem acessa da UE.

## 1. Resumo

- **Sem conta, nada sai do aparelho** para o operador: progresso fica em `localStorage`/IndexedDB.
- **Sem cookies próprios, sem anúncios, sem analytics de terceiros, sem pagamentos.** O `measurementId` do Firebase está no config, mas o SDK de Analytics **não é carregado** (0 ocorrências de `firebase-analytics`/`getAnalytics`). Por isso **não há banner de cookies**: só uma nota (aba "Armazenamento e cookies").
- Dados vão a terceiros só quando o usuário usa um recurso opcional: login Google (Firebase), jogo online (PeerJS/WebRTC), Lichess, Chess.com, IA do Fenrir (Pollinations), Wikipedia.
- Telemetria própria (`TELE`): registra visitas por tela, erros, lentidão, abandono, rage/dead clicks com ID aleatório (`bc_sid`). **Na versão pública não é enviada** (`FB.tele=false`); fica em `bc_tele` (máx. 40 sessões). Só é enviada na versão Artifact do Claude (`LIVE.db`, armazenamento da Anthropic). Agora tem opção de desligar (`S.set.noDiag`) e respeita Do Not Track nos dois caminhos.

## 2. Armazenamento local (aparelho)

| Onde | Conteúdo |
|---|---|
| `localStorage.brutalchess2` | Estado `S`: apelido, foto (`avImg`, data URL), nível/XP, partidas, puzzles, aulas, configurações, `uname` e `friends`, contas vinculadas (`myAcc`, `verAcc`, `acc`), **conta Google `S.g` = {uid, email, nome, foto}** quando logado, correspondência (`corr`) |
| `bc_tele`, `bc_sid`, `bc_fsoff` | Telemetria local e ID aleatório |
| `bc_lit` | Token OAuth do Lichess (escopo `board:play`) |
| `bc_xcache` | Cache do Raio-X (partidas públicas baixadas) |
| `bc_mbook`, `bc_live`, `bc_lgid`, `bc_gpend`, `bc_olls`, `bc_on2tc`, `bc_phtc`, `bc_ntfask`, `bc_vox`, `bc_fxdt`, `bcTipsUsed` | Livro de aberturas, partida em andamento, estado de login, preferências |
| `bc_bg` | Imagem de fundo enviada pelo usuário (JPEG data URL) |
| `sessionStorage.bc_li` | PKCE do login Lichess (temporário) |
| IndexedDB `brutalchess` (store `music`) | Músicas que o usuário importou (upload local) |
| IndexedDB `bc-evc` | Cache de avaliações do motor |
| Cache Storage `bc-v2`, `bc-eng-sf18-1` | Arquivos do site (service worker) e do Stockfish (~108 MB) |

## 3. Terceiros: o que recebe cada um

| Terceiro | Gatilho | Dados enviados | Base legal sugerida |
|---|---|---|---|
| **GitHub Pages** (GitHub Inc., EUA) | Sempre (hospedagem) | IP, user agent, URLs (logs do servidor) | Legítimo interesse / Marco Civil art. 15 |
| **Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`) + emojis Noto animados (`fonts.gstatic.com/s/e/notoemoji`) | Ao abrir o site | IP, user agent, referer | Legítimo interesse. **Risco GDPR** (LG München 2022): recomendável hospedar as fontes localmente |
| **cdnjs** (Cloudflare): PeerJS 1.5.4, qrcode-generator 1.4.4, chess.js 0.10.3 (reserva), stockfish.js 10 (reserva) | Online, QR, falhas | IP, user agent | Execução do serviço |
| **jsDelivr / gstatic**: Firebase JS SDK 10.14.1 | Login Google | IP, user agent | Execução do serviço |
| **Firebase Auth + Firestore** (Google, projeto `brutalchess`) | Só com "Entrar com Google" (web: popup/redirect; APK: `@capgo/capacitor-social-login`) | Nome, e-mail, foto, UID Google; `saves/{uid}` = JSON completo de `S` (inclui apelido, foto, e-mail, amigos, contas vinculadas) | Execução de contrato (art. 7º V) |
| **PeerJS Cloud** (`0.peerjs.com`, STUN Google, TURN `*.peerjs.com`) | Rápida, Amigos, Link/sala, Arena, espectadores, presença `brutalchess-u-<usuário>` | ID de peer (inclui @usuário público), IP. **Oponente recebe por WebRTC**: IP, apelido, foto (data URL ≤200 KB validada), lances, emojis, chat livre (`t:'tx'`, ≤140 caracteres, filtrado, limite de taxa), convites/pedido de amizade | Execução do serviço |
| **Lichess** (`lichess.org`, `explorer.lichess.ovh`) | OAuth PKCE, seek/desafio IA, stream de partida, TV, torneios, transmissões, streamers, explorer, cloud-eval, export de partidas, Raio-X | Token (fica no aparelho), lances, FEN, nomes pesquisados, IP | Execução do serviço; termos do Lichess |
| **Chess.com** (`api.chess.com` API pública) | Raio-X, perfis, arquivo de partidas, verificação por campo "Localização" do perfil | Nome de usuário pesquisado, IP | Execução do serviço |
| **Pollinations.ai** (`text.pollinations.ai`) | Chat com o Fenrir (IA) | Pergunta, últimas 8 mensagens, apelido, nível, rating de puzzles/bots, bot/adversário atual e lance | Execução do serviço. **Aviso adicionado no cabeçalho do chat** |
| **Wikipedia** (`pt/en.wikipedia.org`, com `Api-User-Agent`) | Contexto para o Fenrir | Termos de busca | Execução do serviço |
| **flagcdn.com** | Bandeiras na TV/Raio-X | IP | Legítimo interesse |
| **GitHub API / Releases** | APK: checar e baixar atualização | IP, versão | Execução do serviço |
| **wa.me / navigator.share** | Só ao compartilhar | Texto/link escolhido | Ação do usuário |
| **Web Speech** (voz do sistema) | Falas fora do índice pré-gravado | Texto da fala, conforme o navegador (algumas vozes "online" do Chrome/Edge usam servidores do Google/Microsoft) | Ação do usuário |
| **GitHub Actions** (`news.py`) | Diário, servidor | Nenhum dado de usuário (lê feeds públicos) | — |

Contas: só Google (Firebase) e Lichess (OAuth). Pagamentos: **nenhum** (sem política de reembolso). Uploads: foto de perfil, fundo, músicas, backup JSON (todos locais; foto vai para a nuvem e para o oponente P2P).

## 4. O que foi feito nesta branch (`legal`)

- Páginas no app (folha com abas, `legalOpen(aba)`): **Privacidade**, **Termos de Uso**, **Armazenamento e cookies** (nota, sem banner), **Licenças e créditos**, **Seus dados**. Acesso: Mais → "Privacidade e termos"; Personalizar/Configurações → aba Dados; Perfil → "Ajustes e dados" e "Sobre e créditos"; rodapé do onboarding ("Ao continuar, você concorda..."). Links diretos: `#privacidade`, `#termos`, `#cookies`, `#licencas`, `#meus-dados` (servem para a ficha da Play Store).
- **Exportar meus dados**: JSON com todas as chaves `brutalchess*`/`bc*`, IndexedDB (metadados de músicas, sem o binário), cópia da nuvem se logado; token Lichess omitido. No APK grava em Documentos/BrutalChess (fallback cache + abrir).
- **Apagar meus dados**: confirmação com checkbox; apaga cópia na nuvem (`saves/{uid}`, `ranking/{uid}`), revoga token Lichess (`DELETE /api/token`), sai do Google/Firebase, limpa chaves locais do app (só prefixo do app: a origem `gustavosigma.github.io` é compartilhada com outros repos), sessionStorage, IndexedDB e caches `bc-*`; bloqueia regravação no `pagehide`. Se a nuvem falhar, avisa para pedir por e-mail.
- **Diagnóstico anônimo**: chave liga/desliga (`S.set.noDiag`), Do Not Track respeitado também no envio via `LIVE.db`.
- **Segurança (XSS)**: o código já escapava quase tudo (`esc`, `lvTxt`, `textContent`). Corrigido: links de `news.json` só `https://` (antes `javascript:` passaria); nomes vindos de P2P/arena/convites agora passam por `nmTxt` (remove `< > " ' \` & \`); `corrNm` (nomes em links de correspondência) idem. Chat P2P: já filtrado (controle/bidi, 140 caracteres, limite de taxa) e renderizado com `textContent`; foto P2P validada por regex de data URL e tamanho. Teste com payloads em apelido, notícias e nome: nenhuma execução.
- **Acessibilidade**: `lang="pt-BR"`; todo `.modalbg` vira `role=dialog` + `aria-modal` + rótulo pelo título, foco vai para o diálogo, **Tab preso** dentro, foco volta ao fechar (Esc já existia); botões só com ícone ganham `aria-label` (title/ícone); `img` sem alt recebem `alt=""`; selo de classificação no tabuleiro com `alt` = nome (Brilhante, Erro...), não só cor; anel de foco no menu lateral e trilha de aulas; `prefers-reduced-motion` desliga animações decorativas; primário laranja `--ia-pri` de `#e8532f` (3,68:1) para `#d4441f` (4,52:1) com texto branco; `pMode` sem `tablist` inválido; `hmQuick` sem conflito de nome. **Lance pelo teclado** no Jogar: campo invisível que aparece ao receber Tab, aceita `Cf3`, `Dxd4`, `O-O`, `e8=D`, `Nf3` ou `e2e4`, e anuncia os lances (aria-live).
- **axe-core 4 (WCAG 2.0/2.1/2.2 A+AA)**, mesmas telas (início, jogar, partida em andamento, perfil, Personalizar, Mais, onboarding) em 1440×900 e 390×844: **antes 54 ocorrências (43 regras-tela) → depois 1** (balão do bot capturado no meio do fade, transitório). Páginas legais novas: 0.

## 5. Proveniência dos assets

| Asset | Origem / licença | Situação |
|---|---|---|
| `stockfish19.js/.wasm`, `engine/sf18/*` | Stockfish.js 19/18 (nmrugg, Chess.com LLC), Stockfish GPLv3, rede lite sscg13 | OK com GPL: licença em `engine/sf18/COPYING.txt`, links de fonte na aba Licenças |
| `stockfish.js`, `stockfish.wasm*` | Stockfish multivariante (ddugovic) GPLv3 | OK |
| `chess.min.js` | chess.js 0.10.3, BSD-2 | OK |
| Peças cburnett, merida | GPLv2+ | OK |
| Peças california, cardinal, maestro, staunty, dubrovny, icpieces, tatiana, gioco, cooke; sons `lisp` | **CC BY-NC-SA 4.0** | OK enquanto não houver receita. **Bloqueiam monetização** |
| Peças pixel; tabuleiros jpg; sons nes, piano, sfx | AGPLv3+ | OK com fonte aberta |
| Peças chessnut (Apache), fantasy/spatial/celtic (MIT) | Livres | OK |
| ~~Peças alpha, companion, leipzig, riohacha~~ | Não livres | **Removidas** (16/12, branch `copy`); escolha salva cai em cburnett |
| ~~Peças kosal, governor~~ | Origem incerta | **Removidas** |
| ~~Sons `standard`, `woodland`~~ | Não livres | **Removidos**; padrão agora `piano` (AGPLv3+), escolha antiga migra para piano |
| Peças brasa, brutal, caliente, fresca, geo, jade, linha, neon, papel, piratas, tripulacao, vitral; tabuleiros jade/obsidiana | Próprias / IA | Confirmar ferramenta e termos |
| `music/*.mp3` (20 faixas) | Kevin MacLeod, CC BY 4.0 (ID3 confere) | OK: atribuição por faixa na aba Licenças |
| `voice/v*.mp3`, `voice/fenrir` | Piper, voz pt_BR cadu (dataset CC0) | OK |
| `voice/lumi` (746 falas) | Kokoro-82M (Apache 2.0), voz pf_dora | OK. Agora é reserva: a Profa. Lumi prefere voz neural boa do aparelho; voz robótica do sistema nunca é usada (fica só texto) |
| ~~`memes/*.webp`~~ | IA (Pollinations/FLUX), termos incertos | **Removidos**; memes usam os desenhos SVG feitos no app e Fluent Emoji (MIT) |
| `av/c_*`, retratos dos bots, `fenrir*.webp/png`, `ob-hero.webp`, `thumb.png`, `an1/an2.png`, `dev/art/*` | Arte do dono e IA (Figma AI, ForgeGUI) | **Ação do dono**: guardar prova de autoria/termos das ferramentas |
| **Rosto da Profa. Lumi** ("rosto (foto)" em Pedidos 03/12) | Desconhecida | **Ação do dono**: confirmar que não é foto de pessoa real sem autorização |
| `av/l_*` (lendas) | Wikimedia Commons (domínio público; Lasker CC BY-SA 3.0 DE; Marco Aurélio CC BY-SA 4.0) e ilustrações | OK, creditado |
| `av/e_*`, `av/m_*`, `av/f_*` | Fluent Emoji 3D (MIT), Open Peeps (CC0), Bottts/DiceBear | OK |
| Bots "inspirados" (Don Corleão, Sr. Sigma, Moai, Shinobi, Guerreiro Ki) | Paródia/homenagem | Risco baixo; evitar nomes/imagens de marcas registradas |
| ~~`brutal.mp3`, `sounds/brv*.mp3`~~ | Desconhecida | **Removidos** (lances brilhantes ficam só com o som sintetizado) |
| `boards/*.jpg` (exceto jade/obsidiana) | Lichess (AGPLv3+) | OK |

## 6. Pendências do dono (não dá para fazer por código)

1. Preencher `LEGAL.resp` e `LEGAL.mail` (`dev/index.full.html`, busca `const LEGAL=`) e conferir `LEGAL.src` (repositório precisa ser **público** para cumprir a GPL do Stockfish/AGPL das peças).
2. Regras do Firestore: `dev/firestore.rules` nega tudo exceto `tele/*`, mas o app grava `saves/{uid}`. Publicar regra `allow read, write, delete: if request.auth.uid == uid` em `saves/{uid}` (senão a sincronização e o "Apagar meus dados" da nuvem falham).
3. Restringir a chave de API do Firebase aos domínios do site/APK (é pública por design, mas sem restrição permite abuso de cota).
4. **Play Store**: `REQUEST_INSTALL_PACKAGES` + autoatualização fora da loja viola a política do Google Play; remover para a versão da loja. Assinar com chave de release (hoje `debug.keystore`). Preencher "Segurança dos dados" com a tabela da seção 3 e usar `https://gustavosigma.github.io/BrutalChess/#privacidade` como URL da política.
5. ECA Digital (Lei 15.211/2025, vigente desde 17/03/2026): avaliar opção para desligar o chat livre do online (ou só frases prontas para menores) e um aviso de idade antes do online/IA.
6. Remover/substituir assets marcados como "Ação do dono" na seção 5 antes de qualquer monetização; trocar os CC BY-NC-SA se houver receita.
7. Hospedar as fontes Sora/Oswald/Manrope localmente (OFL permite) para não enviar IP ao Google ao abrir o site.
8. PeerJS Cloud é público e sem SLA; para escala, servidor PeerJS e TURN próprios.

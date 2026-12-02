# Economia de tokens (o que pesa)
- Maior gasto: relatórios longos de agentes, screenshots/imagens lidas, vídeos (quadros), saídas grandes de grep em src4.html (~800 KB numa linha só).
- Regras: grep -o com janela curta; nunca ler src4 inteiro; pedir relatórios curtos aos agentes; 1 screenshot por verificação; agentes em paralelo só quando independentes.
- Limites: agentes param no limite de 5h/semanal → retomar com SendMessage ao mesmo agente (não criar novo).
- Retomar trabalho: ler notes/Contexto.md, notes/Pedidos.md (final), notes/Firebase.md.
- Fluxo de build: scratchpad/src4.html → python3 build3.py → /home/user/xeque-lab/index.html → copiar p/ repo (index.html, dev/src.html) → commit/push → Artifact publish (arquivos novos em `files`; NÃO enviar av/index.json).
- Regra nova: agentes só quando o dono pedir.

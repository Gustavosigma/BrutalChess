# Voz nova da Lumi (ElevenLabs)

- Voz "Vitoria - Brazilian Female Narration" (`vjVNnbXz7eaZxrKoH3V8`), modelo `eleven_v4`, uma frase por linha, lotes de uns 1.100 caracteres.
- `frases.json`: lotes com [chave, texto do app, texto falado]. Casas são escritas como se fala (e5 vira "é 5", g1 vira "gê 1").
- Gravados: lotes 0, 1, 2, 3, 4, 9 e 10 (reações mais usadas). Faltam 5, 6, 7 e 8.
- `cortes.py`: acha o início e o fim de cada frase pelas pausas. `exportar.py`: gera `voice/lumi-nova/*.mp3` e o `index.json` (`k` = frases, `l` = aulas completas).
- Só entram em `l` aulas com todas as falas gravadas. Nelas, frase sem gravação aparece só no texto, para não misturar vozes. As demais aulas seguem com a voz de antes.
- Plano grátis: 10 mil créditos por mês (renova em 23/01; em 23/12 a conta cobrou mais do que o tamanho dos textos), sem uso comercial, com crédito a elevenlabs.io. Antes de cobrar ou pôr anúncios: plano pago ou outra voz.

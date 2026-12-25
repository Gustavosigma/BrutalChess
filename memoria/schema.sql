-- Uma linha por versão de uma partida analisada. Nada aqui identifica pessoa: só lances, números do motor e datas de uso em dias.
CREATE TABLE IF NOT EXISTS partida (
  id INTEGER PRIMARY KEY,
  k TEXT NOT NULL,              -- SHA-256 de motor + lances
  h TEXT NOT NULL,              -- SHA-256 dos resultados: versões diferentes da mesma partida convivem até o conferente decidir
  c TEXT NOT NULL,              -- motor e esforço
  m TEXT NOT NULL,              -- lances
  v TEXT NOT NULL,              -- resultados
  b INTEGER NOT NULL,           -- tamanho
  s INTEGER NOT NULL DEFAULT 0, -- 0 em quarentena, 1 conferida
  q INTEGER NOT NULL DEFAULT 1, -- em quantos dias foi pedida
  t INTEGER NOT NULL,           -- último dia de uso
  UNIQUE (k, h)
);
CREATE INDEX IF NOT EXISTS partida_uso ON partida (s, t, b);
CREATE TABLE IF NOT EXISTS dia (t INTEGER PRIMARY KEY, n INTEGER NOT NULL);

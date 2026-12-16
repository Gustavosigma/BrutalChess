'use strict';
/* SQLite (node:sqlite, built into Node 22+): jobs, stage results by dedup key, and the position cache. */
const fs = require('fs'), path = require('path');
const { DatabaseSync } = require('node:sqlite');

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, token TEXT NOT NULL, key TEXT NOT NULL, ip TEXT, status TEXT NOT NULL,
      stage TEXT, progress REAL DEFAULT 0, attempts INTEGER DEFAULT 0, error TEXT, input TEXT NOT NULL, created INTEGER, updated INTEGER);
    CREATE INDEX IF NOT EXISTS jobs_key ON jobs(key); CREATE INDEX IF NOT EXISTS jobs_status ON jobs(status);
    CREATE TABLE IF NOT EXISTS results(key TEXT, stage TEXT, data TEXT NOT NULL, created INTEGER, PRIMARY KEY(key, stage));
    CREATE TABLE IF NOT EXISTS poscache(k TEXT PRIMARY KEY, v TEXT NOT NULL, created INTEGER);`);
  const q = {
    insJob: db.prepare('INSERT INTO jobs(id,token,key,ip,status,stage,progress,attempts,input,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,?)'),
    getJob: db.prepare('SELECT * FROM jobs WHERE id=?'),
    setJob: db.prepare('UPDATE jobs SET status=?, stage=?, progress=?, attempts=?, error=?, updated=? WHERE id=?'),
    activeByIp: db.prepare("SELECT COUNT(*) n FROM jobs WHERE ip=? AND status IN ('queued','running')"),
    pending: db.prepare("SELECT * FROM jobs WHERE status IN ('queued','running') ORDER BY created"),
    getRes: db.prepare('SELECT data FROM results WHERE key=? AND stage=?'),
    putRes: db.prepare('INSERT OR REPLACE INTO results(key,stage,data,created) VALUES(?,?,?,?)'),
    getPos: db.prepare('SELECT v FROM poscache WHERE k=?'),
    putPos: db.prepare('INSERT OR REPLACE INTO poscache(k,v,created) VALUES(?,?,?)'),
    countPos: db.prepare('SELECT COUNT(*) n FROM poscache'),
    trimPos: db.prepare('DELETE FROM poscache WHERE k IN (SELECT k FROM poscache ORDER BY created LIMIT ?)'),
    oldJobs: db.prepare("DELETE FROM jobs WHERE updated<? AND status IN ('done','failed','cancelled')"),
  };
  const J = r => r && { ...r, input: JSON.parse(r.input) };
  return {
    db,
    insertJob: j => q.insJob.run(j.id, j.token, j.key, j.ip, j.status, j.stage || null, j.progress || 0, j.attempts || 0, JSON.stringify(j.input), j.created, j.created),
    job: id => J(q.getJob.get(id)),
    updateJob: j => q.setJob.run(j.status, j.stage || null, j.progress || 0, j.attempts || 0, j.error || null, Date.now(), j.id),
    activeByIp: ip => q.activeByIp.get(ip).n,
    pendingJobs: () => q.pending.all().map(J),
    result: (key, stage) => { const r = q.getRes.get(key, stage); return r ? JSON.parse(r.data) : null; },
    putResult: (key, stage, data) => q.putRes.run(key, stage, JSON.stringify(data), Date.now()),
    pos: k => { const r = q.getPos.get(k); return r ? JSON.parse(r.v) : null; },
    putPos: (k, v) => q.putPos.run(k, JSON.stringify(v), Date.now()),
    posCount: () => q.countPos.get().n,
    trimPos: n => q.trimPos.run(n),
    purge: days => q.oldJobs.run(Date.now() - days * 864e5),
    close: () => { try { db.close(); } catch (e) {} },
  };
}
module.exports = { open };

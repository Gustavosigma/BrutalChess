'use strict';
/* JSON lines on stdout. Callers never pass tokens, PGNs or query strings. */
const out = (level, msg, f) => { if (process.env.LOG_SILENT === '1' && level !== 'error') return; process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), level, msg, ...f }) + '\n'); };
module.exports = { info: (m, f) => out('info', m, f), warn: (m, f) => out('warn', m, f), error: (m, f) => out('error', m, f) };

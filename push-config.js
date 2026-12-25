/* Public Worker endpoint; Firebase credentials stay in Cloudflare Worker secrets. */
window.BC_PUSH_ENDPOINT = 'https://brutalchess-push.rutal-hess-repo.workers.dev';
/* Memória compartilhada da análise (memoria/). Vazio = desligada: o app não consulta nem envia nada. */
window.BC_EVAL_ENDPOINT = 'https://brutalchess-memoria.rutal-hess-repo.workers.dev';

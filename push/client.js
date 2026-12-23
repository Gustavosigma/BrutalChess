/* Android FCM client. Permission is requested only after the player taps the
   notification control in Amigos. No permission or network request happens
   before that explicit opt-in. */
(() => {
  const STORE = 'bc_push_registration_v1';
  const CHANNEL = 'brutalchess-social';
  let wired = false;
  let wireWork = null;
  let enableWork = null;
  let registrationWait = null;

  const endpoint = () => String(window.BC_PUSH_ENDPOINT || '').trim().replace(/\/$/, '');
  const plugin = () => {
    try {
      if (!window.Capacitor?.isNativePlatform?.()) return null;
      if (window.Capacitor.isPluginAvailable && !window.Capacitor.isPluginAvailable('PushNotifications')) return null;
      return window.Capacitor.Plugins?.PushNotifications || window.Capacitor.registerPlugin?.('PushNotifications') || null;
    } catch { return null; }
  };
  const authUser = () => {
    try { return window.firebase?.apps?.length && window.firebase.auth ? window.firebase.auth().currentUser : null; }
    catch { return null; }
  };
  const loadRecord = () => {
    try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; }
  };
  const saveRecord = value => { try { localStorage.setItem(STORE, JSON.stringify(value)); } catch {} };
  const getToken = async user => {
    if (!user) throw new Error('not_signed_in');
    return user.getIdToken();
  };
  async function api(path, body, user = authUser()) {
    const base = endpoint();
    if (!base || !user) throw new Error('push_not_configured');
    const token = await getToken(user);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(base + path, {
        method: 'POST', signal: controller.signal,
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'push_unavailable');
      return result;
    } finally { clearTimeout(timer); }
  }
  function resolveRegistration(ok) {
    if (!registrationWait) return;
    const resolve = registrationWait.resolve;
    clearTimeout(registrationWait.timer);
    registrationWait = null;
    resolve(!!ok);
  }
  async function registerToken(value) {
    const user = authUser();
    if (!user || typeof value !== 'string' || value.length < 32) { resolveRegistration(false); return false; }
    try {
      await api('/register', { token: value }, user);
      saveRecord({ token: value, uid: user.uid, at: Date.now() });
      resolveRegistration(true);
      return true;
    } catch {
      resolveRegistration(false);
      return false;
    }
  }
  async function routeFriendActivity(fromUid, type = 'message', challengeId = '') {
    if (!fromUid || !/^[A-Za-z0-9_-]{1,128}$/.test(String(fromUid))) return;
    if (location.hash !== '#amigos') location.hash = 'amigos';
    await new Promise(resolve => setTimeout(resolve, 350));
    if (type === 'challenge' && /^[a-f0-9-]{36}$/.test(String(challengeId || ''))) {
      await window.AMG?.openChallenge?.(challengeId);
      return;
    }
    if (window.AMG && !window.AMG.list?.().some(([id]) => id === fromUid)) {
      try { await window.AMG.load?.(); } catch {}
    }
    if (type === 'message' && window.AMG?.list?.().some(([id]) => id === fromUid)) window.AMG.openChat(fromUid);
    else if (typeof window.toast === 'function') window.toast(type === 'challenge' ? 'Desafio recebido' : 'Mensagem recebida', type === 'challenge' ? 'Abra Amigos para ver o convite.' : 'Abra Amigos para encontrar a conversa.', 'info');
  }
  async function wire(p) {
    if (wired) return;
    if (wireWork) return wireWork;
    wireWork = Promise.all([
      p.addListener('registration', event => { registerToken(event?.value); }),
      p.addListener('registrationError', () => resolveRegistration(false)),
      p.addListener('pushNotificationReceived', event => {
        const type = event?.data?.type;
        if ((type === 'challenge' || type === 'message') && typeof window.toast === 'function') window.toast(type === 'challenge' ? 'Desafio recebido' : 'Nova mensagem', type === 'challenge' ? 'Abra Amigos para responder.' : 'Abra Amigos para conversar.', 'info');
      }),
      p.addListener('pushNotificationActionPerformed', event => routeFriendActivity(event?.notification?.data?.fromUid, event?.notification?.data?.type, event?.notification?.data?.challengeId)),
    ]).then(() => { wired = true; }).finally(() => { wireWork = null; });
    return wireWork;
  }
  async function enable() {
    if (enableWork) return enableWork;
    enableWork = (async () => {
      const p = plugin(), user = authUser();
      if (!endpoint() || !p || !user) return false;
      await wire(p);
      let permission;
      try { permission = await p.checkPermissions(); } catch { return false; }
      if (permission?.receive !== 'granted') {
        if (permission?.receive === 'denied') {
          window.toast?.('Notificações bloqueadas', 'Ative as notificações do BrutalChess nas configurações do Android.', 'info');
          return false;
        }
        try { permission = await p.requestPermissions(); } catch { return false; }
        if (permission?.receive !== 'granted') return false;
      }
      try { await p.createChannel({ id: CHANNEL, name: 'Amigos do BrutalChess', description: 'Mensagens e convites de partida dos seus amigos.', importance: 4 }); } catch {}
      const record = loadRecord();
      if (record?.uid === user.uid && record.token && Date.now() - (+record.at || 0) < 30 * 86400_000) return true;
      const result = new Promise(resolve => {
        registrationWait = { resolve, timer: setTimeout(() => resolveRegistration(false), 15000) };
      });
      try { await p.register(); } catch { resolveRegistration(false); }
      return result;
    })().finally(() => { enableWork = null; });
    return enableWork;
  }
  async function unregister() {
    const p = plugin(), record = loadRecord(), user = authUser();
    if (!record?.token || !user) return false;
    try {
      await api('/unregister', { token: record.token }, user);
      try { localStorage.removeItem(STORE); } catch {}
      try { await p?.unregister?.(); } catch {}
      return true;
    } catch { return false; }
  }
  async function sendChallenge(toUid) {
    if (!endpoint() || !authUser() || !/^[A-Za-z0-9_-]{1,128}$/.test(String(toUid || ''))) return false;
    try { return await api('/challenge', { toUid }); } catch { return false; }
  }
  const validAccountId = value => /^[A-Za-z0-9_-]{1,128}$/.test(String(value || ''));
  const validPeerId = value => /^brutalchess-u-[a-z0-9_]{3,16}-[a-z0-9]{8,16}$/.test(String(value || ''));
  async function createChallenge(toUid, peerId, tc = 0, inc = 0, fromName = '') {
    if (!endpoint() || !authUser() || !validAccountId(toUid) || !validPeerId(peerId)) throw new Error('challenge_unavailable');
    return api('/challenge/create', { toUid, peerId, tc: Math.max(0, Math.min(5400, Math.round(+tc || 0))), inc: Math.max(0, Math.min(60, Math.round(+inc || 0))), fromName: String(fromName || '').slice(0, 24) });
  }
  async function listChallenges() {
    if (!endpoint() || !authUser()) return [];
    const result = await api('/challenge/list', {});
    return Array.isArray(result.challenges) ? result.challenges : [];
  }
  async function challengeStatus(challengeId, toUid) {
    if (!endpoint() || !authUser() || !/^[a-f0-9-]{36}$/.test(String(challengeId || '')) || !validAccountId(toUid)) throw new Error('invalid_challenge');
    return api('/challenge/status', { id: challengeId, toUid });
  }
  async function acceptChallenge(challengeId, peerId, deviceId) {
    if (!endpoint() || !authUser() || !/^[a-f0-9-]{36}$/.test(String(challengeId || '')) || !validPeerId(peerId) || !/^[a-z0-9]{8,16}$/.test(String(deviceId || ''))) throw new Error('invalid_challenge');
    return api('/challenge/accept', { id: challengeId, peerId, deviceId });
  }
  async function declineChallenge(challengeId) {
    if (!endpoint() || !authUser() || !/^[a-f0-9-]{36}$/.test(String(challengeId || ''))) throw new Error('invalid_challenge');
    return api('/challenge/decline', { id: challengeId });
  }
  async function cancelChallenge(challengeId, toUid) {
    if (!endpoint() || !authUser() || !/^[a-f0-9-]{36}$/.test(String(challengeId || '')) || !validAccountId(toUid)) throw new Error('invalid_challenge');
    return api('/challenge/cancel', { id: challengeId, toUid });
  }
  async function sendMessage(toUid) {
    if (!endpoint() || !authUser() || !/^[A-Za-z0-9_-]{1,128}$/.test(String(toUid || ''))) return false;
    try { return await api('/message', { toUid }); } catch { return false; }
  }
  async function mountButton() {
    if (!endpoint() || !plugin()) return;
    const header = document.querySelector('#v-amigos .am-hd');
    if (!header) return;
    let button = header.querySelector('[data-bc-push]');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.dataset.bcPush = '1';
      button.className = 'bc-push-cta';
      button.setAttribute('aria-label', 'Ativar notificações de amigos');
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><span>Ativar avisos</span>';
      header.append(button);
      button.onclick = async () => {
        if (!authUser()) {
          window.toast?.('Entre na conta', 'Entre para ativar avisos de mensagens e desafios.', 'info');
          window.location.hash = 'perfil';
          return;
        }
        button.disabled = true;
        const label = button.querySelector('span');
        if (label) label.textContent = 'Ativando…';
        let ok = false;
        try { ok = await enable(); } catch {}
        button.disabled = false;
        if (label) label.textContent = ok ? 'Avisos ativos' : 'Ativar avisos';
        button.classList.toggle('on', ok);
        if (ok) window.toast?.('Avisos ativados', 'Você receberá desafios e mensagens de amigos mesmo com o app fechado.', 'info');
      };
    }
    if (!authUser()) {
      button.querySelector('span').textContent = 'Entrar para avisos';
      button.classList.remove('on');
      return;
    }
    const record = loadRecord();
    let permitted = false;
    try { permitted = (await plugin().checkPermissions()).receive === 'granted'; } catch {}
    if (permitted && record?.uid === authUser()?.uid && record.token) {
      button.querySelector('span').textContent = 'Avisos ativos';
      button.classList.add('on');
      if (Date.now() - (+record.at || 0) > 30 * 86400_000) enable().catch(() => {});
    } else {
      button.querySelector('span').textContent = 'Ativar avisos';
      button.classList.remove('on');
    }
  }
  const style = document.createElement('style');
  style.textContent = '.bc-push-cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 10px;border:1px solid #ffffff16;border-radius:10px;background:#161b22;color:#b9c4d1;font:700 11px/1 var(--font,system-ui);white-space:nowrap}.bc-push-cta svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.bc-push-cta.on{border-color:#62bb8b55;color:#8ddcae;background:#163026}.bc-push-cta:disabled{opacity:.65;cursor:wait}@media(max-width:380px){.bc-push-cta{padding:0 7px;font-size:10px}.bc-push-cta svg{width:14px;height:14px}}';
  document.head.append(style);
  window.BCPush = {
    enable, unregister, sendChallenge, sendMessage, createChallenge, listChallenges, challengeStatus, acceptChallenge, declineChallenge, cancelChallenge, mountButton,
    available: () => !!(endpoint() && plugin() && authUser()),
    registered: () => {
      const user = authUser(), record = loadRecord();
      return !!(user && record?.uid === user.uid && record.token && Date.now() - (+record.at || 0) < 30 * 86400_000);
    },
  };
  const startupPlugin = plugin();
  if (startupPlugin) wire(startupPlugin).catch(() => {});
  if (window.location.hash === '#amigos' || document.body?.dataset?.view === 'amigos') setTimeout(mountButton, 80);
})();

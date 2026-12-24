/* Friend notifications: FCM on the Android APK (Capacitor) and Web Push (FCM) on the site/PWA.
   Permission is requested only after an explicit tap ("Ativar avisos"). Once granted, the token
   is re-synced silently on start so it survives SW updates and token rotation. */
(() => {
  const STORE = 'bc_push_registration_v1';
  const CHANNEL = 'brutalchess-social';
  const OPTED = 'bc_push_opt';
  const PHOTO = 'bc_push_photo';
  const REFRESH_MS = 7 * 86400_000;
  const UID_RE = /^[A-Za-z0-9_-]{1,128}$/;
  const CH_RE = /^[a-f0-9-]{36}$/;
  let wired = false;
  let wireWork = null;
  let enableWork = null;
  let registrationWait = null;
  let lastError = '';

  const endpoint = () => String(window.BC_PUSH_ENDPOINT || '').trim().replace(/\/$/, '');
  const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
  const plugin = () => {
    try {
      if (!native()) return null;
      if (window.Capacitor.isPluginAvailable && !window.Capacitor.isPluginAvailable('PushNotifications')) return null;
      return window.Capacitor.Plugins?.PushNotifications || window.Capacitor.registerPlugin?.('PushNotifications') || null;
    } catch { return null; }
  };
  const webCapable = () => !native() && window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const kind = () => plugin() ? 'native' : webCapable() ? 'web' : '';
  // iOS Safari only delivers Web Push to a PWA added to the home screen.
  const iosBrowser = () => /iP(hone|ad|od)/.test(navigator.userAgent) && !(matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  const authUser = () => {
    try { return window.firebase?.apps?.length && window.firebase.auth ? window.firebase.auth().currentUser : null; }
    catch { return null; }
  };
  const loadRecord = () => {
    try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; }
  };
  const saveRecord = value => { try { localStorage.setItem(STORE, JSON.stringify(value)); } catch {} };
  /* APKs from this version on draw the notification themselves (photo, name, conversation). */
  const rich = () => native() && /\bBrutalChessRich\b/.test(navigator.userAgent);
  const fresh = (record, user) => !!(user && !!record?.rich === rich() && record?.uid === user.uid && record.token && Date.now() - (+record.at || 0) < REFRESH_MS);
  async function api(path, body, user = authUser()) {
    const base = endpoint();
    if (!base || !user) throw new Error('push_not_configured');
    const token = await user.getIdToken();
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
  /* KV Free has 1,000 writes/day: only POST when the token changed or the record is a week old. */
  async function registerToken(value) {
    const user = authUser();
    if (!user || typeof value !== 'string' || value.length < 32) { lastError = 'token'; resolveRegistration(false); return false; }
    const record = loadRecord();
    if (record?.token === value && fresh(record, user)) { resolveRegistration(true); return true; }
    try {
      await api('/register', rich() ? { token: value, rich: 1 } : { token: value }, user);
      saveRecord({ token: value, uid: user.uid, at: Date.now(), kind: kind(), rich: rich() });
      resolveRegistration(true);
      return true;
    } catch (error) {
      lastError = String(error?.message || 'register');
      resolveRegistration(false);
      return false;
    }
  }
  async function routeFriendActivity(fromUid, type = 'message', challengeId = '') {
    if (location.hash !== '#amigos') location.hash = 'amigos';
    await new Promise(resolve => setTimeout(resolve, 350));
    const amg = window.AMG;
    if (type === 'request') { if (amg) { amg.A.tab = 'req'; await amg.load?.(); } return; }
    if (!fromUid || !UID_RE.test(String(fromUid))) return;
    if (type === 'challenge' && CH_RE.test(String(challengeId || ''))) {
      await amg?.openChallenge?.(challengeId);
      return;
    }
    if (amg && !amg.list?.().some(([id]) => id === fromUid)) {
      try { await amg.load?.(); } catch {}
    }
    if (type === 'message' && amg?.list?.().some(([id]) => id === fromUid)) amg.openChat(fromUid);
  }
  /* Foreground push: chat messages already arrive through the Firestore listener, so only the rest is shown. */
  function foreground(data = {}, title = '', body = '') {
    if (!data.type || data.type === 'message') return;
    // Requests and acceptances already show up through their Firestore listeners.
    const text = { test: ['Avisos funcionando', 'Este aparelho recebe avisos dos amigos.'] }[data.type];
    if (text) window.toast?.(title || text[0], body || text[1], 'info');
    if (data.type === 'challenge') window.AMG?.pollChallenges?.();
  }
  async function wire(p) {
    if (wired) return;
    if (wireWork) return wireWork;
    wireWork = Promise.all([
      p.addListener('registration', event => { registerToken(event?.value); }),
      p.addListener('registrationError', () => { lastError = 'registration'; resolveRegistration(false); }),
      p.addListener('pushNotificationReceived', event => foreground(event?.data, event?.title, event?.body)),
      p.addListener('pushNotificationActionPerformed', event => { const d = event?.notification?.data || {}; routeFriendActivity(d.fromUid, d.type, d.challengeId); }),
    ]).then(() => { wired = true; }).finally(() => { wireWork = null; });
    return wireWork;
  }
  async function swRegistration() {
    const reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    return reg;
  }
  async function messaging() {
    const fb = await (window.gaLoad ? window.gaLoad() : Promise.resolve(window.firebase));
    if (!fb?.messaging) {
      const version = window.GA?.ver || '10.14.1';
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = `https://www.gstatic.com/firebasejs/${version}/firebase-messaging-compat.js`;
        s.async = true; s.onload = resolve; s.onerror = () => { s.remove(); reject(new Error('messaging_sdk')); };
        document.head.append(s);
      });
    }
    if (!window.firebase?.messaging || (window.firebase.messaging.isSupported && !await window.firebase.messaging.isSupported())) throw new Error('unsupported');
    return window.firebase.messaging();
  }
  async function enableWeb(prompt) {
    let permission = Notification.permission;
    if (permission === 'default' && prompt) permission = await Notification.requestPermission();
    if (permission !== 'granted') { lastError = permission === 'denied' ? 'denied' : 'permission'; return false; }
    const reg = await swRegistration();
    const m = await messaging();
    // Without a project VAPID key the SDK uses FCM's default public key.
    const options = { serviceWorkerRegistration: reg };
    if (window.BC_PUSH_VAPID_KEY) options.vapidKey = window.BC_PUSH_VAPID_KEY;
    const token = await m.getToken(options);
    return registerToken(token);
  }
  async function enableNative(p, prompt) {
    await wire(p);
    let permission;
    try { permission = await p.checkPermissions(); } catch { lastError = 'permission'; return false; }
    if (permission?.receive !== 'granted') {
      if (permission?.receive === 'denied' || !prompt) { lastError = permission?.receive === 'denied' ? 'denied' : 'permission'; return false; }
      try { permission = await p.requestPermissions(); } catch { lastError = 'permission'; return false; }
      if (permission?.receive !== 'granted') { lastError = 'denied'; return false; }
    }
    try { await p.createChannel({ id: CHANNEL, name: 'Amigos do BrutalChess', description: 'Mensagens e convites de partida dos seus amigos.', importance: 4, visibility: 1, vibration: true }); } catch {}
    const result = new Promise(resolve => {
      registrationWait = { resolve, timer: setTimeout(() => resolveRegistration(false), 15000) };
    });
    // register() is local; registerToken skips the network when the token is unchanged.
    try { await p.register(); } catch { lastError = 'registration'; resolveRegistration(false); }
    return result;
  }
  async function enable(prompt = true) {
    if (enableWork) return enableWork;
    if (prompt) { try { localStorage.setItem(OPTED, '1'); } catch {} }
    enableWork = (async () => {
      lastError = '';
      if (!endpoint()) { lastError = 'unconfigured'; return false; }
      if (!authUser()) { lastError = 'signed_out'; return false; }
      const p = plugin();
      try {
        if (p) return await enableNative(p, prompt);
        if (webCapable()) return await enableWeb(prompt);
      } catch (error) { lastError = String(error?.message || 'push_unavailable'); return false; }
      lastError = 'unsupported';
      return false;
    })().finally(() => { enableWork = null; });
    return enableWork;
  }
  /* on | off | denied | unsupported | ios_install | unconfigured | signed_out */
  async function status() {
    const k = kind();
    if (!endpoint()) return 'unconfigured';
    if (!k && native()) return 'app_update'; // APK sem o plugin de FCM
    if (!k) return iosBrowser() ? 'ios_install' : 'unsupported';
    const user = authUser();
    if (!user) return 'signed_out';
    let permission = 'default';
    if (k === 'web') permission = Notification.permission;
    else { try { const r = (await plugin().checkPermissions()).receive; permission = r === 'granted' ? 'granted' : r === 'denied' ? 'denied' : 'default'; } catch {} }
    if (permission === 'denied') return 'denied';
    const record = loadRecord();
    return permission === 'granted' && record?.uid === user.uid && record.token ? 'on' : 'off';
  }
  /* granted | denied | default | ios | none. Works signed out, unlike status(). */
  async function permission() {
    const k = kind();
    if (!k) return iosBrowser() ? 'ios' : 'none';
    if (k === 'web') return Notification.permission;
    try { const r = (await plugin().checkPermissions()).receive; return r === 'granted' || r === 'denied' ? r : 'default'; } catch { return 'none'; }
  }
  /* A stuck service worker or SDK download must never leave the invite spinning. */
  const within = (work, ms) => Promise.race([Promise.resolve(work).catch(() => false), new Promise(resolve => setTimeout(resolve, ms, false))]);
  const opted = () => { try { return localStorage.getItem(OPTED) === '1'; } catch { return false; } };
  async function localTest() {
    const title = 'Notificações ativadas', body = 'É assim que o BrutalChess avisa você.';
    try {
      if (kind() === 'web') { await (await swRegistration()).showNotification(title, { body, icon: 'fenrir.png', tag: 'test-local', data: { type: 'test' } }); return true; }
      await window.Capacitor.Plugins.LocalNotifications.schedule({ notifications: [{ id: 30, title, body, smallIcon: 'ic_stat_bc', extra: { go: 'amigos' } }] });
      return true;
    } catch { return false; }
  }
  /* First-visit flow: ask, link to the account when there is one, then prove it with a real notification. */
  async function activate() {
    let p = await permission();
    if (p === 'default') p = kind() === 'web' ? await Notification.requestPermission() : (await plugin().requestPermissions()).receive;
    if (p !== 'granted') return { ok: false, denied: p === 'denied' };
    try { localStorage.setItem(OPTED, '1'); } catch {} // signed out: resync() links the device after sign-in
    const account = authUser() ? await within(enable(true), 20000) : false;
    let test = '';
    if (account) { try { if ((await api('/test', {})).delivered) test = 'push'; } catch {} }
    if (!test && await within(localTest(), 5000)) test = 'local';
    return { ok: true, account, test };
  }
  async function unregister() {
    const p = plugin(), record = loadRecord(), user = authUser();
    if (!record?.token || !user) return false;
    try {
      await api('/unregister', { token: record.token }, user);
      try { localStorage.removeItem(STORE); } catch {}
      try { await p?.unregister?.(); } catch {}
      try { if (!p && window.firebase?.messaging) await window.firebase.messaging().deleteToken(); } catch {}
      return true;
    } catch { return false; }
  }
  const send = path => async (toUid, text, t) => {
    if (!endpoint() || !authUser() || !UID_RE.test(String(toUid || ''))) return false;
    try { return await api(path, text ? { toUid, text: String(text).slice(0, 500), ...(t ? { t } : {}) } : { toUid }); } catch { return false; }
  };
  /* Chat ticks. delivered: newest message of mine that reached this friend's device. received: tells the sender it got here. */
  async function delivered(toUid) {
    if (!endpoint() || !authUser() || !UID_RE.test(String(toUid || ''))) throw new Error('push_not_configured');
    return +(await api('/delivered', { toUid })).t || 0;
  }
  async function received(fromUid, t) {
    if (!endpoint() || !authUser() || !UID_RE.test(String(fromUid || ''))) return false;
    return api('/received', { fromUid, t }).then(() => true, () => false);
  }
  const validPeerId = value => /^brutalchess-u-[a-z0-9_]{3,16}-[a-z0-9]{8,16}$/.test(String(value || ''));
  async function createChallenge(toUid, peerId, tc = 0, inc = 0, fromName = '') {
    if (!endpoint() || !authUser() || !UID_RE.test(String(toUid || '')) || !validPeerId(peerId)) throw new Error('challenge_unavailable');
    return api('/challenge/create', { toUid, peerId, tc: Math.max(0, Math.min(5400, Math.round(+tc || 0))), inc: Math.max(0, Math.min(60, Math.round(+inc || 0))), fromName: String(fromName || '').slice(0, 24) });
  }
  async function listChallenges() {
    if (!endpoint() || !authUser()) return [];
    const result = await api('/challenge/list', {});
    return Array.isArray(result.challenges) ? result.challenges : [];
  }
  async function challengeStatus(challengeId, toUid) {
    if (!endpoint() || !authUser() || !CH_RE.test(String(challengeId || '')) || !UID_RE.test(String(toUid || ''))) throw new Error('invalid_challenge');
    return api('/challenge/status', { id: challengeId, toUid });
  }
  async function acceptChallenge(challengeId, peerId, deviceId) {
    if (!endpoint() || !authUser() || !CH_RE.test(String(challengeId || '')) || !validPeerId(peerId) || !/^[a-z0-9]{8,16}$/.test(String(deviceId || ''))) throw new Error('invalid_challenge');
    return api('/challenge/accept', { id: challengeId, peerId, deviceId });
  }
  async function declineChallenge(challengeId) {
    if (!endpoint() || !authUser() || !CH_RE.test(String(challengeId || ''))) throw new Error('invalid_challenge');
    return api('/challenge/decline', { id: challengeId });
  }
  async function cancelChallenge(challengeId, toUid) {
    if (!endpoint() || !authUser() || !CH_RE.test(String(challengeId || '')) || !UID_RE.test(String(toUid || ''))) throw new Error('invalid_challenge');
    return api('/challenge/cancel', { id: challengeId, toUid });
  }
  /* Small copy of the profile picture, shown to friends inside the notification. Uploaded only when it
     changes, or every 60 days so that it does not expire. An empty source removes it. */
  let photoWork = null, photoWait = 0;
  async function photo(src) {
    const user = authUser();
    if (!endpoint() || !user || photoWork || Date.now() < photoWait) return false;
    const key = src ? src.length + ':' + src.slice(-80) : '';
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(PHOTO) || 'null'); } catch {}
    if (saved?.uid === user.uid && saved.key === key && Date.now() - saved.at < 60 * 86400_000) return true;
    if (!src && saved?.uid !== user.uid) return true;
    photoWork = (async () => {
      let data = '';
      if (src) {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.referrerPolicy = 'no-referrer';
        await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; setTimeout(reject, 8000); image.src = src; });
        const canvas = document.createElement('canvas'), side = Math.min(image.naturalWidth, image.naturalHeight);
        canvas.width = canvas.height = 192;
        const context = canvas.getContext('2d');
        context.fillStyle = '#1b2028';
        context.fillRect(0, 0, 192, 192);
        context.drawImage(image, (image.naturalWidth - side) / 2, 0, side, side, 0, 0, 192, 192);
        data = canvas.toDataURL('image/jpeg', .85).split(',')[1] || '';
        if (!data) return false;
      }
      await api('/photo', { data }, user);
      try { localStorage.setItem(PHOTO, JSON.stringify({ uid: user.uid, key, at: Date.now() })); } catch {}
      return true;
    })().catch(() => { photoWait = Date.now() + 600_000; return false; }).finally(() => { photoWork = null; });
    return photoWork;
  }
  /* Reading the conversation in the app also clears its notification. */
  function clear(uid) {
    if (!UID_RE.test(String(uid || ''))) return;
    const tag = 'message-' + uid;
    try {
      if (native()) plugin()?.removeDeliveredNotifications({ notifications: [{ id: 0, tag }] }).catch(() => {});
      else navigator.serviceWorker?.getRegistration().then(reg => reg?.getNotifications({ tag })).then(list => (list || []).forEach(item => item.close())).catch(() => {});
    } catch {}
  }
  window.BCPush = {
    photo, clear, delivered, received,
    enable, unregister, status, kind, permission, opted, activate, createChallenge, listChallenges, challengeStatus, acceptChallenge, declineChallenge, cancelChallenge,
    sendMessage: send('/message'), sendChallenge: send('/challenge'), sendAccepted: send('/accepted'), sendRequest: send('/request'),
    test: () => api('/test', {}),
    lastError: () => lastError,
    available: () => !!(endpoint() && kind() && authUser()),
    registered: () => fresh(loadRecord(), authUser()),
  };
  const startupPlugin = plugin();
  if (startupPlugin) wire(startupPlugin).catch(() => {});
  if (webCapable()) {
    navigator.serviceWorker.addEventListener('message', event => {
      const d = event.data || {};
      if (d.bcPush) foreground(d.bcPush);
      if (d.bcOpen) routeFriendActivity(d.bcOpen.fromUid, d.bcOpen.type, d.bcOpen.challengeId);
    });
  }
  // Opened from a web notification while the site was closed.
  try {
    const q = new URLSearchParams(location.search), from = q.get('bcFrom'), type = q.get('bcType') || '';
    if (from || type) {
      history.replaceState(null, '', location.pathname + location.hash);
      setTimeout(() => routeFriendActivity(from, type, q.get('bcCh') || ''), 2500);
    }
  } catch {}
  /* Silent re-sync when permission is already granted (no prompt ever happens here). */
  let resynced = '';
  const resync = () => {
    const user = authUser();
    if (!user || resynced === user.uid || !endpoint()) return;
    resynced = user.uid;
    let opted = false;
    try { opted = localStorage.getItem(OPTED) === '1'; } catch {}
    // 'off' after signing out and back in: this person already turned notifications on here.
    status().then(state => { if (state === 'on' || (state === 'off' && opted)) return enable(false); }).catch(() => {});
  };
  addEventListener('bc-cloud-state', () => setTimeout(resync, 1500));
  setTimeout(resync, 8000);
})();

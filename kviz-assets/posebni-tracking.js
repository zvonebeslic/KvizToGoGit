(() => {
  'use strict';
  const PREFIX = 'kviztogo_special_outbox_v1:';
  const GUEST = 'kviztogo_guest_identity_v1';
  const AUTH_KEY = 'sb-hssfjguysejbosvholqu-auth-token';
  const FALLBACK_GUEST = 'kviztogo_special_guest_v1';
  const MODES = new Set(['procjena', 'izbaci_uljeza', 'pub_quiz']);
  const LIMIT_RUNS = 24, LIMIT_ANSWERS = 1500, IDLE_MS = 300000;
  const readJSON = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; }
  };
  const setJSON = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  };
  const uuid = () => window.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  const text = (value, max) => String(value ?? '').slice(0, max);
  let fallbackGuest, cachedClient;
  function guestId() {
    const existing = readJSON(GUEST, null)?.id;
    if (existing) return String(existing);
    fallbackGuest ||= readJSON(FALLBACK_GUEST, null) || uuid();
    setJSON(FALLBACK_GUEST, fallbackGuest);
    return fallbackGuest;
  }
  function storageKey(userId, visitorId) {
    return PREFIX + (userId ? 'u:' + userId : 'g:' + visitorId);
  }
  function getRuns(key) {
    const value = readJSON(key, []);
    return Array.isArray(value) ? value.filter(r => r && MODES.has(r.mode) && Array.isArray(r.answers)) : [];
  }
  function writeRuns(key, runs) {
    const kept = runs.slice(-LIMIT_RUNS);
    let count = kept.reduce((n, run) => n + run.answers.length, 0);
    while (kept.length > 1 && count > LIMIT_ANSWERS) count -= kept.shift().answers.length;
    setJSON(key, kept);
  }
  function getClient() {
    if (!cachedClient && typeof window.supabase?.createClient === 'function') {
      cachedClient = window.supabase.createClient('https://hssfjguysejbosvholqu.supabase.co', 'sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy');
    }
    return cachedClient;
  }
  function read({userId = null} = {}) {
    if (userId) return getRuns(storageKey(userId));
    const currentGuest = guestId();
    const oldGuest = readJSON(FALLBACK_GUEST, null);
    return [...(oldGuest && oldGuest !== currentGuest ? getRuns(storageKey(null, oldGuest)) : []),
      ...getRuns(storageKey(null, currentGuest))];
  }
  function create({mode, topic = null, sessionId = uuid(), client, startedAt: start, userId: expectedUser} = {}) {
    if (!MODES.has(mode)) throw new TypeError('Nepoznata rubrika.');
    sessionId = text(sessionId, 100) || uuid();
    topic = text(topic, 140) || null;
    const timestamp = Date.parse(start);
    const startedAt = new Date(Number.isFinite(timestamp) ? Math.min(timestamp, Date.now()) : Date.now()).toISOString();
    const visitorAtStart = guestId();
    const owner = Promise.resolve().then(async () => {
      try {
        const api = client || getClient();
        if (!api && readJSON(AUTH_KEY, null)) return null;
        const result = await api?.auth?.getSession();
        if (result?.error) return null;
        const userId = result?.data?.session?.user?.id || null;
        if (expectedUser !== undefined && expectedUser !== userId) return null;
        return {userId, visitorId: visitorAtStart, key: storageKey(userId, visitorAtStart)};
      } catch (_) { return null; }
    });
    let chain = Promise.resolve(), closed = false, contributed = false;
    let activeMs = 0, lastTick = Date.now(), lastAction = lastTick;
    let visible = document.visibilityState === 'visible';
    const tick = () => {
      const now = Date.now();
      if (visible && now - lastAction < IDLE_MS) activeMs += Math.max(0, now - lastTick);
      lastTick = now;
    };
    const visibility = () => { tick(); visible = document.visibilityState === 'visible'; };
    document.addEventListener('visibilitychange', visibility);
    function enqueue(change) {
      const task = async () => {
        const identity = await owner;
        if (!identity) return false;
        const mutate = () => {
          const runs = getRuns(identity.key);
          const i = runs.findIndex(run => run.sessionId === sessionId && run.mode === mode);
          const next = change(i >= 0 ? runs[i] : null, identity);
          if (!next) return false;
          if (i >= 0) runs.splice(i, 1);
          runs.push(next);
          writeRuns(identity.key, runs);
          return true;
        };
        const locks = window.navigator?.locks;
        return locks ? locks.request(identity.key, mutate) : mutate();
      };
      chain = chain.then(task, task).catch(() => false);
      return chain;
    }
    function answer(item) {
      if (closed || item?.id == null) return Promise.resolve(false);
      tick(); lastAction = lastTick;
      const durationSeconds = Math.round(activeMs / 1000);
      const skipped = Boolean(item.skipped);
      const event = {
        id: text(item.id, 180), question: text(item.question, 1000),
        chosen: skipped ? null : text(item.chosen, 300), expected: text(item.expected, 300),
        correct: !skipped && Boolean(item.correct), exact: !skipped && Boolean(item.exact),
        skipped, reason: skipped ? 'skipped' : text(item.reason, 48) || null,
        answeredAt: new Date().toISOString()
      };
      return enqueue((current, {userId, visitorId}) => {
        if (current?.completed || current?.answers.some(a => a.id === event.id) || (current?.answers.length || 0) >= 650) return null;
        const run = current || {sessionId, mode, topic, startedAt, userId, visitorId, answers: []};
        run.answers.push(event);
        run.durationSeconds = Math.max(run.durationSeconds || 0, durationSeconds);
        run.finishedAt = null;
        run.completed = false;
        contributed = true;
        return run;
      });
    }
    function finish(completed = false, durationOverride) {
      if (closed) return chain;
      closed = true; tick();
      document.removeEventListener('visibilitychange', visibility);
      const durationSeconds = Number.isFinite(durationOverride) ? Math.max(0, Math.round(durationOverride)) : Math.round(activeMs / 1000);
      const finishedAt = new Date().toISOString();
      return enqueue(current => {
        if (!current || current.completed || (!contributed && !completed)) return null;
        current.completed = Boolean(completed);
        current.finishedAt = finishedAt;
        current.durationSeconds = Math.max(current.durationSeconds || 0, durationSeconds);
        return current;
      });
    }
    function interact() {
      if (closed) return;
      tick(); lastAction = lastTick;
    }
    return {sessionId, answer, finish, interact};
  }
  window.KvizSpecialTracking = {create, read};
})();

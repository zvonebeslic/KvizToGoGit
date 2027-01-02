(() => {
  'use strict';
  const PREFIX = 'kviztogo_special_outbox_v1:';
  // Separate new mode so a cached older page cannot discard pending flag games.
  const FLAGS_PREFIX = 'kviztogo_flags_outbox_v1:';
  const GUEST = 'kviztogo_guest_identity_v1';
  const AUTH_KEY = 'sb-hssfjguysejbosvholqu-auth-token';
  const FALLBACK_GUEST = 'kviztogo_special_guest_v1';
  const MODES = new Set(['procjena', 'izbaci_uljeza', 'pub_quiz', 'zastave']);
  const LIMIT_RUNS = 24, LIMIT_ANSWERS = 1500, IDLE_MS = 300000;
  const readJSON = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; }
  };
  const setJSON = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  };
  const uuid = () => window.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  const text = (value, max) => String(value ?? '').slice(0, max);
  let fallbackGuest, cachedClient;
  function guestId() {
    const existing = readJSON(GUEST, null)?.id;
    if (existing) return String(existing);
    fallbackGuest ||= readJSON(FALLBACK_GUEST, null) || uuid();
    setJSON(FALLBACK_GUEST, fallbackGuest);
    const date=new Date(), pad=(n,k=2)=>String(n).padStart(k,'0');
    const timestamp=[pad(date.getDate()),pad(date.getMonth()+1),date.getFullYear(),pad(date.getHours()),pad(date.getMinutes()),pad(date.getSeconds()),pad(date.getMilliseconds(),3)].join('');
    setJSON(GUEST,{version:1,id:fallbackGuest,createdAt:date.toISOString(),timestamp,suffix:fallbackGuest.replace(/[^a-z0-9]/gi,'').slice(-8).padStart(8,'0').toUpperCase(),displayName:''});
    return fallbackGuest;
  }
  function storageKey(userId, visitorId, flags = false) {
    return (flags ? FLAGS_PREFIX : PREFIX) + (userId ? 'u:' + userId : 'g:' + visitorId);
  }
  function getRuns(key) {
    const value = readJSON(key, []);
    return Array.isArray(value) ? value.filter(r => r && MODES.has(r.mode) && Array.isArray(r.answers)) : [];
  }
  function writeRuns(key, runs) {
    const kept = [...runs];
    let count = kept.reduce((n, run) => n + run.answers.length, 0);
    while (kept.length > LIMIT_RUNS || count > LIMIT_ANSWERS) {
      const index=kept.findIndex(run=>!pending(run));
      if(index<0)break;
      count-=kept.splice(index,1)[0].answers.length;
    }
    return setJSON(key,kept);
  }
  function getClient() {
    if (!cachedClient && typeof window.supabase?.createClient === 'function') {
      cachedClient = window.supabase.createClient('https://hssfjguysejbosvholqu.supabase.co', 'sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy');
    }
    return cachedClient;
  }
  function read({userId = null} = {}) {
    if (userId) return [...getRuns(storageKey(userId)), ...getRuns(storageKey(userId,null,true))];
    const currentGuest = guestId();
    const oldGuest = readJSON(FALLBACK_GUEST, null);
    return [...new Set([oldGuest,currentGuest].filter(Boolean))].flatMap(id=>[...getRuns(storageKey(null,id)),...getRuns(storageKey(null,id,true))]);
  }
  function create({mode, topic = null, sessionId = uuid(), client, startedAt: suppliedStart, userId: expectedUser} = {}) {
    if (!MODES.has(mode)) throw new TypeError('Nepoznata rubrika.');
    sessionId = text(sessionId, 100) || uuid();
    topic = text(topic, 140) || null;
    const timestamp=Date.parse(suppliedStart);
    let startedAt=Number.isFinite(timestamp)?new Date(Math.min(timestamp,Date.now())).toISOString():null;
    const visitorAtStart = guestId();
    const owner = Promise.resolve().then(async () => {
      try {
        const api = client || getClient();
        if (!api && readJSON(AUTH_KEY, null)) return null;
        const result = await api?.auth?.getSession();
        if (result?.error) return null;
        const userId = result?.data?.session?.user?.id || null;
        if (expectedUser !== undefined && expectedUser !== userId) return null;
        return {userId, visitorId: visitorAtStart, key: storageKey(userId, visitorAtStart, mode === 'zastave')};
      } catch (_) { return null; }
    });
    const bufferedViews=new Set();
    let chain = Promise.resolve(), closed = false, contributed = false;
    let active=false, activeMs = 0, lastTick = Date.now(), lastAction = lastTick;
    const isVisible = () => document.visibilityState === 'visible' && (mode !== 'zastave' || document.hasFocus());
    let visible = isVisible();
    const tick = () => {
      const now = Date.now();
      if (active && visible && now - lastAction < IDLE_MS) activeMs += Math.max(0, now - lastTick);
      lastTick = now;
    };
    const visibility = () => { tick(); visible = isVisible(); };
    document.addEventListener('visibilitychange', visibility);
    if(mode==='zastave'){window.addEventListener('focus',visibility);window.addEventListener('blur',visibility);}
    function enqueue(change) {
      const task = async () => {
        const identity = await owner;
        if (!identity) return false;
        const mutate = () => {
          const runs = getRuns(identity.key);
          const i = runs.findIndex(run => run.sessionId === sessionId && run.mode === mode);
          const next = change(i >= 0 ? runs[i] : null, identity);
          if (!next) return false;
          next.revision=revisionOf(next)+1;
          if (i >= 0) runs.splice(i, 1);
          runs.push(next);
          const saved=writeRuns(identity.key,runs);
          if(saved)scheduleFlush();
          return saved;
        };
        const locks = window.navigator?.locks;
        return locks ? locks.request(identity.key, mutate) : mutate();
      };
      chain = chain.then(task, task).catch(() => false);
      return chain;
    }
    function activate() {
      if(active)return;
      active=true;
      lastAction=lastTick=Date.now();
      startedAt||=new Date(lastTick).toISOString();
    }
    const viewCap = mode === 'pub_quiz' ? 70 : 600;
    function mergeViews(run, items) {
      const prior = Array.isArray(run.viewedIds) ? run.viewedIds : [];
      const next = [...new Set([...prior, ...items])].slice(0, viewCap);
      if (next.length === prior.length) return false;
      run.viewedIds = next;
      return true;
    }
    function view(id, {start: begin = true} = {}) {
      if (closed || id == null || document.visibilityState !== 'visible') return chain;
      const value=text(id,180);
      if (!value) return chain;
      if (!active) {
        if(bufferedViews.size < viewCap)bufferedViews.add(value);
        return begin ? start() : chain;
      }
      return enqueue(current => {
        if (!current || current.completed || !mergeViews(current,[value])) return null;
        contributed=true;
        return current;
      });
    }
    function start() {
      if(closed||active)return chain;
      activate();
      const views=[...bufferedViews];
      bufferedViews.clear();
      return enqueue((current,{userId,visitorId})=>{
        if(current?.completed)return null;
        const run=current||{sessionId,mode,topic,startedAt,userId,visitorId,answers:[],durationSeconds:0,finishedAt:null,completed:false};
        const changed=mergeViews(run,views);
        if(current&&!changed)return null;
        contributed=true;
        return run;
      });
    }
    function answer(item) {
      if (closed || item?.id == null) return Promise.resolve(false);
      void start();tick(); lastAction = lastTick;
      const durationSeconds = Math.round(activeMs / 1000);
      const skipped = Boolean(item.skipped);
      const event = {
        id: text(item.id, 180), question: text(item.question, 1000),
        chosen: skipped ? null : text(item.chosen, 300), expected: text(item.expected, 300),
        correct: !skipped && Boolean(item.correct), exact: !skipped && Boolean(item.exact),
        skipped, reason: skipped ? 'skipped' : text(item.reason, 48) || null,
        language:item.language==='en'||(item.language!=='hr'&&document.documentElement?.lang==='en')?'en':'hr',
        answerSeconds:Number.isFinite(item.answerSeconds)&&item.answerSeconds>=0?item.answerSeconds:null,
        answeredAt: new Date().toISOString()
      };
      return enqueue((current, {userId, visitorId}) => {
        if(current?.completed)return null;
        const duplicate=current?.answers.findIndex(a=>a.id===event.id)??-1;
        if(duplicate>=0){
          if(mode!=='pub_quiz')return null;
          const previous=current.answers[duplicate];
          const fields=['question','chosen','expected','correct','exact','skipped','reason','language','answerSeconds'];
          if(fields.every(field=>(previous[field]??null)===(event[field]??null)))return null;
        }else if((current?.answers.length||0)>=650)return null;
        const run=current||{sessionId,mode,topic,startedAt,userId,visitorId,answers:[]};
        mergeViews(run,[event.id]);
        const updated={...event,revision:revisionOf(run)+1};
        if(duplicate>=0)run.answers[duplicate]=updated;
        else run.answers.push(updated);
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
      if(mode==='zastave'){window.removeEventListener('focus',visibility);window.removeEventListener('blur',visibility);}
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
    function checkpoint(durationSeconds) {
      if(closed||!active)return chain;
      return enqueue(current=>{
        if(!current||current.completed||!Number.isFinite(durationSeconds)||durationSeconds<=(current.durationSeconds||0))return null;
        current.durationSeconds=Math.round(durationSeconds);
        return current;
      });
    }
    function interact() {
      if (closed) return;
      void start();
      tick(); lastAction = lastTick;
    }
    return {sessionId,start,view,answer,finish,interact,checkpoint};
  }
  const GUEST_SECRET='kviztogo_special_guest_secret_v1';
  const PROJECT='https://hssfjguysejbosvholqu.supabase.co';
  const PUBLIC_KEY='sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy';
  const revisionOf=run=>Number.isSafeInteger(run?.revision)?run.revision:0;
  const pending=run=>Number(run.syncedRevision??-1)<revisionOf(run);
  const locked=(key,task)=>window.navigator?.locks?window.navigator.locks.request(key,task):task();
  function getGuestSecret() {
    return locked(GUEST_SECRET,()=>{
      const saved=readJSON(GUEST_SECRET,null);
      if(typeof saved==='string'&&/^[0-9a-f]{64}$/.test(saved))return saved;
      if(!window.crypto?.getRandomValues)return null;
      const bytes=window.crypto.getRandomValues(new Uint8Array(32));
      const secret=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      return setJSON(GUEST_SECRET,secret)?secret:null;
    });
  }
  function uploadBody(run,secret) {
    return {
      p_session:run.sessionId,p_mode:run.mode,p_topic:run.topic||null,p_started:run.startedAt,
      p_finished:run.finishedAt||null,p_duration:Math.max(0,Math.round(Number(run.durationSeconds)||0)),
      p_completed:run.completed===true,p_visitor:run.visitorId||null,p_guest_key:secret,
      p_viewed:new Set(Array.isArray(run.viewedIds)?run.viewedIds:[]).size,
      p_answers:run.answers.filter(a=>revisionOf(a)>Number(run.syncedRevision??-1)).map(a=>({
        id:a.id,question:a.question,given:a.chosen,expected:a.expected,correct:a.correct,exact:a.exact,
        skipped:a.skipped,reason:a.reason,answered_at:a.answeredAt,language:a.language==='en'?'en':'hr',
        answer_seconds:a.answerSeconds??null
      }))
    };
  }
  async function upload(run,token,secret) {
    const headers={apikey:PUBLIC_KEY,'Content-Type':'application/json'};
    if(token)headers.Authorization='Bearer '+token;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try {
      const response=await fetch(PROJECT+'/rest/v1/rpc/ktg_save_special_stats',{
        method:'POST',headers,body:JSON.stringify(uploadBody(run,secret)),signal:controller.signal
      });
      return response.ok&&(await response.json())===true;
    }finally{clearTimeout(timeout);}
  }
  const failed=new Map();
  let flushTimer=null,flushDue=0,flushing=false,flushRequested=false;
  function scheduleFlush(delay=750){
    if(window.navigator?.onLine===false)return;
    const due=Date.now()+delay;
    if(flushTimer!==null&&flushDue<=due)return;
    clearTimeout(flushTimer);flushDue=due;
    flushTimer=setTimeout(()=>{flushTimer=null;void flush();},delay);
  }
  async function flush(){
    if(window.navigator?.onLine===false)return;
    if(flushing){flushRequested=true;return;}
    flushing=true;
    try{
      const api=getClient();if(!api)return;
      const result=await api.auth.getSession();
      if(result?.error){scheduleFlush(15000);return;}
      const session=result?.data?.session||null,userId=session?.user?.id||null;
      if(session&&(!userId||!session.access_token))return;
      const visitor=guestId(),prior=readJSON(FALLBACK_GUEST,null);
      const keys=userId?[storageKey(userId),storageKey(userId,null,true)]:[...new Set([visitor,prior].filter(Boolean).flatMap(id=>[storageKey(null,id),storageKey(null,id,true)]))];
      const items=keys.flatMap(key=>getRuns(key).filter(run=>pending(run)&&(run.userId||null)===userId&&run.answers.length<=650)
        .map(run=>({key,run,attemptKey:key+':'+run.sessionId})));
      if(!items.length)return;
      const guestSecret=userId?null:await getGuestSecret();
      if(!userId&&!guestSecret)return;
      const available=items.filter(item=>(failed.get(item.attemptKey)?.due||0)<=Date.now());
      for(const {key,run,attemptKey} of available.slice(0,4)){
        let ok=false;
        try{ok=await upload(run,session?.access_token||null,guestSecret);}catch(_){}
        if(ok){
          failed.delete(attemptKey);
          await locked(key,()=>{
            const fresh=getRuns(key),target=fresh.find(r=>r.sessionId===run.sessionId&&r.mode===run.mode);
            if(target){target.syncedRevision=Math.max(Number(target.syncedRevision??-1),revisionOf(run));writeRuns(key,fresh);}
          });
        }else{
          const n=Math.min(7,(failed.get(attemptKey)?.n||0)+1);
          if(failed.size>=256&&!failed.has(attemptKey))failed.delete(failed.keys().next().value);
          failed.set(attemptKey,{n,due:Date.now()+Math.min(120000,1000*2**n)});
        }
      }
      if(available.length>4)scheduleFlush(400);
      else{
        const retry=items.map(({attemptKey})=>failed.get(attemptKey)?.due).filter(Boolean);
        if(retry.length)scheduleFlush(Math.max(400,Math.min(...retry)-Date.now()));
      }
    }catch(_){scheduleFlush(15000);}
    finally{flushing=false;if(flushRequested){flushRequested=false;scheduleFlush(250);}}
  }
  function kick(){failed.clear();scheduleFlush(100);}
  window.addEventListener('online',kick);
  window.addEventListener('pageshow',kick);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')scheduleFlush(100);});
  scheduleFlush();
  window.KvizSpecialTracking={create,read,flush,visitorId:guestId};
})();

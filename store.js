// One small interface, two backends: Firebase Realtime Database when config.js is filled in,
// otherwise this browser's localStorage (preview mode; also syncs between tabs).
const LIVE = !!window.FIREBASE_CONFIG;

function setPath(obj, path, value) {
  const keys = path.split('/'), last = keys.pop();
  let o = obj;
  for (const k of keys) o = o[k] ??= {};
  if (value === null) delete o[last]; else o[last] = value;
}

const localStore = (() => {
  const mem = {}, subs = {}, key = id => 'xmas-padel:' + id;
  const get = id => { try { const s = localStorage.getItem(key(id)); if (s) return JSON.parse(s); } catch {} return mem[id] ? structuredClone(mem[id]) : null; };
  const put = (id, v) => { mem[id] = v; try { localStorage.setItem(key(id), JSON.stringify(v)); } catch {} subs[id]?.(get(id)); };
  addEventListener('storage', e => { for (const id in subs) if (e.key === key(id)) subs[id](get(id)); });
  return {
    uid: 'host', now: () => Date.now(),
    async init() {},
    async create(id, v) { put(id, v); },
    watch(id, cb) { subs[id] = cb; cb(get(id)); return () => delete subs[id]; },
    async update(id, changes) { const v = get(id); for (const p in changes) setPath(v, p, changes[p]); put(id, v); }
  };
})();

const fireStore = (() => {
  let db;
  const loaded = {}; // a failed script is forgotten, so it can be tried again
  // The browser refuses a script that does not match its hash. Update these when changing the Firebase version.
  const HASH = {
    app: 'sha384-AQ3POAMqIhwS81FrUH95ekxqBZHeP5tG2JfEL3+7GuTtfRLWnrRh32UxwzM+//A9',
    auth: 'sha384-TnlRYaR4JYz/lpaGuaiU61PjNberSA4vjLjtF+oRC/IkohkJqnWxw5EmDSOt1vA1',
    database: 'sha384-1/m+A1jVWbD3yiK3/vtFvm1+LjK1WLpSoDY+Kaxppwn/yP9BVSgdHTNQVOjrzUO5'
  };
  const load = name => loaded[name] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `https://www.gstatic.com/firebasejs/10.12.2/firebase-${name}-compat.js`; s.integrity = HASH[name]; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { delete loaded[name]; no(new Error('Could not load Firebase')); }; document.head.append(s); });
  const ref = id => db.ref('tournaments/' + id);
  return {
    uid: null, now: () => firebase.database.ServerValue.TIMESTAMP,
    async init() {
      await load('app');
      await Promise.all([load('auth'), load('database')]);
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      await firebase.auth().setPersistence('local');
      // Wait for a saved sign-in first, so a refresh keeps the host as the host.
      const user = await new Promise(ok => { const off = firebase.auth().onAuthStateChanged(u => { off(); ok(u); }); });
      this.uid = (user || (await firebase.auth().signInAnonymously()).user).uid;
      db = firebase.database();
      // Firebase marks a websocket as failed until it has settled, so a quick refresh or a dropped connection makes the next
      // visit fall back to long polling. That loads scripts our Content-Security-Policy blocks, and the page never loads.
      // Always use the websocket instead. This must run before the first ref().
      db.INTERNAL.forceWebSockets();
    },
    create: (id, v) => ref(id).set(v),
    watch(id, cb) { const r = ref(id), f = s => cb(s.val()); r.on('value', f, e => fail(e)); return () => r.off('value', f); },
    update: (id, changes) => ref(id).update(changes)
  };
})();

const store = LIVE ? fireStore : localStore;
// Connects once, when first needed, so the start screen never waits for Firebase.
let link;
const connect = () => link ??= store.init().catch(e => { link = null; throw e; });

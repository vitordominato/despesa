/* Orçamento da Família — App principal
   Dados ficam só no localStorage do dispositivo. Nada vai pra servidor. */
(function () {
  'use strict';

  var React = window.React;
  var ReactDOM = window.ReactDOM;
  var Recharts = window.Recharts;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useMemo = React.useMemo;
  var useRef = React.useRef;
  var useCallback = React.useCallback;

  // ───────────────────────── persistência ─────────────────────────
  var STORAGE_KEY = 'orcamento-familia-v1';
  var AUTH_KEY = 'orcamento-familia-auth-v1';
  var SESSION_KEY = 'orcamento-familia-session-v1';
  var SCHEMA_VERSION = 2;

  // ───────────────────────── autenticação local ─────────────────────────
  function randomSalt() {
    var bytes = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
    return s;
  }

  function hashPassword(password, salt) {
    var enc = new TextEncoder().encode(salt + '|' + password);
    return crypto.subtle.digest('SHA-256', enc).then(function (buf) {
      var arr = new Uint8Array(buf);
      var s = '';
      for (var i = 0; i < arr.length; i++) s += arr[i].toString(16).padStart(2, '0');
      return s;
    });
  }

  function loadAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || !p.salt || !p.hash) return null;
      return p;
    } catch (e) { return null; }
  }
  function saveAuth(auth) {
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(auth)); return true; }
    catch (e) { return false; }
  }
  function clearAuth() {
    try { localStorage.removeItem(AUTH_KEY); } catch (e) {}
  }
  function hasSession() {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; }
  }
  function startSession() {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
  }
  function endSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  var DEFAULT_PALETTE = [
    '#047857', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#84cc16', '#f97316', '#6366f1',
    '#22c55e', '#eab308', '#06b6d4', '#a855f7', '#dc2626',
    '#0284c7', '#65a30d', '#d97706', '#9333ea', '#0d9488'
  ];

  var DEFAULT_CASA_NAMES = [
    'Aluguel / Financiamento',
    'Condomínio',
    'Energia elétrica',
    'Água',
    'Gás',
    'Internet',
    'Telefone / Celular',
    'Supermercado',
    'Padaria / Hortifrúti',
    'Combustível',
    'Transporte',
    'Plano de saúde',
    'Farmácia',
    'Educação',
    'Lazer',
    'Vestuário',
    'Streaming / Assinaturas',
    'Cartão de crédito',
    'Outros'
  ];

  var DEFAULT_CNPJ_NAMES = [
    'PIS',
    'Confins',
    'ISS',
    'DARF Prev',
    'FGTS',
    'Salário Secretária',
    'Extra Secretária',
    'Rio Card',
    'Faxina',
    'Bruna',
    'Luz',
    'Condomínio',
    'Vivo',
    'IPTU',
    'ADCONT',
    'Plano de Saúde'
  ];

  function makeDefaultCategories() {
    var casa = DEFAULT_CASA_NAMES.map(function (name, i) {
      return { id: 'c' + (i + 1), name: name, color: DEFAULT_PALETTE[i % DEFAULT_PALETTE.length], account: 'casa' };
    });
    var cnpj = DEFAULT_CNPJ_NAMES.map(function (name, i) {
      return { id: 'cnpj' + (i + 1), name: name, color: DEFAULT_PALETTE[(i + 4) % DEFAULT_PALETTE.length], account: 'cnpj' };
    });
    return casa.concat(cnpj);
  }

  function defaultSettings() {
    return {
      notifications: false,
      autoBackup: { enabled: false, intervalDays: 7, lastAt: null },
      fileLink: { name: null, linkedAt: null }
    };
  }
  function makeEmptyState() {
    return {
      version: SCHEMA_VERSION,
      categories: makeDefaultCategories(),
      entries: {},
      meta: {},
      settings: defaultSettings()
    };
  }

  function migrateState(parsed) {
    if (!parsed.meta || typeof parsed.meta !== 'object') parsed.meta = {};
    if (!parsed.settings || typeof parsed.settings !== 'object') parsed.settings = defaultSettings();
    if (!parsed.settings.autoBackup) parsed.settings.autoBackup = { enabled: false, intervalDays: 7, lastAt: null };
    if (!parsed.settings.fileLink) parsed.settings.fileLink = { name: null, linkedAt: null };
    var changed = false;
    // ensure all categories have account; legacy => 'casa'
    parsed.categories.forEach(function (c) {
      if (!c.account) { c.account = 'casa'; changed = true; }
    });
    // ensure CNPJ defaults exist if no cnpj categories at all
    var hasCnpj = parsed.categories.some(function (c) { return c.account === 'cnpj'; });
    if (!hasCnpj) {
      DEFAULT_CNPJ_NAMES.forEach(function (name, i) {
        parsed.categories.push({
          id: 'cnpj' + (i + 1),
          name: name,
          color: DEFAULT_PALETTE[(i + 4) % DEFAULT_PALETTE.length],
          account: 'cnpj'
        });
      });
      changed = true;
    }
    parsed.version = SCHEMA_VERSION;
    return parsed;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeEmptyState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return makeEmptyState();
      if (!Array.isArray(parsed.categories)) parsed.categories = makeDefaultCategories();
      if (!parsed.entries || typeof parsed.entries !== 'object') parsed.entries = {};
      return migrateState(parsed);
    } catch (e) {
      console.warn('Falha ao carregar dados:', e);
      return makeEmptyState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error('Falha ao salvar (storage cheio?):', e);
      return false;
    }
  }

  // ───────────────────────── IndexedDB (file handle) ─────────────────────────
  var IDB_NAME = 'orcamento-handles';
  var IDB_STORE = 'handles';

  function openHandleDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function idbGet(key) {
    return openHandleDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var r = tx.objectStore(IDB_STORE).get(key);
        r.onsuccess = function () { resolve(r.result); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function idbSet(key, value) {
    return openHandleDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        var r = tx.objectStore(IDB_STORE).put(value, key);
        r.onsuccess = function () { resolve(); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function idbDel(key) {
    return openHandleDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        var r = tx.objectStore(IDB_STORE).delete(key);
        r.onsuccess = function () { resolve(); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }

  // ───────────────────────── File System Access ─────────────────────────
  function fsSupported() { return typeof window.showSaveFilePicker === 'function'; }

  function pickSaveFile(suggestedName) {
    return window.showSaveFilePicker({
      suggestedName: suggestedName || 'orcamento.json',
      types: [{ description: 'Orçamento JSON', accept: { 'application/json': ['.json'] } }]
    });
  }
  function pickOpenFile() {
    return window.showOpenFilePicker({
      multiple: false,
      types: [{ description: 'Orçamento JSON', accept: { 'application/json': ['.json'] } }]
    }).then(function (arr) { return arr[0]; });
  }
  function ensurePermission(handle, mode) {
    if (!handle || !handle.queryPermission) return Promise.resolve(false);
    var opts = { mode: mode || 'readwrite' };
    return handle.queryPermission(opts).then(function (p) {
      if (p === 'granted') return true;
      return handle.requestPermission(opts).then(function (p2) { return p2 === 'granted'; });
    });
  }
  function readHandleJSON(handle) {
    return handle.getFile().then(function (file) {
      return file.text().then(function (text) {
        if (!text || !text.trim()) return null;
        return JSON.parse(text);
      });
    });
  }
  function writeHandleJSON(handle, data) {
    return handle.createWritable().then(function (w) {
      return w.write(JSON.stringify(data, null, 2)).then(function () { return w.close(); });
    });
  }

  // ───────────────────────── helpers ─────────────────────────
  var MONTH_NAMES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var MONTH_NAMES_LONG = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

  function monthKey(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    return y + '-' + m;
  }
  function parseMonth(key) {
    var p = key.split('-');
    return { year: +p[0], month: +p[1] };
  }
  function monthLabel(key) {
    var p = parseMonth(key);
    return MONTH_NAMES[p.month - 1] + '/' + String(p.year).slice(-2);
  }
  function monthLabelLong(key) {
    var p = parseMonth(key);
    return MONTH_NAMES_LONG[p.month - 1] + ' de ' + p.year;
  }
  function shiftMonth(key, delta) {
    var p = parseMonth(key);
    var d = new Date(p.year, p.month - 1 + delta, 1);
    return monthKey(d);
  }
  function currentMonthKey() { return monthKey(new Date()); }
  function fmtBRL(v) {
    var n = Number(v) || 0;
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function parseBRLInput(str) {
    if (str == null || str === '') return 0;
    var s = String(str).replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  function fmtNumberInput(v) {
    if (!v) return '';
    return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function uid() {
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function entryTotal(entry) {
    if (!entry) return 0;
    var t = 0;
    for (var k in entry) if (Object.prototype.hasOwnProperty.call(entry, k)) t += Number(entry[k]) || 0;
    return t;
  }
  function entryTotalForCats(entry, catIds) {
    if (!entry) return 0;
    var t = 0;
    for (var i = 0; i < catIds.length; i++) t += Number(entry[catIds[i]]) || 0;
    return t;
  }

  function todayStartLocal() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function parseISODate(s) {
    if (!s) return null;
    var p = String(s).split('-');
    if (p.length !== 3) return null;
    var y = +p[0], m = +p[1], d = +p[2];
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  function fmtDateBR(s) {
    var d = parseISODate(s);
    if (!d) return '';
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }
  function diffDays(a, b) {
    return Math.round((a - b) / 86400000);
  }

  function getMeta(state, monthKey, catId) {
    return (state.meta && state.meta[monthKey] && state.meta[monthKey][catId]) || {};
  }

  function computeAlerts(state) {
    var today = todayStartLocal();
    var out = [];
    var meta = state.meta || {};
    for (var mk in meta) {
      if (!Object.prototype.hasOwnProperty.call(meta, mk)) continue;
      var month = meta[mk];
      for (var catId in month) {
        if (!Object.prototype.hasOwnProperty.call(month, catId)) continue;
        var item = month[catId];
        if (!item || !item.dueDate || item.paid) continue;
        var due = parseISODate(item.dueDate);
        if (!due) continue;
        var d = diffDays(due, today);
        if (d >= -1 && d <= 2) {
          var cat = state.categories.find(function (c) { return c.id === catId; });
          if (!cat) continue;
          var val = state.entries[mk] && Number(state.entries[mk][catId]) || 0;
          out.push({
            catId: catId, catName: cat.name, account: cat.account,
            color: cat.color, monthKey: mk,
            dueDate: item.dueDate, daysUntil: d, value: val
          });
        }
      }
    }
    return out.sort(function (a, b) { return a.daysUntil - b.daysUntil; });
  }

  function alertWhen(daysUntil) {
    if (daysUntil < 0) return 'Vencido';
    if (daysUntil === 0) return 'Vence hoje';
    if (daysUntil === 1) return 'Vence amanhã';
    return 'Vence em ' + daysUntil + ' dias';
  }

  // ───────────────────────── notificações OS ─────────────────────────
  var NOTIFIED_KEY = 'orcamento-notified-v1';
  function loadNotified() {
    try { return JSON.parse(sessionStorage.getItem(NOTIFIED_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveNotified(o) {
    try { sessionStorage.setItem(NOTIFIED_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function maybeNotify(alerts) {
    if (typeof Notification === 'undefined') return;
    if (Notification.permission !== 'granted') return;
    var already = loadNotified();
    var today = todayStartLocal().toISOString().slice(0, 10);
    alerts.forEach(function (a) {
      var key = today + '|' + a.monthKey + '|' + a.catId + '|' + a.daysUntil;
      if (already[key]) return;
      try {
        new Notification('Vencimento — ' + a.catName, {
          body: alertWhen(a.daysUntil) + ' · ' + fmtBRL(a.value) + ' (' + a.account.toUpperCase() + ')',
          tag: key,
          icon: './apple-touch-icon.png'
        });
        already[key] = 1;
      } catch (e) {}
    });
    saveNotified(already);
  }

  // ───────────────────────── ícones ─────────────────────────
  function Icon(p, children) {
    return h('svg', {
      width: 22, height: 22, viewBox: '0 0 24 24',
      fill: 'none', stroke: 'currentColor', strokeWidth: 2,
      strokeLinecap: 'round', strokeLinejoin: 'round'
    }, children);
  }
  var IconDash = function () { return Icon({}, [
    h('rect', { key: 1, x: 3, y: 3, width: 7, height: 9, rx: 1 }),
    h('rect', { key: 2, x: 14, y: 3, width: 7, height: 5, rx: 1 }),
    h('rect', { key: 3, x: 14, y: 12, width: 7, height: 9, rx: 1 }),
    h('rect', { key: 4, x: 3, y: 16, width: 7, height: 5, rx: 1 })
  ]); };
  var IconHome = function () { return Icon({}, [
    h('path', { key: 1, d: 'M3 12 12 3l9 9' }),
    h('path', { key: 2, d: 'M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10' })
  ]); };
  var IconBriefcase = function () { return Icon({}, [
    h('rect', { key: 1, x: 3, y: 7, width: 18, height: 13, rx: 2 }),
    h('path', { key: 2, d: 'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }),
    h('path', { key: 3, d: 'M3 12h18' })
  ]); };
  var IconHist = function () { return Icon({}, [
    h('path', { key: 1, d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }),
    h('path', { key: 2, d: 'M3 3v5h5' }),
    h('path', { key: 3, d: 'M12 7v5l4 2' })
  ]); };
  var IconGear = function () { return Icon({}, [
    h('circle', { key: 1, cx: 12, cy: 12, r: 3 }),
    h('path', { key: 2, d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z' })
  ]); };
  var IconChevL = function () { return Icon({}, h('polyline', { points: '15 18 9 12 15 6' })); };
  var IconChevR = function () { return Icon({}, h('polyline', { points: '9 18 15 12 9 6' })); };
  var IconPlus = function () { return Icon({}, [
    h('line', { key: 1, x1: 12, y1: 5, x2: 12, y2: 19 }),
    h('line', { key: 2, x1: 5, y1: 12, x2: 19, y2: 12 })
  ]); };
  var IconTrash = function () { return Icon({}, [
    h('polyline', { key: 1, points: '3 6 5 6 21 6' }),
    h('path', { key: 2, d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }),
    h('path', { key: 3, d: 'M10 11v6' }),
    h('path', { key: 4, d: 'M14 11v6' })
  ]); };
  var IconDownload = function () { return Icon({}, [
    h('path', { key: 1, d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
    h('polyline', { key: 2, points: '7 10 12 15 17 10' }),
    h('line', { key: 3, x1: 12, y1: 15, x2: 12, y2: 3 })
  ]); };
  var IconUpload = function () { return Icon({}, [
    h('path', { key: 1, d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
    h('polyline', { key: 2, points: '17 8 12 3 7 8' }),
    h('line', { key: 3, x1: 12, y1: 3, x2: 12, y2: 15 })
  ]); };
  var IconCheck = function () { return Icon({}, h('polyline', { points: '20 6 9 17 4 12' })); };

  // ───────────────────────── toast ─────────────────────────
  function useToast() {
    var s = useState(null);
    var msg = s[0], setMsg = s[1];
    var timer = useRef(null);
    var show = useCallback(function (m) {
      setMsg(m);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(function () { setMsg(null); }, 2200);
    }, []);
    var node = msg ? h('div', { className: 'toast' }, msg) : null;
    return [show, node];
  }

  // ───────────────────────── confirm modal ─────────────────────────
  function ConfirmModal(props) {
    if (!props.open) return null;
    return h('div', { className: 'modal-backdrop', onClick: props.onCancel },
      h('div', { className: 'modal', onClick: function (e) { e.stopPropagation(); } }, [
        h('h3', { key: 1 }, props.title),
        h('p', { key: 2 }, props.message),
        h('div', { key: 3, className: 'actions' }, [
          h('button', { key: 1, className: 'btn ghost', onClick: props.onCancel }, 'Cancelar'),
          h('button', { key: 2, className: 'btn ' + (props.danger ? 'danger' : 'primary'), onClick: props.onConfirm },
            props.confirmLabel || 'Confirmar')
        ])
      ])
    );
  }

  // ───────────────────────── banner de alertas ─────────────────────────
  function AlertsBanner(props) {
    var alerts = props.alerts;
    if (!alerts || alerts.length === 0) return null;
    return h('div', { className: 'alert-banner' }, [
      h('h3', { key: 1 }, '⚠️ Vencimentos próximos (' + alerts.length + ')'),
      h('div', { key: 2, className: 'alert-list' }, alerts.map(function (a) {
        return h('div', { key: a.monthKey + a.catId, className: 'item' }, [
          h('span', { key: 1 }, a.catName + ' · ' + a.account.toUpperCase() + ' · ' + fmtBRL(a.value)),
          h('span', { key: 2, className: 'when' }, alertWhen(a.daysUntil) + ' (' + fmtDateBR(a.dueDate) + ')')
        ]);
      }))
    ]);
  }

  // ───────────────────────── Painel ─────────────────────────
  function Dashboard(props) {
    var state = props.state;
    var alerts = props.alerts;
    var entries = state.entries;
    var categories = state.categories;
    var now = currentMonthKey();
    var thisYear = parseMonth(now).year;

    var as = useState('todos');
    var account = as[0], setAccount = as[1];

    var filteredCats = useMemo(function () {
      if (account === 'todos') return categories;
      return categories.filter(function (c) { return c.account === account; });
    }, [categories, account]);
    var filteredIds = useMemo(function () {
      return filteredCats.map(function (c) { return c.id; });
    }, [filteredCats]);

    var months = useMemo(function () {
      var arr = [];
      for (var i = 11; i >= 0; i--) arr.push(shiftMonth(now, -i));
      return arr;
    }, [now]);

    var monthlyTotals = useMemo(function () {
      return months.map(function (k) {
        return { mes: monthLabel(k), key: k, total: entryTotalForCats(entries[k], filteredIds) };
      });
    }, [months, entries, filteredIds]);

    var totalThisMonth = entryTotalForCats(entries[now], filteredIds);
    var totalLastMonth = entryTotalForCats(entries[shiftMonth(now, -1)], filteredIds);
    var deltaPct = totalLastMonth > 0 ? ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100 : 0;

    var yearKeys = months.filter(function (k) { return parseMonth(k).year === thisYear; });
    var totalYear = yearKeys.reduce(function (s, k) { return s + entryTotalForCats(entries[k], filteredIds); }, 0);

    var nonZero = monthlyTotals.filter(function (m) { return m.total > 0; });
    var avgMonthly = nonZero.length ? nonZero.reduce(function (s, m) { return s + m.total; }, 0) / nonZero.length : 0;

    var byCategoryThisMonth = useMemo(function () {
      var entry = entries[now] || {};
      return filteredCats.map(function (c) {
        return { name: c.name, value: Number(entry[c.id]) || 0, color: c.color };
      }).filter(function (x) { return x.value > 0; })
        .sort(function (a, b) { return b.value - a.value; });
    }, [entries, filteredCats, now]);

    // resumo casa vs cnpj
    var totalsByAccount = useMemo(function () {
      var entry = entries[now] || {};
      var casaIds = categories.filter(function (c) { return c.account === 'casa'; }).map(function (c) { return c.id; });
      var cnpjIds = categories.filter(function (c) { return c.account === 'cnpj'; }).map(function (c) { return c.id; });
      return {
        casa: entryTotalForCats(entry, casaIds),
        cnpj: entryTotalForCats(entry, cnpjIds)
      };
    }, [entries, categories, now]);

    var RC = Recharts;

    return h(React.Fragment, null, [
      h(AlertsBanner, { key: 'alerts', alerts: alerts }),

      h('div', { key: 'seg', className: 'row', style: { marginBottom: 12, justifyContent: 'center' } },
        h('div', { className: 'segment' }, [
          h('button', { key: 1, className: account === 'todos' ? 'active' : '', onClick: function () { setAccount('todos'); } }, 'Todos'),
          h('button', { key: 2, className: account === 'casa' ? 'active' : '', onClick: function () { setAccount('casa'); } }, 'Casa'),
          h('button', { key: 3, className: account === 'cnpj' ? 'active' : '', onClick: function () { setAccount('cnpj'); } }, 'CNPJ')
        ])
      ),

      h('div', { key: 'kpis', className: 'grid-2' }, [
        h('div', { key: 1, className: 'kpi' }, [
          h('div', { key: 1, className: 'label' }, 'Mês atual'),
          h('div', { key: 2, className: 'value' }, fmtBRL(totalThisMonth)),
          totalLastMonth > 0 ? h('div', {
            key: 3,
            className: 'delta ' + (deltaPct >= 0 ? 'up' : 'down')
          }, (deltaPct >= 0 ? '▲ +' : '▼ ') + Math.abs(deltaPct).toFixed(1) + '% vs mês anterior') : null
        ]),
        h('div', { key: 2, className: 'kpi' }, [
          h('div', { key: 1, className: 'label' }, 'Total em ' + thisYear),
          h('div', { key: 2, className: 'value' }, fmtBRL(totalYear)),
          h('div', { key: 3, className: 'delta' }, nonZero.length + ' ' + (nonZero.length === 1 ? 'mês com dados' : 'meses com dados'))
        ]),
        h('div', { key: 3, className: 'kpi' }, [
          h('div', { key: 1, className: 'label' }, 'Média mensal'),
          h('div', { key: 2, className: 'value' }, fmtBRL(avgMonthly))
        ]),
        h('div', { key: 4, className: 'kpi' }, [
          h('div', { key: 1, className: 'label' }, 'Maior mês'),
          h('div', { key: 2, className: 'value' }, (function () {
            var max = monthlyTotals.reduce(function (a, b) { return b.total > a.total ? b : a; }, { total: 0 });
            return max.total > 0 ? fmtBRL(max.total) : '—';
          })())
        ])
      ]),

      account === 'todos' ? h('div', { key: 'split', className: 'card' }, [
        h('h2', { key: 1 }, 'Casa x CNPJ — ' + monthLabelLong(now)),
        h('div', { key: 2, className: 'grid-2' }, [
          h('div', { key: 1 }, [
            h('div', { key: 1, style: { fontSize: 12, color: 'var(--muted)' } }, 'CASA'),
            h('div', { key: 2, style: { fontSize: 20, fontWeight: 700, color: 'var(--primary)' } }, fmtBRL(totalsByAccount.casa))
          ]),
          h('div', { key: 2 }, [
            h('div', { key: 1, style: { fontSize: 12, color: 'var(--muted)' } }, 'CNPJ'),
            h('div', { key: 2, style: { fontSize: 20, fontWeight: 700, color: '#7c3aed' } }, fmtBRL(totalsByAccount.cnpj))
          ])
        ])
      ]) : null,

      h('div', { key: 'evo', className: 'card' }, [
        h('h2', { key: 1 }, 'Evolução mensal (12 meses)'),
        h('div', { key: 2, className: 'chart-box' },
          h(RC.ResponsiveContainer, { width: '100%', height: '100%' },
            h(RC.AreaChart, { data: monthlyTotals, margin: { top: 5, right: 10, left: 0, bottom: 5 } }, [
              h('defs', { key: 1 },
                h('linearGradient', { id: 'gEvo', x1: 0, y1: 0, x2: 0, y2: 1 }, [
                  h('stop', { key: 1, offset: '0%', stopColor: '#10b981', stopOpacity: 0.6 }),
                  h('stop', { key: 2, offset: '100%', stopColor: '#10b981', stopOpacity: 0 })
                ])
              ),
              h(RC.CartesianGrid, { key: 2, strokeDasharray: '3 3', stroke: 'rgba(127,127,127,0.2)' }),
              h(RC.XAxis, { key: 3, dataKey: 'mes', fontSize: 11, tickMargin: 4 }),
              h(RC.YAxis, { key: 4, fontSize: 11, tickFormatter: function (v) { return v >= 1000 ? 'R$' + Math.round(v / 100) / 10 + 'k' : 'R$' + v; }, width: 50 }),
              h(RC.Tooltip, { key: 5, formatter: function (v) { return fmtBRL(v); }, labelStyle: { color: '#333' } }),
              h(RC.Area, { key: 6, type: 'monotone', dataKey: 'total', stroke: '#047857', strokeWidth: 2, fill: 'url(#gEvo)' })
            ])
          )
        )
      ]),

      h('div', { key: 'cat', className: 'card' }, [
        h('h2', { key: 1 }, 'Por categoria — ' + monthLabelLong(now)),
        byCategoryThisMonth.length === 0
          ? h('div', { key: 2, className: 'empty' }, 'Nenhum lançamento neste mês ainda.')
          : h('div', { key: 2, className: 'chart-box' },
              h(RC.ResponsiveContainer, { width: '100%', height: '100%' },
                h(RC.BarChart, { data: byCategoryThisMonth, layout: 'vertical', margin: { top: 5, right: 10, left: 0, bottom: 5 } }, [
                  h(RC.CartesianGrid, { key: 1, strokeDasharray: '3 3', stroke: 'rgba(127,127,127,0.2)' }),
                  h(RC.XAxis, { key: 2, type: 'number', fontSize: 11, tickFormatter: function (v) { return v >= 1000 ? 'R$' + Math.round(v / 100) / 10 + 'k' : 'R$' + v; } }),
                  h(RC.YAxis, { key: 3, type: 'category', dataKey: 'name', fontSize: 11, width: 120 }),
                  h(RC.Tooltip, { key: 4, formatter: function (v) { return fmtBRL(v); } }),
                  h(RC.Bar, { key: 5, dataKey: 'value', radius: [0, 6, 6, 0] },
                    byCategoryThisMonth.map(function (e, i) {
                      return h(RC.Cell, { key: i, fill: e.color });
                    })
                  )
                ])
              )
            )
      ])
    ]);
  }

  // ───────────────────────── Lançar ─────────────────────────
  function EntryEditor(props) {
    var state = props.state;
    var setState = props.setState;
    var account = props.account; // 'casa' ou 'cnpj'
    var notify = props.notify;

    var cats = useMemo(function () {
      return state.categories.filter(function (c) { return c.account === account; });
    }, [state.categories, account]);

    var ms = useState(currentMonthKey());
    var month = ms[0], setMonth = ms[1];

    var entry = state.entries[month] || {};
    var ls = useState(function () {
      var m = {};
      cats.forEach(function (c) {
        m[c.id] = entry[c.id] ? fmtNumberInput(entry[c.id]) : '';
      });
      return m;
    });
    var local = ls[0], setLocal = ls[1];

    useEffect(function () {
      var entry = state.entries[month] || {};
      var m = {};
      cats.forEach(function (c) {
        m[c.id] = entry[c.id] ? fmtNumberInput(entry[c.id]) : '';
      });
      setLocal(m);
    }, [month, account, cats]);

    function commitValue(catId, str) {
      var num = parseBRLInput(str);
      setState(function (prev) {
        var entries = Object.assign({}, prev.entries);
        var e = Object.assign({}, entries[month] || {});
        if (num > 0) e[catId] = num; else delete e[catId];
        if (Object.keys(e).length === 0) delete entries[month]; else entries[month] = e;
        return Object.assign({}, prev, { entries: entries });
      });
    }

    function setMetaField(catId, field, value) {
      setState(function (prev) {
        var meta = Object.assign({}, prev.meta || {});
        var monthMeta = Object.assign({}, meta[month] || {});
        var item = Object.assign({}, monthMeta[catId] || {});
        if (value == null || value === '' || value === false) {
          delete item[field];
        } else {
          item[field] = value;
        }
        if (Object.keys(item).length === 0) {
          delete monthMeta[catId];
        } else {
          monthMeta[catId] = item;
        }
        if (Object.keys(monthMeta).length === 0) {
          delete meta[month];
        } else {
          meta[month] = monthMeta;
        }
        return Object.assign({}, prev, { meta: meta });
      });
    }

    var total = cats.reduce(function (s, c) { return s + parseBRLInput(local[c.id] || ''); }, 0);
    var totalPaid = cats.reduce(function (s, c) {
      var m = getMeta(state, month, c.id);
      return m.paid ? s + parseBRLInput(local[c.id] || '') : s;
    }, 0);
    var totalPending = total - totalPaid;

    return h(React.Fragment, null, [
      h('div', { key: 'mp', className: 'card' }, [
        h('div', { key: 1, className: 'row between' }, [
          h('div', { key: 1 }, [
            h('div', { key: 1, style: { fontSize: 12, color: 'var(--muted)' } }, account === 'casa' ? 'CASA · MÊS' : 'CNPJ · MÊS'),
            h('div', { key: 2, style: { fontSize: 18, fontWeight: 600, marginTop: 2 } }, monthLabelLong(month))
          ]),
          h('div', { key: 2, className: 'month-picker' }, [
            h('button', { key: 1, className: 'btn arrow', onClick: function () { setMonth(shiftMonth(month, -1)); }, 'aria-label': 'Mês anterior' }, h(IconChevL)),
            h('button', { key: 2, className: 'btn arrow', onClick: function () { setMonth(shiftMonth(month, 1)); }, 'aria-label': 'Próximo mês' }, h(IconChevR))
          ])
        ]),
        h('div', { key: 2, className: 'help' }, 'Valores salvam automaticamente. Deixe em branco o que não se aplica. Use a data de vencimento para receber alertas.')
      ]),

      h('div', { key: 'cats', className: 'card', style: { padding: 0 } },
        cats.length === 0
          ? h('div', { className: 'empty' }, 'Nenhuma categoria nesta aba. Vá em Ajustes para adicionar.')
          : cats.map(function (c) {
              var m = getMeta(state, month, c.id);
              var isPaid = !!m.paid;
              return h('div', { key: c.id, className: 'expense-item' + (isPaid ? ' paid' : '') }, [
                h('div', { key: 1, className: 'top' }, [
                  h('div', { key: 1, className: 'swatch', style: { background: c.color } }),
                  h('div', { key: 2, className: 'name' }, c.name),
                  h('label', { key: 3, className: 'pago-toggle' + (isPaid ? ' is-paid' : '') }, [
                    h('input', {
                      key: 1, type: 'checkbox', checked: isPaid,
                      onChange: function (e) { setMetaField(c.id, 'paid', e.target.checked); }
                    }),
                    isPaid ? h(IconCheck, { key: 2 }) : null,
                    h('span', { key: 3 }, isPaid ? 'Pago' : 'Marcar pago')
                  ])
                ]),
                h('div', { key: 2, className: 'fields' }, [
                  h('label', { key: 1 }, [
                    h('span', { key: 1, className: 'lab' }, 'Valor'),
                    h('div', { key: 2, className: 'val-wrap' }, [
                      h('span', { key: 1, className: 'prefix' }, 'R$'),
                      h('input', {
                        key: 2,
                        type: 'text',
                        inputMode: 'decimal',
                        placeholder: '0,00',
                        value: local[c.id] || '',
                        onChange: function (e) {
                          var v = e.target.value.replace(/[^0-9.,]/g, '');
                          setLocal(function (prev) { var n = Object.assign({}, prev); n[c.id] = v; return n; });
                        },
                        onBlur: function (e) {
                          var num = parseBRLInput(e.target.value);
                          var fmt = num > 0 ? fmtNumberInput(num) : '';
                          setLocal(function (prev) { var n = Object.assign({}, prev); n[c.id] = fmt; return n; });
                          commitValue(c.id, e.target.value);
                        }
                      })
                    ])
                  ]),
                  h('label', { key: 2 }, [
                    h('span', { key: 1, className: 'lab' }, 'Vencimento'),
                    h('input', {
                      key: 2,
                      type: 'date',
                      value: m.dueDate || '',
                      onChange: function (e) { setMetaField(c.id, 'dueDate', e.target.value || null); }
                    })
                  ])
                ])
              ]);
            })
      ),

      h('div', { key: 'sum', className: 'card' }, [
        h('div', { key: 1, className: 'row between', style: { marginBottom: 4 } }, [
          h('div', { key: 1, style: { fontSize: 13, color: 'var(--muted)' } }, 'TOTAL DO MÊS'),
          h('div', { key: 2, style: { fontSize: 22, fontWeight: 700 } }, fmtBRL(total))
        ]),
        h('div', { key: 2, className: 'row between', style: { fontSize: 13, color: 'var(--muted)' } }, [
          h('div', { key: 1 }, 'Pago: ' + fmtBRL(totalPaid)),
          h('div', { key: 2 }, 'Pendente: ' + fmtBRL(totalPending))
        ])
      ])
    ]);
  }

  // ───────────────────────── Histórico ─────────────────────────
  function History(props) {
    var state = props.state;
    var entries = state.entries;
    var categories = state.categories;

    var as = useState('todos');
    var account = as[0], setAccount = as[1];

    var visCats = useMemo(function () {
      if (account === 'todos') return categories;
      return categories.filter(function (c) { return c.account === account; });
    }, [categories, account]);

    var monthKeys = useMemo(function () {
      return Object.keys(entries).slice().sort();
    }, [entries]);

    var totalsByCat = visCats.map(function (c) {
      var t = monthKeys.reduce(function (s, k) { return s + (Number(entries[k] && entries[k][c.id]) || 0); }, 0);
      return { id: c.id, total: t };
    });
    var grand = totalsByCat.reduce(function (s, x) { return s + x.total; }, 0);

    return h(React.Fragment, null, [
      h('div', { key: 'seg', className: 'row', style: { marginBottom: 12, justifyContent: 'center' } },
        h('div', { className: 'segment' }, [
          h('button', { key: 1, className: account === 'todos' ? 'active' : '', onClick: function () { setAccount('todos'); } }, 'Todos'),
          h('button', { key: 2, className: account === 'casa' ? 'active' : '', onClick: function () { setAccount('casa'); } }, 'Casa'),
          h('button', { key: 3, className: account === 'cnpj' ? 'active' : '', onClick: function () { setAccount('cnpj'); } }, 'CNPJ')
        ])
      ),
      monthKeys.length === 0
        ? h('div', { key: 'e', className: 'card empty' }, 'Nenhum mês lançado ainda. Comece pelas abas "Casa" ou "CNPJ".')
        : h('div', { key: 't', className: 'card', style: { padding: 0 } },
            h('div', { className: 'table-wrap' },
              h('table', { className: 'history' }, [
                h('thead', { key: 1 },
                  h('tr', null, [h('th', { key: 0 }, 'Categoria')].concat(
                    monthKeys.map(function (k) { return h('th', { key: k }, monthLabel(k)); })
                  ).concat([h('th', { key: 'tot' }, 'Total')]))
                ),
                h('tbody', { key: 2 }, visCats.map(function (c) {
                  var rowTotal = totalsByCat.find(function (x) { return x.id === c.id; }).total;
                  return h('tr', { key: c.id }, [h('td', { key: 0 }, [
                    h('span', { key: 1, className: 'swatch', style: { background: c.color, display: 'inline-block', width: 8, height: 8, borderRadius: 4, marginRight: 6 } }),
                    c.name
                  ])].concat(
                    monthKeys.map(function (k) {
                      var v = entries[k] && entries[k][c.id];
                      return h('td', { key: k }, v ? fmtBRL(v) : '—');
                    })
                  ).concat([h('td', { key: 'tot' }, fmtBRL(rowTotal))]));
                }).concat([
                  h('tr', { key: 'total', className: 'total' }, [h('td', { key: 0 }, 'Total mensal')].concat(
                    monthKeys.map(function (k) {
                      var ids = visCats.map(function (c) { return c.id; });
                      return h('td', { key: k }, fmtBRL(entryTotalForCats(entries[k], ids)));
                    })
                  ).concat([h('td', { key: 'tot' }, fmtBRL(grand))]))
                ]))
              ])
            )
          )
    ]);
  }

  // ───────────────────────── Ajustes ─────────────────────────
  function Settings(props) {
    var state = props.state;
    var setState = props.setState;
    var notify = props.notify;
    var onLogout = props.onLogout;
    var onAuthChanged = props.onAuthChanged;
    var fileApi = props.fileApi || { supported: false };
    var fileRef = useRef(null);

    var pwModeS = useState(null); // 'create' | 'change' | 'remove' | null
    var pwMode = pwModeS[0], setPwMode = pwModeS[1];
    var curPwS = useState(''); var curPw = curPwS[0], setCurPw = curPwS[1];
    var newPwS = useState(''); var newPw = newPwS[0], setNewPw = newPwS[1];
    var newPw2S = useState(''); var newPw2 = newPw2S[0], setNewPw2 = newPw2S[1];

    function resetPwForm() {
      setCurPw(''); setNewPw(''); setNewPw2(''); setPwMode(null);
    }

    function createPassword() {
      if (loadAuth()) { notify('Já existe uma senha.'); return; }
      if (newPw.length < 4) { notify('Senha deve ter ao menos 4 caracteres.'); return; }
      if (newPw !== newPw2) { notify('As senhas não conferem.'); return; }
      var salt = randomSalt();
      hashPassword(newPw, salt).then(function (hash) {
        saveAuth({ salt: salt, hash: hash });
        startSession();
        if (onAuthChanged) onAuthChanged();
        resetPwForm();
        notify('Senha criada.');
      });
    }

    function changePassword() {
      var auth = loadAuth();
      if (!auth) { notify('Sem senha configurada.'); return; }
      if (newPw.length < 4) { notify('Nova senha deve ter ao menos 4 caracteres.'); return; }
      if (newPw !== newPw2) { notify('As senhas não conferem.'); return; }
      hashPassword(curPw, auth.salt).then(function (h1) {
        if (h1 !== auth.hash) { notify('Senha atual incorreta.'); return; }
        var salt = randomSalt();
        hashPassword(newPw, salt).then(function (h2) {
          saveAuth({ salt: salt, hash: h2 });
          if (onAuthChanged) onAuthChanged();
          resetPwForm();
          notify('Senha alterada.');
        });
      });
    }

    function removePassword() {
      var auth = loadAuth();
      if (!auth) { notify('Sem senha configurada.'); return; }
      hashPassword(curPw, auth.salt).then(function (h1) {
        if (h1 !== auth.hash) { notify('Senha incorreta.'); return; }
        clearAuth();
        endSession();
        if (onAuthChanged) onAuthChanged();
        resetPwForm();
        notify('Senha removida.');
      });
    }

    function toggleAutoBackup() {
      setState(function (prev) {
        var ab = Object.assign({ enabled: false, intervalDays: 7, lastAt: null }, prev.settings.autoBackup || {});
        ab.enabled = !ab.enabled;
        if (ab.enabled && !ab.lastAt) ab.lastAt = null; // garante 1ª execução
        var s = Object.assign({}, prev.settings || {}, { autoBackup: ab });
        return Object.assign({}, prev, { settings: s });
      });
    }
    function setAutoBackupInterval(days) {
      setState(function (prev) {
        var ab = Object.assign({ enabled: false, intervalDays: 7, lastAt: null }, prev.settings.autoBackup || {});
        ab.intervalDays = days;
        var s = Object.assign({}, prev.settings || {}, { autoBackup: ab });
        return Object.assign({}, prev, { settings: s });
      });
    }
    var ns = useState('');
    var newName = ns[0], setNewName = ns[1];
    var nas = useState('casa');
    var newAccount = nas[0], setNewAccount = nas[1];
    var cs = useState(null);
    var confirm = cs[0], setConfirm = cs[1];
    var nps = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
    var notifPerm = nps[0], setNotifPerm = nps[1];

    function addCategory() {
      var name = newName.trim();
      if (!name) { notify('Digite o nome da categoria.'); return; }
      setState(function (prev) {
        var color = DEFAULT_PALETTE[prev.categories.length % DEFAULT_PALETTE.length];
        var c = { id: uid(), name: name, color: color, account: newAccount };
        return Object.assign({}, prev, { categories: prev.categories.concat([c]) });
      });
      setNewName('');
      notify('Categoria adicionada.');
    }

    function renameCategory(id, name) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          categories: prev.categories.map(function (c) { return c.id === id ? Object.assign({}, c, { name: name }) : c; })
        });
      });
    }

    function changeColor(id, color) {
      setState(function (prev) {
        return Object.assign({}, prev, {
          categories: prev.categories.map(function (c) { return c.id === id ? Object.assign({}, c, { color: color }) : c; })
        });
      });
    }

    function moveCategory(id, dir) {
      setState(function (prev) {
        var arr = prev.categories.slice();
        var i = arr.findIndex(function (c) { return c.id === id; });
        var j = i + dir;
        if (i < 0 || j < 0 || j >= arr.length) return prev;
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        return Object.assign({}, prev, { categories: arr });
      });
    }

    function removeCategory(id) {
      var cat = state.categories.find(function (c) { return c.id === id; });
      if (!cat) return;
      var used = Object.keys(state.entries).some(function (k) { return state.entries[k] && state.entries[k][id]; });
      var msg = used
        ? 'A categoria "' + cat.name + '" tem valores em meses anteriores. Excluí-la também apagará esses valores do histórico. Quer continuar?'
        : 'Excluir a categoria "' + cat.name + '"?';
      setConfirm({
        title: 'Excluir categoria',
        message: msg,
        danger: true,
        onConfirm: function () {
          setState(function (prev) {
            var cats = prev.categories.filter(function (c) { return c.id !== id; });
            var entries = {};
            Object.keys(prev.entries).forEach(function (k) {
              var e = Object.assign({}, prev.entries[k]);
              delete e[id];
              if (Object.keys(e).length > 0) entries[k] = e;
            });
            var meta = {};
            Object.keys(prev.meta || {}).forEach(function (k) {
              var m = Object.assign({}, prev.meta[k]);
              delete m[id];
              if (Object.keys(m).length > 0) meta[k] = m;
            });
            return Object.assign({}, prev, { categories: cats, entries: entries, meta: meta });
          });
          setConfirm(null);
          notify('Categoria excluída.');
        },
        onCancel: function () { setConfirm(null); }
      });
    }

    function exportBackup() {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var d = new Date();
      var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
      a.href = url;
      a.download = 'orcamento-backup-' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      notify('Backup gerado.');
    }

    function importBackup(file) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.categories) || typeof data.entries !== 'object') {
            notify('Arquivo inválido.');
            return;
          }
          setConfirm({
            title: 'Restaurar backup',
            message: 'Isso substituirá os dados atuais. Quer continuar? (Recomendamos exportar um backup antes.)',
            danger: true,
            confirmLabel: 'Restaurar',
            onConfirm: function () {
              var restored = migrateState({
                version: data.version || 1,
                categories: data.categories,
                entries: data.entries,
                meta: data.meta || {},
                settings: data.settings || defaultSettings()
              });
              setState(restored);
              setConfirm(null);
              notify('Backup restaurado.');
            },
            onCancel: function () { setConfirm(null); }
          });
        } catch (e) {
          notify('Erro ao ler o arquivo.');
        }
      };
      reader.readAsText(file);
    }

    function requestNotifications() {
      if (typeof Notification === 'undefined') {
        notify('Notificações não suportadas neste navegador.');
        return;
      }
      Notification.requestPermission().then(function (p) {
        setNotifPerm(p);
        setState(function (prev) {
          var s = Object.assign({}, prev.settings || {}, { notifications: p === 'granted' });
          return Object.assign({}, prev, { settings: s });
        });
        if (p === 'granted') notify('Notificações ativadas.');
        else notify('Permissão negada — alertas só dentro do app.');
      });
    }

    var casaCount = state.categories.filter(function (c) { return c.account === 'casa'; }).length;
    var cnpjCount = state.categories.filter(function (c) { return c.account === 'cnpj'; }).length;

    return h(React.Fragment, null, [
      h('div', { key: 'notif', className: 'card' }, [
        h('h2', { key: 1 }, 'Alertas de vencimento'),
        h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', marginTop: 0 } },
          'Mostra um aviso no app quando uma despesa com vencimento está a 2 dias, 1 dia ou no dia. Marcando como "Pago" no lançamento, o alerta some.'),
        h('div', { key: 3, className: 'row', style: { gap: 8, flexWrap: 'wrap' } }, [
          h('button', {
            key: 1,
            className: 'btn ' + (notifPerm === 'granted' ? '' : 'primary'),
            disabled: notifPerm === 'granted' || notifPerm === 'unsupported',
            onClick: requestNotifications
          }, notifPerm === 'granted' ? 'Notificações do sistema ativas' :
             notifPerm === 'denied' ? 'Permissão negada (ajuste no navegador)' :
             notifPerm === 'unsupported' ? 'Não suportado neste aparelho' :
             'Ativar notificações do sistema'),
        ]),
        h('p', { key: 4, className: 'help' }, 'No iPhone, as notificações do sistema só funcionam se você "Adicionar à Tela de Início" e abrir o app a partir dele.')
      ]),

      h('div', { key: 'add', className: 'card' }, [
        h('h2', { key: 1 }, 'Adicionar categoria'),
        h('div', { key: 2, className: 'row', style: { gap: 8, marginBottom: 8 } }, [
          h('div', { key: 1, className: 'segment' }, [
            h('button', { key: 1, className: newAccount === 'casa' ? 'active' : '', onClick: function () { setNewAccount('casa'); } }, 'Casa'),
            h('button', { key: 2, className: newAccount === 'cnpj' ? 'active' : '', onClick: function () { setNewAccount('cnpj'); } }, 'CNPJ')
          ])
        ]),
        h('div', { key: 3, className: 'row', style: { gap: 8 } }, [
          h('input', {
            key: 1, type: 'text', placeholder: 'Ex: Pet, Babá, Energia solar...',
            value: newName,
            onChange: function (e) { setNewName(e.target.value); },
            onKeyDown: function (e) { if (e.key === 'Enter') addCategory(); }
          }),
          h('button', { key: 2, className: 'btn primary', onClick: addCategory }, [h(IconPlus, { key: 1 }), 'Adicionar'])
        ])
      ]),

      h('div', { key: 'list', className: 'card' }, [
        h('h2', { key: 1 }, 'Categorias (' + casaCount + ' Casa · ' + cnpjCount + ' CNPJ)'),
        h('div', { key: 2 }, state.categories.map(function (c, idx) {
          return h('div', { key: c.id, className: 'cat-row', style: { gridTemplateColumns: '28px 1fr auto auto auto auto' } }, [
            h('input', {
              key: 1,
              type: 'color',
              value: c.color,
              onChange: function (e) { changeColor(c.id, e.target.value); },
              style: { width: 28, height: 28, padding: 0, border: '1px solid var(--border)', borderRadius: 6, background: 'transparent', cursor: 'pointer' },
              'aria-label': 'Cor da categoria'
            }),
            h('div', { key: 2 }, [
              h('input', {
                key: 1, type: 'text', value: c.name,
                onChange: function (e) { renameCategory(c.id, e.target.value); }
              }),
              h('span', { key: 2, className: 'badge-account ' + c.account }, c.account)
            ]),
            h('button', {
              key: 3, className: 'btn ghost', onClick: function () { moveCategory(c.id, -1); },
              disabled: idx === 0, 'aria-label': 'Subir', style: { padding: '6px 8px' }
            }, '▲'),
            h('button', {
              key: 4, className: 'btn ghost', onClick: function () { moveCategory(c.id, 1); },
              disabled: idx === state.categories.length - 1, 'aria-label': 'Descer', style: { padding: '6px 8px' }
            }, '▼'),
            h('button', { key: 5, className: 'btn ghost', onClick: function () { removeCategory(c.id); }, 'aria-label': 'Excluir', style: { color: 'var(--danger)', padding: '6px 8px' } }, h(IconTrash))
          ]);
        }))
      ]),

      h('div', { key: 'fs', className: 'card' }, (function () {
        var ab = state.settings.autoBackup || { enabled: false, intervalDays: 7, lastAt: null };
        var linkName = (state.settings.fileLink && state.settings.fileLink.name) || (fileApi.handle && fileApi.handle.name) || null;
        var children = [
          h('h2', { key: 1 }, 'Armazenamento'),
          h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', marginTop: 0 } },
            'Vincule um arquivo .json no seu computador (por exemplo dentro da pasta OneDrive). O app passa a salvar nele a cada alteração — assim seus dados ficam fora do navegador e o OneDrive sincroniza automaticamente.')
        ];
        if (!fileApi.supported) {
          children.push(h('p', { key: 3, style: { fontSize: 13, color: 'var(--warn)', margin: 0 } },
            'Seu navegador não suporta vinculação de arquivo. Use Chrome ou Edge no desktop.'));
        } else if (linkName) {
          children.push(h('p', { key: 3, style: { fontSize: 13, margin: '0 0 8px' } }, [
            h('strong', { key: 1 }, 'Vinculado: '), linkName,
            fileApi.pendingReauth ? h('span', { key: 2, style: { color: 'var(--warn)', marginLeft: 8 } }, '(precisa reautorizar)') : null
          ]));
          children.push(h('div', { key: 4, className: 'row', style: { gap: 8, flexWrap: 'wrap' } }, [
            fileApi.pendingReauth
              ? h('button', { key: 1, className: 'btn primary', onClick: fileApi.reauthorize }, 'Reautorizar acesso')
              : h('button', { key: 1, className: 'btn', onClick: fileApi.reload }, 'Recarregar do arquivo'),
            h('button', { key: 2, className: 'btn', onClick: fileApi.linkNew }, 'Trocar arquivo'),
            h('button', { key: 3, className: 'btn ghost', onClick: fileApi.unlink, style: { color: 'var(--danger)' } }, 'Desvincular')
          ]));
        } else {
          children.push(h('div', { key: 3, className: 'row', style: { gap: 8, flexWrap: 'wrap' } }, [
            h('button', { key: 1, className: 'btn primary', onClick: fileApi.linkNew }, 'Criar arquivo no disco'),
            h('button', { key: 2, className: 'btn', onClick: fileApi.linkExisting }, 'Abrir arquivo existente')
          ]));
          children.push(h('p', { key: 4, className: 'help' },
            'Recomendado: salve em uma pasta do OneDrive para sincronizar entre seus dispositivos.'));
        }
        return children;
      })()),

      h('div', { key: 'bk', className: 'card' }, [
        h('h2', { key: 1 }, 'Backup'),
        h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', marginTop: 0 } },
          'Mesmo com arquivo vinculado, manter cópias periódicas é recomendado.'),
        h('div', { key: 3, className: 'row', style: { gap: 8, flexWrap: 'wrap', marginBottom: 12 } }, [
          h('button', { key: 1, className: 'btn primary', onClick: exportBackup }, [h(IconDownload, { key: 1 }), 'Baixar backup (.json)']),
          h('button', { key: 2, className: 'btn', onClick: function () { fileRef.current && fileRef.current.click(); } }, [h(IconUpload, { key: 1 }), 'Restaurar backup']),
          h('input', {
            key: 3, ref: fileRef, type: 'file', accept: 'application/json,.json', style: { display: 'none' },
            onChange: function (e) {
              var f = e.target.files && e.target.files[0];
              if (f) importBackup(f);
              e.target.value = '';
            }
          })
        ]),
        h('div', { key: 4, style: { borderTop: '1px solid var(--border)', paddingTop: 10 } }, (function () {
          var ab = state.settings.autoBackup || { enabled: false, intervalDays: 7, lastAt: null };
          return [
            h('div', { key: 1, className: 'row between', style: { marginBottom: 8 } }, [
              h('div', { key: 1 }, [
                h('div', { key: 1, style: { fontSize: 13, fontWeight: 600 } }, 'Backup automático'),
                h('div', { key: 2, style: { fontSize: 12, color: 'var(--muted)' } },
                  ab.lastAt ? 'Último: ' + new Date(ab.lastAt).toLocaleString('pt-BR') : 'Nunca executado')
              ]),
              h('button', {
                key: 2, className: 'btn ' + (ab.enabled ? 'primary' : ''),
                onClick: toggleAutoBackup
              }, ab.enabled ? 'Ativado' : 'Desativado')
            ]),
            ab.enabled ? h('div', { key: 2, className: 'row', style: { gap: 6, flexWrap: 'wrap' } }, [
              h('span', { key: 0, style: { fontSize: 13, color: 'var(--muted)', alignSelf: 'center' } }, 'A cada:'),
              h('button', { key: 1, className: 'btn ' + (ab.intervalDays === 1 ? 'primary' : ''), onClick: function () { setAutoBackupInterval(1); } }, '1 dia'),
              h('button', { key: 7, className: 'btn ' + (ab.intervalDays === 7 ? 'primary' : ''), onClick: function () { setAutoBackupInterval(7); } }, '7 dias'),
              h('button', { key: 30, className: 'btn ' + (ab.intervalDays === 30 ? 'primary' : ''), onClick: function () { setAutoBackupInterval(30); } }, '30 dias')
            ]) : null,
            ab.enabled ? h('p', { key: 3, className: 'help' },
              'Ao atingir o intervalo, um download .json é gerado automaticamente quando você abre o app.') : null
          ];
        })())
      ]),

      h('div', { key: 'sec', className: 'card' }, (function () {
        var hasPwd = !!loadAuth();
        var rows = [
          h('h2', { key: 1 }, 'Senha de acesso (opcional)'),
          h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', marginTop: 0 } },
            hasPwd
              ? 'Senha local protege o acesso ao app. Os dados continuam salvos em arquivo — perder a senha NÃO apaga os dados; você pode remover/redefinir aqui.'
              : 'Sem senha configurada. Útil se o notebook é compartilhado.')
        ];
        if (pwMode === null) {
          rows.push(h('div', { key: 3, className: 'row', style: { gap: 8, flexWrap: 'wrap' } },
            hasPwd ? [
              h('button', { key: 1, className: 'btn', onClick: function () { setPwMode('change'); } }, 'Alterar senha'),
              h('button', { key: 2, className: 'btn ghost', onClick: function () { setPwMode('remove'); }, style: { color: 'var(--danger)' } }, 'Remover senha'),
              h('button', { key: 3, className: 'btn ghost', onClick: onLogout }, 'Sair')
            ] : [
              h('button', { key: 1, className: 'btn primary', onClick: function () { setPwMode('create'); } }, 'Definir senha')
            ]
          ));
        }
        if (pwMode === 'create') {
          rows.push(h('div', { key: 4 }, [
            h('label', { key: 1, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Nova senha'),
              h('input', { key: 2, type: 'password', value: newPw, onChange: function (e) { setNewPw(e.target.value); } })
            ]),
            h('label', { key: 2, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Confirmar senha'),
              h('input', { key: 2, type: 'password', value: newPw2, onChange: function (e) { setNewPw2(e.target.value); } })
            ]),
            h('div', { key: 3, className: 'row', style: { gap: 8 } }, [
              h('button', { key: 1, className: 'btn primary', onClick: createPassword }, 'Criar senha'),
              h('button', { key: 2, className: 'btn ghost', onClick: resetPwForm }, 'Cancelar')
            ])
          ]));
        }
        if (pwMode === 'change') {
          rows.push(h('div', { key: 5 }, [
            h('label', { key: 1, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Senha atual'),
              h('input', { key: 2, type: 'password', value: curPw, onChange: function (e) { setCurPw(e.target.value); } })
            ]),
            h('label', { key: 2, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Nova senha'),
              h('input', { key: 2, type: 'password', value: newPw, onChange: function (e) { setNewPw(e.target.value); } })
            ]),
            h('label', { key: 3, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Confirmar nova senha'),
              h('input', { key: 2, type: 'password', value: newPw2, onChange: function (e) { setNewPw2(e.target.value); } })
            ]),
            h('div', { key: 4, className: 'row', style: { gap: 8 } }, [
              h('button', { key: 1, className: 'btn primary', onClick: changePassword }, 'Salvar nova senha'),
              h('button', { key: 2, className: 'btn ghost', onClick: resetPwForm }, 'Cancelar')
            ])
          ]));
        }
        if (pwMode === 'remove') {
          rows.push(h('div', { key: 6 }, [
            h('p', { key: 0, style: { fontSize: 13, color: 'var(--muted)' } },
              'Após remover, o app entra direto sem pedir senha. Os dados continuam intactos.'),
            h('label', { key: 1, className: 'field' }, [
              h('span', { key: 1, className: 'lab' }, 'Confirme com a senha atual'),
              h('input', { key: 2, type: 'password', value: curPw, onChange: function (e) { setCurPw(e.target.value); } })
            ]),
            h('div', { key: 2, className: 'row', style: { gap: 8 } }, [
              h('button', { key: 1, className: 'btn danger', onClick: removePassword }, 'Remover senha'),
              h('button', { key: 2, className: 'btn ghost', onClick: resetPwForm }, 'Cancelar')
            ])
          ]));
        }
        return rows;
      })()),

      h('div', { key: 'info', className: 'card' }, [
        h('h2', { key: 1 }, 'Sobre'),
        h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', margin: 0 } },
          'Orçamento da Família · privado, offline. Versão ' + SCHEMA_VERSION + '.0 · ' +
          state.categories.length + ' categorias · ' + Object.keys(state.entries).length + ' meses lançados.')
      ]),

      confirm ? h(ConfirmModal, Object.assign({ key: 'cf', open: true }, confirm)) : null
    ]);
  }

  // ───────────────────────── Login ─────────────────────────
  function LoginScreen(props) {
    var onAuth = props.onAuth;
    var existing = props.auth; // null se primeira vez
    var isSetup = !existing;

    var ps = useState(''); var pwd = ps[0], setPwd = ps[1];
    var p2s = useState(''); var pwd2 = p2s[0], setPwd2 = p2s[1];
    var es = useState(''); var err = es[0], setErr = es[1];
    var bs = useState(false); var busy = bs[0], setBusy = bs[1];

    function submit(e) {
      if (e && e.preventDefault) e.preventDefault();
      setErr('');
      if (isSetup) {
        if (pwd.length < 4) { setErr('A senha deve ter pelo menos 4 caracteres.'); return; }
        if (pwd !== pwd2) { setErr('As senhas não conferem.'); return; }
        setBusy(true);
        var salt = randomSalt();
        hashPassword(pwd, salt).then(function (hash) {
          saveAuth({ salt: salt, hash: hash });
          startSession();
          setBusy(false);
          onAuth();
        }).catch(function () { setBusy(false); setErr('Erro ao criar senha.'); });
      } else {
        if (!pwd) { setErr('Informe a senha.'); return; }
        setBusy(true);
        hashPassword(pwd, existing.salt).then(function (hash) {
          setBusy(false);
          if (hash === existing.hash) {
            startSession();
            onAuth();
          } else {
            setErr('Senha incorreta.');
            setPwd('');
          }
        }).catch(function () { setBusy(false); setErr('Erro ao validar.'); });
      }
    }

    return h('div', { className: 'auth-screen' },
      h('form', { className: 'auth-card', onSubmit: submit }, [
        h('h2', { key: 1 }, isSetup ? 'Criar senha de acesso' : 'Orçamento da Família'),
        h('p', { key: 2, className: 'auth-sub' },
          isSetup
            ? 'Defina uma senha local para proteger seus dados neste dispositivo. Ela fica salva apenas aqui.'
            : 'Informe sua senha para acessar.'),
        err ? h('div', { key: 3, className: 'auth-error' }, err) : null,
        h('label', { key: 4, className: 'field' }, [
          h('span', { key: 1, className: 'lab' }, isSetup ? 'Nova senha' : 'Senha'),
          h('input', {
            key: 2, type: 'password', autoFocus: true,
            value: pwd, onChange: function (e) { setPwd(e.target.value); },
            autoComplete: isSetup ? 'new-password' : 'current-password'
          })
        ]),
        isSetup ? h('label', { key: 5, className: 'field' }, [
          h('span', { key: 1, className: 'lab' }, 'Confirmar senha'),
          h('input', {
            key: 2, type: 'password',
            value: pwd2, onChange: function (e) { setPwd2(e.target.value); },
            autoComplete: 'new-password'
          })
        ]) : null,
        h('button', {
          key: 6, type: 'submit', className: 'btn primary', disabled: busy,
          style: { marginTop: 4 }
        }, busy ? 'Aguarde...' : (isSetup ? 'Criar senha e entrar' : 'Entrar')),
        h('p', { key: 7, className: 'help', style: { marginTop: 14 } },
          isSetup
            ? 'A senha protege apenas o acesso. Os lançamentos ficam salvos em arquivo .json no seu computador.'
            : 'Senha esquecida? Os dados continuam no arquivo .json vinculado — você pode abri-lo manualmente e redefinir a senha pelos Ajustes.')
      ])
    );
  }

  // ───────────────────────── App ─────────────────────────
  function exportStateAsFile(state, suffix) {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var d = new Date();
    var stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    a.href = url;
    a.download = 'orcamento-backup-' + stamp + (suffix ? '-' + suffix : '') + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function App() {
    var auths = useState(loadAuth);
    var auth = auths[0], setAuth = auths[1];
    // Sem senha configurada => entra direto. Com senha => exige sessão.
    var authedS = useState(function () { return !loadAuth() || hasSession(); });
    var authed = authedS[0], setAuthed = authedS[1];

    var ss = useState(loadState);
    var state = ss[0], setState = ss[1];
    var ts = useState('dash');
    var tab = ts[0], setTab = ts[1];
    var toast = useToast();
    var notify = toast[0];

    // File System Access state
    var fhs = useState(null);
    var fileHandle = fhs[0], setFileHandle = fhs[1];
    var fhReadyS = useState(false);
    var fhReady = fhReadyS[0], setFhReady = fhReadyS[1];
    var pendingReauthS = useState(false);
    var pendingReauth = pendingReauthS[0], setPendingReauth = pendingReauthS[1];

    var writeTimer = useRef(null);
    var skipNextWriteRef = useRef(false);

    function handleLogout() {
      endSession();
      if (loadAuth()) setAuthed(false);
      else notify('Nenhuma senha configurada.');
    }

    // Tentativa silenciosa de recuperar handle ao iniciar.
    useEffect(function () {
      var cancelled = false;
      idbGet('primary').then(function (handle) {
        if (cancelled || !handle) return;
        return handle.queryPermission({ mode: 'readwrite' }).then(function (perm) {
          if (cancelled) return;
          if (perm === 'granted') {
            setFileHandle(handle);
            // Tentar carregar conteúdo do arquivo (fonte de verdade)
            readHandleJSON(handle).then(function (data) {
              if (cancelled || !data) { setFhReady(true); return; }
              if (!Array.isArray(data.categories) || typeof data.entries !== 'object') {
                setFhReady(true); return;
              }
              skipNextWriteRef.current = true;
              setState(migrateState({
                version: data.version || 1,
                categories: data.categories,
                entries: data.entries,
                meta: data.meta || {},
                settings: data.settings || defaultSettings()
              }));
              setFhReady(true);
            }).catch(function () { setFhReady(true); });
          } else {
            setFileHandle(handle);
            setPendingReauth(true);
            setFhReady(true);
          }
        });
      }).catch(function () {});
    }, []);

    // Salvar em localStorage sempre.
    useEffect(function () {
      if (!authed) return;
      var ok = saveState(state);
      if (!ok) notify('Atenção: não foi possível salvar (storage cheio?).');
    }, [state, authed]);

    // Salvar no arquivo vinculado (debounced).
    useEffect(function () {
      if (!authed || !fileHandle || !fhReady || pendingReauth) return;
      if (skipNextWriteRef.current) { skipNextWriteRef.current = false; return; }
      if (writeTimer.current) clearTimeout(writeTimer.current);
      writeTimer.current = setTimeout(function () {
        ensurePermission(fileHandle, 'readwrite').then(function (granted) {
          if (!granted) { setPendingReauth(true); return; }
          writeHandleJSON(fileHandle, state).catch(function (err) {
            console.warn('Falha ao gravar no arquivo:', err);
            notify('Falha ao gravar no arquivo vinculado.');
          });
        });
      }, 500);
    }, [state, fileHandle, fhReady, pendingReauth, authed]);

    // Backup automático periódico.
    useEffect(function () {
      if (!authed) return;
      var ab = state.settings && state.settings.autoBackup;
      if (!ab || !ab.enabled) return;
      var interval = Math.max(1, Number(ab.intervalDays) || 7);
      var last = ab.lastAt ? new Date(ab.lastAt).getTime() : 0;
      var dueAt = last + interval * 86400000;
      var now = Date.now();
      if (now >= dueAt) {
        try {
          exportStateAsFile(state, 'auto');
          setState(function (prev) {
            var s = Object.assign({}, prev.settings || {}, {
              autoBackup: Object.assign({}, prev.settings.autoBackup, { lastAt: new Date().toISOString() })
            });
            return Object.assign({}, prev, { settings: s });
          });
          notify('Backup automático gerado.');
        } catch (e) {}
      }
    }, [state.settings && state.settings.autoBackup && state.settings.autoBackup.enabled, authed]);

    var alerts = useMemo(function () {
      return authed ? computeAlerts(state) : [];
    }, [state, authed]);

    useEffect(function () {
      if (!authed) return;
      if (state.settings && state.settings.notifications) {
        maybeNotify(alerts);
      }
    }, [alerts, state.settings, authed]);

    function linkNewFile() {
      if (!fsSupported()) { notify('Navegador sem suporte. Use Chrome ou Edge no desktop.'); return; }
      pickSaveFile('orcamento.json').then(function (handle) {
        return ensurePermission(handle, 'readwrite').then(function (ok) {
          if (!ok) { notify('Permissão negada.'); return; }
          return writeHandleJSON(handle, state).then(function () {
            return idbSet('primary', handle).then(function () {
              setFileHandle(handle);
              setPendingReauth(false);
              setFhReady(true);
              setState(function (prev) {
                var s = Object.assign({}, prev.settings || {}, {
                  fileLink: { name: handle.name, linkedAt: new Date().toISOString() }
                });
                return Object.assign({}, prev, { settings: s });
              });
              notify('Arquivo vinculado. Salvamento automático ativo.');
            });
          });
        });
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        notify('Não foi possível vincular o arquivo.');
      });
    }

    function linkExistingFile() {
      if (!fsSupported()) { notify('Navegador sem suporte. Use Chrome ou Edge no desktop.'); return; }
      pickOpenFile().then(function (handle) {
        return ensurePermission(handle, 'readwrite').then(function (ok) {
          if (!ok) { notify('Permissão negada.'); return; }
          return readHandleJSON(handle).then(function (data) {
            if (!data || !Array.isArray(data.categories) || typeof data.entries !== 'object') {
              notify('Arquivo inválido.'); return;
            }
            return idbSet('primary', handle).then(function () {
              skipNextWriteRef.current = true;
              var restored = migrateState({
                version: data.version || 1,
                categories: data.categories,
                entries: data.entries,
                meta: data.meta || {},
                settings: data.settings || defaultSettings()
              });
              restored.settings.fileLink = { name: handle.name, linkedAt: new Date().toISOString() };
              setState(restored);
              setFileHandle(handle);
              setPendingReauth(false);
              setFhReady(true);
              notify('Arquivo carregado e vinculado.');
            });
          });
        });
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        notify('Não foi possível abrir o arquivo.');
      });
    }

    function unlinkFile() {
      idbDel('primary').then(function () {
        setFileHandle(null);
        setPendingReauth(false);
        setState(function (prev) {
          var s = Object.assign({}, prev.settings || {}, {
            fileLink: { name: null, linkedAt: null }
          });
          return Object.assign({}, prev, { settings: s });
        });
        notify('Arquivo desvinculado. Dados continuam no navegador.');
      });
    }

    function reauthorizeFile() {
      if (!fileHandle) return;
      ensurePermission(fileHandle, 'readwrite').then(function (ok) {
        if (!ok) { notify('Permissão negada.'); return; }
        setPendingReauth(false);
        readHandleJSON(fileHandle).then(function (data) {
          if (data && Array.isArray(data.categories) && typeof data.entries === 'object') {
            skipNextWriteRef.current = true;
            setState(migrateState({
              version: data.version || 1,
              categories: data.categories,
              entries: data.entries,
              meta: data.meta || {},
              settings: data.settings || defaultSettings()
            }));
          }
          notify('Arquivo reautorizado.');
        }).catch(function () { notify('Arquivo reautorizado.'); });
      });
    }

    function reloadFromFile() {
      if (!fileHandle) return;
      ensurePermission(fileHandle, 'readwrite').then(function (ok) {
        if (!ok) { setPendingReauth(true); return; }
        return readHandleJSON(fileHandle).then(function (data) {
          if (!data || !Array.isArray(data.categories) || typeof data.entries !== 'object') {
            notify('Arquivo inválido.'); return;
          }
          skipNextWriteRef.current = true;
          setState(migrateState({
            version: data.version || 1,
            categories: data.categories,
            entries: data.entries,
            meta: data.meta || {},
            settings: data.settings || defaultSettings()
          }));
          notify('Dados recarregados do arquivo.');
        });
      });
    }

    if (!authed) {
      return h(React.Fragment, null, [
        h(LoginScreen, {
          key: 'login',
          auth: auth,
          onAuth: function () { setAuth(loadAuth()); setAuthed(true); }
        }),
        toast[1]
      ]);
    }

    var fileApi = {
      supported: fsSupported(),
      handle: fileHandle,
      pendingReauth: pendingReauth,
      linkNew: linkNewFile,
      linkExisting: linkExistingFile,
      unlink: unlinkFile,
      reauthorize: reauthorizeFile,
      reload: reloadFromFile
    };

    var content;
    if (tab === 'dash') content = h(Dashboard, { state: state, alerts: alerts });
    else if (tab === 'casa') content = h(EntryEditor, { state: state, setState: setState, account: 'casa', notify: notify });
    else if (tab === 'cnpj') content = h(EntryEditor, { state: state, setState: setState, account: 'cnpj', notify: notify });
    else if (tab === 'hist') content = h(History, { state: state });
    else if (tab === 'set') content = h(Settings, {
      state: state, setState: setState, notify: notify,
      onLogout: handleLogout,
      onAuthChanged: function () { setAuth(loadAuth()); setAuthed(!loadAuth() || hasSession()); },
      fileApi: fileApi
    });

    var hasPwd = !!auth;
    var subText = monthLabelLong(currentMonthKey()) +
      (fileHandle ? ' · arquivo: ' + (state.settings.fileLink && state.settings.fileLink.name || fileHandle.name) : ' · dados locais');

    return h(React.Fragment, null, [
      pendingReauth ? h('div', {
        key: 'reauth',
        style: {
          background: '#b45309', color: '#fff', padding: '10px 16px',
          fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12
        }
      }, [
        h('span', { key: 1 }, 'Acesso ao arquivo vinculado precisa ser reautorizado.'),
        h('button', {
          key: 2,
          onClick: reauthorizeFile,
          style: { background: '#fff', color: '#b45309', border: 0, padding: '6px 12px', borderRadius: 6, cursor: 'pointer', font: 'inherit', fontWeight: 600 }
        }, 'Reautorizar')
      ]) : null,
      h('header', { key: 1, className: 'appbar' }, [
        h('h1', { key: 1 }, 'Orçamento da Família'),
        h('div', { key: 2, className: 'sub' }, subText),
        hasPwd ? h('button', { key: 3, className: 'logout-btn', onClick: handleLogout, 'aria-label': 'Sair' }, 'Sair') : null
      ]),
      h('main', { key: 2 }, content),
      h('nav', { key: 3, className: 'bottombar' }, [
        navButton('dash', 'Painel', IconDash, tab, setTab),
        navButton('casa', 'Casa', IconHome, tab, setTab),
        navButton('cnpj', 'CNPJ', IconBriefcase, tab, setTab),
        navButton('hist', 'Histórico', IconHist, tab, setTab),
        navButton('set', 'Ajustes', IconGear, tab, setTab)
      ]),
      toast[1]
    ]);
  }

  function navButton(id, label, IconCmp, tab, setTab) {
    return h('button', {
      key: id,
      className: tab === id ? 'active' : '',
      onClick: function () { setTab(id); }
    }, [h(IconCmp, { key: 1 }), h('span', { key: 2 }, label)]);
  }

  // ───────────────────────── boot ─────────────────────────
  var bootTries = 0;
  function boot() {
    var root = document.getElementById('root');
    if (!window.React || !window.ReactDOM || !window.Recharts) {
      bootTries++;
      if (bootTries > 80) {
        root.innerHTML = '<div style="padding:24px;font-family:sans-serif">Não foi possível carregar as bibliotecas. Verifique sua conexão e recarregue a página.</div>';
        return;
      }
      root.innerHTML = '<div style="padding:24px;font-family:sans-serif">Carregando bibliotecas... Se isso persistir, verifique a conexão na primeira visita.</div>';
      setTimeout(boot, 250);
      return;
    }
    var r = ReactDOM.createRoot(root);
    r.render(h(App));
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

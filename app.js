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
  var SCHEMA_VERSION = 1;

  var DEFAULT_PALETTE = [
    '#047857', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#84cc16', '#f97316', '#6366f1',
    '#22c55e', '#eab308', '#06b6d4', '#a855f7', '#dc2626',
    '#0284c7', '#65a30d', '#d97706', '#9333ea', '#0d9488'
  ];

  var DEFAULT_CATEGORIES = [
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
  ].map(function (name, i) {
    return { id: 'c' + (i + 1), name: name, color: DEFAULT_PALETTE[i % DEFAULT_PALETTE.length] };
  });

  function makeEmptyState() {
    return { version: SCHEMA_VERSION, categories: DEFAULT_CATEGORIES.slice(), entries: {} };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeEmptyState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return makeEmptyState();
      if (!Array.isArray(parsed.categories)) parsed.categories = DEFAULT_CATEGORIES.slice();
      if (!parsed.entries || typeof parsed.entries !== 'object') parsed.entries = {};
      parsed.version = SCHEMA_VERSION;
      return parsed;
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
  var IconEdit = function () { return Icon({}, [
    h('path', { key: 1, d: 'M12 20h9' }),
    h('path', { key: 2, d: 'M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z' })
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

  // ───────────────────────── Painel ─────────────────────────
  function Dashboard(props) {
    var state = props.state;
    var entries = state.entries;
    var categories = state.categories;
    var now = currentMonthKey();
    var thisYear = parseMonth(now).year;

    var months = useMemo(function () {
      // últimos 12 meses incluindo o atual
      var arr = [];
      for (var i = 11; i >= 0; i--) arr.push(shiftMonth(now, -i));
      return arr;
    }, [now]);

    var monthlyTotals = useMemo(function () {
      return months.map(function (k) {
        return { mes: monthLabel(k), key: k, total: entryTotal(entries[k]) };
      });
    }, [months, entries]);

    var totalThisMonth = entryTotal(entries[now]);
    var totalLastMonth = entryTotal(entries[shiftMonth(now, -1)]);
    var deltaPct = totalLastMonth > 0 ? ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100 : 0;

    var yearKeys = months.filter(function (k) { return parseMonth(k).year === thisYear; });
    var totalYear = yearKeys.reduce(function (s, k) { return s + entryTotal(entries[k]); }, 0);

    var nonZero = monthlyTotals.filter(function (m) { return m.total > 0; });
    var avgMonthly = nonZero.length ? nonZero.reduce(function (s, m) { return s + m.total; }, 0) / nonZero.length : 0;

    var byCategoryThisMonth = useMemo(function () {
      var entry = entries[now] || {};
      return categories.map(function (c) {
        return { name: c.name, value: Number(entry[c.id]) || 0, color: c.color };
      }).filter(function (x) { return x.value > 0; })
        .sort(function (a, b) { return b.value - a.value; });
    }, [entries, categories, now]);

    var RC = Recharts;

    return h(React.Fragment, null, [
      h('div', { key: 'kpis', className: 'grid-2' }, [
        h('div', { key: 1, className: 'kpi' }, [
          h('div', { key: 1, className: 'label' }, 'Mês atual'),
          h('div', { key: 2, className: 'value' }, fmtBRL(totalThisMonth)),
          totalLastMonth > 0 ? h('div', {
            key: 3,
            className: 'delta ' + (deltaPct >= 0 ? 'up' : 'down')
          }, (deltaPct >= 0 ? '▲ +' : '▼ ') + deltaPct.toFixed(1) + '% vs mês anterior') : null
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
              h(RC.YAxis, { key: 4, fontSize: 11, tickFormatter: function (v) { return 'R$' + Math.round(v / 100) / 10 + 'k'; }, width: 50 }),
              h(RC.Tooltip, { key: 5, formatter: function (v) { return fmtBRL(v); }, labelStyle: { color: '#333' } }),
              h(RC.Area, { key: 6, type: 'monotone', dataKey: 'total', stroke: '#047857', strokeWidth: 2, fill: 'url(#gEvo)' })
            ])
          )
        )
      ]),

      h('div', { key: 'cat', className: 'card' }, [
        h('h2', { key: 1 }, 'Por categoria — ' + monthLabelLong(now)),
        byCategoryThisMonth.length === 0
          ? h('div', { key: 2, className: 'empty' }, 'Nenhum lançamento neste mês ainda. Use a aba "Lançar".')
          : h('div', { key: 2, className: 'chart-box' },
              h(RC.ResponsiveContainer, { width: '100%', height: '100%' },
                h(RC.BarChart, { data: byCategoryThisMonth, layout: 'vertical', margin: { top: 5, right: 10, left: 0, bottom: 5 } }, [
                  h(RC.CartesianGrid, { key: 1, strokeDasharray: '3 3', stroke: 'rgba(127,127,127,0.2)' }),
                  h(RC.XAxis, { key: 2, type: 'number', fontSize: 11, tickFormatter: function (v) { return 'R$' + Math.round(v / 100) / 10 + 'k'; } }),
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
    var notify = props.notify;

    var ms = useState(currentMonthKey());
    var month = ms[0], setMonth = ms[1];

    // valores locais em string para input com formatação
    var entry = state.entries[month] || {};
    var ls = useState(function () {
      var m = {};
      state.categories.forEach(function (c) {
        m[c.id] = entry[c.id] ? fmtNumberInput(entry[c.id]) : '';
      });
      return m;
    });
    var local = ls[0], setLocal = ls[1];

    useEffect(function () {
      var entry = state.entries[month] || {};
      var m = {};
      state.categories.forEach(function (c) {
        m[c.id] = entry[c.id] ? fmtNumberInput(entry[c.id]) : '';
      });
      setLocal(m);
    }, [month, state.categories.length]);

    function commit(catId, str) {
      var num = parseBRLInput(str);
      setState(function (prev) {
        var entries = Object.assign({}, prev.entries);
        var e = Object.assign({}, entries[month] || {});
        if (num > 0) e[catId] = num; else delete e[catId];
        if (Object.keys(e).length === 0) delete entries[month]; else entries[month] = e;
        return Object.assign({}, prev, { entries: entries });
      });
    }

    var total = state.categories.reduce(function (s, c) { return s + parseBRLInput(local[c.id] || ''); }, 0);

    return h(React.Fragment, null, [
      h('div', { key: 'mp', className: 'card' }, [
        h('div', { key: 1, className: 'row between' }, [
          h('div', { key: 1 }, [
            h('div', { key: 1, style: { fontSize: 12, color: 'var(--muted)' } }, 'MÊS DE REFERÊNCIA'),
            h('div', { key: 2, style: { fontSize: 18, fontWeight: 600, marginTop: 2 } }, monthLabelLong(month))
          ]),
          h('div', { key: 2, className: 'month-picker' }, [
            h('button', { key: 1, className: 'btn arrow', onClick: function () { setMonth(shiftMonth(month, -1)); }, 'aria-label': 'Mês anterior' }, h(IconChevL)),
            h('button', { key: 2, className: 'btn arrow', onClick: function () { setMonth(shiftMonth(month, 1)); }, 'aria-label': 'Próximo mês' }, h(IconChevR))
          ])
        ]),
        h('div', { key: 2, className: 'help' }, 'Os valores são salvos automaticamente. Deixe em branco o que não se aplica.')
      ]),

      h('div', { key: 'cats', className: 'card', style: { padding: 0 } },
        state.categories.length === 0
          ? h('div', { className: 'empty' }, 'Nenhuma categoria. Vá em Ajustes para adicionar.')
          : state.categories.map(function (c) {
              return h('div', { key: c.id, className: 'cat-row' }, [
                h('div', { key: 1, className: 'swatch', style: { background: c.color } }),
                h('div', { key: 2, className: 'name' }, c.name),
                h('div', { key: 3, className: 'amount' }, [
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
                      commit(c.id, e.target.value);
                    }
                  })
                ])
              ]);
            })
      ),

      h('div', { key: 'sum', className: 'card', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
        h('div', { key: 1, style: { fontSize: 13, color: 'var(--muted)' } }, 'TOTAL DO MÊS'),
        h('div', { key: 2, style: { fontSize: 22, fontWeight: 700 } }, fmtBRL(total))
      ])
    ]);
  }

  // ───────────────────────── Histórico ─────────────────────────
  function History(props) {
    var state = props.state;
    var entries = state.entries;
    var categories = state.categories;

    var monthKeys = useMemo(function () {
      var arr = Object.keys(entries).slice().sort();
      return arr;
    }, [entries]);

    if (monthKeys.length === 0) {
      return h('div', { className: 'card empty' }, 'Nenhum mês lançado ainda. Comece pela aba "Lançar".');
    }

    var totalsByCat = categories.map(function (c) {
      var t = monthKeys.reduce(function (s, k) { return s + (Number(entries[k] && entries[k][c.id]) || 0); }, 0);
      return { id: c.id, total: t };
    });
    var grand = totalsByCat.reduce(function (s, x) { return s + x.total; }, 0);

    return h('div', { className: 'card', style: { padding: 0 } },
      h('div', { className: 'table-wrap' },
        h('table', { className: 'history' }, [
          h('thead', { key: 1 },
            h('tr', null, [h('th', { key: 0 }, 'Categoria')].concat(
              monthKeys.map(function (k) { return h('th', { key: k }, monthLabel(k)); })
            ).concat([h('th', { key: 'tot' }, 'Total')]))
          ),
          h('tbody', { key: 2 }, categories.map(function (c) {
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
              monthKeys.map(function (k) { return h('td', { key: k }, fmtBRL(entryTotal(entries[k]))); })
            ).concat([h('td', { key: 'tot' }, fmtBRL(grand))]))
          ]))
        ])
      )
    );
  }

  // ───────────────────────── Ajustes ─────────────────────────
  function Settings(props) {
    var state = props.state;
    var setState = props.setState;
    var notify = props.notify;
    var fileRef = useRef(null);
    var ns = useState('');
    var newName = ns[0], setNewName = ns[1];
    var cs = useState(null);
    var confirm = cs[0], setConfirm = cs[1];

    function addCategory() {
      var name = newName.trim();
      if (!name) { notify('Digite o nome da categoria.'); return; }
      setState(function (prev) {
        var color = DEFAULT_PALETTE[prev.categories.length % DEFAULT_PALETTE.length];
        var c = { id: uid(), name: name, color: color };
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
            return Object.assign({}, prev, { categories: cats, entries: entries });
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
              setState({ version: SCHEMA_VERSION, categories: data.categories, entries: data.entries });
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

    return h(React.Fragment, null, [
      h('div', { key: 'add', className: 'card' }, [
        h('h2', { key: 1 }, 'Adicionar categoria'),
        h('div', { key: 2, className: 'row', style: { gap: 8 } }, [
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
        h('h2', { key: 1 }, 'Categorias (' + state.categories.length + ')'),
        h('div', { key: 2 }, state.categories.map(function (c, idx) {
          return h('div', { key: c.id, className: 'cat-row', style: { gridTemplateColumns: '28px 1fr auto auto auto' } }, [
            h('input', {
              key: 1,
              type: 'color',
              value: c.color,
              onChange: function (e) { changeColor(c.id, e.target.value); },
              style: { width: 28, height: 28, padding: 0, border: '1px solid var(--border)', borderRadius: 6, background: 'transparent', cursor: 'pointer' },
              'aria-label': 'Cor da categoria'
            }),
            h('input', {
              key: 2, type: 'text', value: c.name,
              onChange: function (e) { renameCategory(c.id, e.target.value); }
            }),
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

      h('div', { key: 'bk', className: 'card' }, [
        h('h2', { key: 1 }, 'Backup'),
        h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', marginTop: 0 } },
          'Os dados ficam só neste dispositivo. Faça backup periodicamente e guarde no iCloud/Drive. Para migrar para outro celular, restaure o backup lá.'),
        h('div', { key: 3, className: 'row', style: { gap: 8, flexWrap: 'wrap' } }, [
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
        ])
      ]),

      h('div', { key: 'info', className: 'card' }, [
        h('h2', { key: 1 }, 'Sobre'),
        h('p', { key: 2, style: { fontSize: 13, color: 'var(--muted)', margin: 0 } },
          'Orçamento da Família · privado, offline. Versão ' + SCHEMA_VERSION + '.0 · ' +
          state.categories.length + ' categorias · ' + Object.keys(state.entries).length + ' meses lançados.')
      ]),

      confirm ? h(ConfirmModal, Object.assign({ key: 'cf', open: true }, confirm)) : null
    ]);
  }

  // ───────────────────────── App ─────────────────────────
  function App() {
    var ss = useState(loadState);
    var state = ss[0], setState = ss[1];
    var ts = useState('dash');
    var tab = ts[0], setTab = ts[1];
    var toast = useToast();
    var notify = toast[0];

    useEffect(function () {
      var ok = saveState(state);
      if (!ok) notify('Atenção: não foi possível salvar (storage cheio?).');
    }, [state]);

    var content;
    if (tab === 'dash') content = h(Dashboard, { state: state });
    else if (tab === 'entry') content = h(EntryEditor, { state: state, setState: setState, notify: notify });
    else if (tab === 'hist') content = h(History, { state: state });
    else if (tab === 'set') content = h(Settings, { state: state, setState: setState, notify: notify });

    return h(React.Fragment, null, [
      h('header', { key: 1, className: 'appbar' }, [
        h('h1', { key: 1 }, 'Orçamento da Família'),
        h('div', { key: 2, className: 'sub' }, monthLabelLong(currentMonthKey()) + ' · dados privados neste dispositivo')
      ]),
      h('main', { key: 2 }, content),
      h('nav', { key: 3, className: 'bottombar' }, [
        navButton('dash', 'Painel', IconDash, tab, setTab),
        navButton('entry', 'Lançar', IconEdit, tab, setTab),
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
  function boot() {
    var root = document.getElementById('root');
    if (!window.React || !window.ReactDOM || !window.Recharts) {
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

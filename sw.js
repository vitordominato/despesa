"use strict";

function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
/* Orçamento da Família — App principal
   Executa via Babel no navegador. Dados ficam em localStorage. */

const _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useMemo = _React.useMemo,
  useCallback = _React.useCallback,
  useRef = _React.useRef;
const _Recharts = Recharts,
  BarChart = _Recharts.BarChart,
  Bar = _Recharts.Bar,
  LineChart = _Recharts.LineChart,
  Line = _Recharts.Line,
  AreaChart = _Recharts.AreaChart,
  Area = _Recharts.Area,
  PieChart = _Recharts.PieChart,
  Pie = _Recharts.Pie,
  Cell = _Recharts.Cell,
  XAxis = _Recharts.XAxis,
  YAxis = _Recharts.YAxis,
  CartesianGrid = _Recharts.CartesianGrid,
  Tooltip = _Recharts.Tooltip,
  Legend = _Recharts.Legend,
  ResponsiveContainer = _Recharts.ResponsiveContainer;

// ─────────────────────────────────────────────────────────────────────────────
// ÍCONES (SVG inline, leves)
// ─────────────────────────────────────────────────────────────────────────────

const Icon = _ref => {
  let children = _ref.children,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? "w-4 h-4" : _ref$className,
    _ref$strokeWidth = _ref.strokeWidth,
    strokeWidth = _ref$strokeWidth === void 0 ? 2 : _ref$strokeWidth;
  return /*#__PURE__*/React.createElement("svg", {
    className: className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, children);
};
const IconLayoutDashboard = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("rect", {
  width: "7",
  height: "9",
  x: "3",
  y: "3",
  rx: "1"
}), /*#__PURE__*/React.createElement("rect", {
  width: "7",
  height: "5",
  x: "14",
  y: "3",
  rx: "1"
}), /*#__PURE__*/React.createElement("rect", {
  width: "7",
  height: "9",
  x: "14",
  y: "12",
  rx: "1"
}), /*#__PURE__*/React.createElement("rect", {
  width: "7",
  height: "5",
  x: "3",
  y: "16",
  rx: "1"
}));
const IconClipboard = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("rect", {
  width: "8",
  height: "4",
  x: "8",
  y: "2",
  rx: "1",
  ry: "1"
}), /*#__PURE__*/React.createElement("path", {
  d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 11h4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 16h4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M8 11h.01"
}), /*#__PURE__*/React.createElement("path", {
  d: "M8 16h.01"
}));
const IconHistory = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
}), /*#__PURE__*/React.createElement("path", {
  d: "M3 3v5h5"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 7v5l4 2"
}));
const IconSettings = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
}), /*#__PURE__*/React.createElement("circle", {
  cx: "12",
  cy: "12",
  r: "3"
}));
const IconPlus = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M12 5v14"
}), /*#__PURE__*/React.createElement("path", {
  d: "M5 12h14"
}));
const IconTrash = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M3 6h18"
}), /*#__PURE__*/React.createElement("path", {
  d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"
}), /*#__PURE__*/React.createElement("path", {
  d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
}), /*#__PURE__*/React.createElement("line", {
  x1: "10",
  x2: "10",
  y1: "11",
  y2: "17"
}), /*#__PURE__*/React.createElement("line", {
  x1: "14",
  x2: "14",
  y1: "11",
  y2: "17"
}));
const IconPencil = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
}), /*#__PURE__*/React.createElement("path", {
  d: "m15 5 4 4"
}));
const IconChevronDown = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("polyline", {
  points: "6 9 12 15 18 9"
}));
const IconChevronRight = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("polyline", {
  points: "9 18 15 12 9 6"
}));
const IconCheck = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("polyline", {
  points: "20 6 9 17 4 12"
}));
const IconX = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M18 6 6 18"
}), /*#__PURE__*/React.createElement("path", {
  d: "m6 6 12 12"
}));
const IconCalendar = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("rect", {
  width: "18",
  height: "18",
  x: "3",
  y: "4",
  rx: "2",
  ry: "2"
}), /*#__PURE__*/React.createElement("line", {
  x1: "16",
  x2: "16",
  y1: "2",
  y2: "6"
}), /*#__PURE__*/React.createElement("line", {
  x1: "8",
  x2: "8",
  y1: "2",
  y2: "6"
}), /*#__PURE__*/React.createElement("line", {
  x1: "3",
  x2: "21",
  y1: "10",
  y2: "10"
}));
const IconArrowUpRight = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("line", {
  x1: "7",
  x2: "17",
  y1: "17",
  y2: "7"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "7 7 17 7 17 17"
}));
const IconArrowDownRight = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("line", {
  x1: "7",
  x2: "17",
  y1: "7",
  y2: "17"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "17 7 17 17 7 17"
}));
const IconWallet = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M21 12V7H5a2 2 0 0 1 0-4h14v4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M3 5v14a2 2 0 0 0 2 2h16v-5"
}), /*#__PURE__*/React.createElement("path", {
  d: "M18 12a2 2 0 0 0 0 4h4v-4Z"
}));
const IconTrendingUp = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("polyline", {
  points: "22 7 13.5 15.5 8.5 10.5 2 17"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "16 7 22 7 22 13"
}));
const IconTrendingDown = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("polyline", {
  points: "22 17 13.5 8.5 8.5 13.5 2 7"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "16 17 22 17 22 11"
}));
const IconDollar = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("circle", {
  cx: "12",
  cy: "12",
  r: "10"
}), /*#__PURE__*/React.createElement("path", {
  d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 18V6"
}));
const IconWarn = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 9v4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 17h.01"
}));
const IconFileDown = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "14 2 14 8 20 8"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 18v-6"
}), /*#__PURE__*/React.createElement("path", {
  d: "m9 15 3 3 3-3"
}));
const IconFileUp = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "14 2 14 8 20 8"
}), /*#__PURE__*/React.createElement("path", {
  d: "M12 12v6"
}), /*#__PURE__*/React.createElement("path", {
  d: "m9 15 3-3 3 3"
}));
const IconSparkles = p => /*#__PURE__*/React.createElement(Icon, p, /*#__PURE__*/React.createElement("path", {
  d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
}), /*#__PURE__*/React.createElement("path", {
  d: "M20 3v4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M22 5h-4"
}), /*#__PURE__*/React.createElement("path", {
  d: "M4 17v2"
}), /*#__PURE__*/React.createElement("path", {
  d: "M5 18H3"
}));

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTES & DADOS PADRÃO
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'familia-expenses-v1';
const DATA_VERSION = 1;
const uid = function () {
  let p = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 'id';
  return "".concat(p, "_").concat(Math.random().toString(36).slice(2, 9)).concat(Date.now().toString(36));
};
const MONTHS_PT = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MONTHS_PT_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const buildDefaultData = () => ({
  version: DATA_VERSION,
  lastUpdated: null,
  categories: [{
    id: uid('cat'),
    name: 'Renda',
    type: 'income',
    color: '#0A4D43',
    items: ['CHN', 'CME', 'Geriatrics', 'Consultório'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Casa',
    type: 'expense',
    color: '#B8763E',
    items: ['Condomínio', 'Luz', 'IPTU', 'Água', 'Vivo / Internet', 'Predial', 'Seguro Casa', 'Funesbom'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Educação',
    type: 'expense',
    color: '#1E40AF',
    items: ['Colégio Iuri', 'Colégio Inácio', 'Colégio Aurora', 'Numa', 'Wizard Inácio', 'Wizard Aurora'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Funcionária',
    type: 'expense',
    color: '#7C2D12',
    items: ['Josi - Salário', 'Josi - Passagem', 'Josi - eSocial'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Pets',
    type: 'expense',
    color: '#9D174D',
    items: ['Veterinária', 'Ração e areia', 'Milbemax', 'Bravecto', 'Vacina'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Saúde',
    type: 'expense',
    color: '#065F46',
    items: ['CREMERJ Vitor', 'CREMERJ Nina', 'Mounjaro', 'Wegovy', 'Zoloft', 'Verotina', 'Esomeprazol'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Carros',
    type: 'expense',
    color: '#374151',
    items: ['Seguro Carro Nina', 'Seguro Carro Vitor', 'Gasolina', 'IPVA Vitor', 'IPVA Nina'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Lazer & Manutenção',
    type: 'expense',
    color: '#0E7490',
    items: ['Sol e Piscina', 'Material', 'Barbeiro'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Previdência & Seguros',
    type: 'expense',
    color: '#6D28D9',
    items: ['Prudential'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Cartões',
    type: 'expense',
    color: '#991B1B',
    items: ['Master Vitor', 'Master Nina'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }, {
    id: uid('cat'),
    name: 'Assinaturas',
    type: 'expense',
    color: '#A16207',
    items: ['Spotify'].map(n => ({
      id: uid('it'),
      name: n
    }))
  }],
  entries: {}
});
const SUGGESTIONS = {
  'Casa': ['Gás', 'Internet', 'Manutenção', 'Faxina extra', 'Jardinagem'],
  'Saúde': ['Plano de Saúde', 'Dentista', 'Psicólogo', 'Farmácia geral', 'Exames'],
  'Lazer & Manutenção': ['Restaurantes', 'Cinema', 'Viagens', 'Streaming extra'],
  'Carros': ['Estacionamento', 'Pedágio', 'Lavagem', 'Manutenção', 'Multas'],
  'Educação': ['Material escolar', 'Excursão', 'Aulas particulares', 'Uniforme'],
  'Filhos': ['Mesada', 'Atividades extras', 'Roupas', 'Brinquedos'],
  'Assinaturas': ['Netflix', 'Amazon Prime', 'Apple One', 'YouTube Premium', 'iCloud'],
  'Mercado': ['Supermercado', 'Feira', 'Padaria', 'Açougue']
};
const CATEGORY_COLORS = ['#0A4D43', '#B8763E', '#1E40AF', '#7C2D12', '#9D174D', '#065F46', '#374151', '#0E7490', '#6D28D9', '#991B1B', '#A16207', '#3F6212', '#831843', '#1E3A8A', '#155E75'];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const formatBRL = n => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2
}).format(n || 0);
const formatBRLShort = n => {
  const v = n || 0;
  if (Math.abs(v) >= 1000) return "R$ ".concat((v / 1000).toFixed(1).replace('.', ','), "k");
  return formatBRL(v);
};
const formatNumber = n => new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(n || 0);
const parseBR = str => {
  if (str === null || str === undefined || str === '') return 0;
  if (typeof str === 'number') return str;
  const cleaned = String(str).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};
const monthKey = (year, monthIdx) => "".concat(year, "-").concat(String(monthIdx + 1).padStart(2, '0'));
const parseMonthKey = key => {
  const _key$split$map = key.split('-').map(Number),
    _key$split$map2 = _slicedToArray(_key$split$map, 2),
    y = _key$split$map2[0],
    m = _key$split$map2[1];
  return {
    year: y,
    month: m - 1
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// STORAGE (localStorage)
// ─────────────────────────────────────────────────────────────────────────────

const loadData = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.categories) return parsed;
    }
  } catch (e) {
    console.warn('Falha ao carregar:', e);
  }
  return buildDefaultData();
};
const saveData = data => {
  try {
    const payload = {
      ...data,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (e) {
    console.error('Falha ao salvar:', e);
    return false;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// CAMPO MONETÁRIO
// ─────────────────────────────────────────────────────────────────────────────

const CurrencyInput = _ref2 => {
  let value = _ref2.value,
    onChange = _ref2.onChange,
    _ref2$className = _ref2.className,
    className = _ref2$className === void 0 ? '' : _ref2$className;
  const _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    focused = _useState2[0],
    setFocused = _useState2[1];
  const _useState3 = useState(''),
    _useState4 = _slicedToArray(_useState3, 2),
    raw = _useState4[0],
    setRaw = _useState4[1];
  return /*#__PURE__*/React.createElement("input", {
    type: "text",
    inputMode: "decimal",
    value: focused ? raw : value ? formatNumber(value) : '',
    placeholder: "0,00",
    onFocus: e => {
      setFocused(true);
      setRaw(value ? String(value).replace('.', ',') : '');
      setTimeout(() => e.target.select(), 0);
    },
    onChange: e => setRaw(e.target.value),
    onBlur: () => {
      const num = parseBR(raw);
      setFocused(false);
      onChange(num);
    },
    onKeyDown: e => {
      if (e.key === 'Enter') e.target.blur();
    },
    className: className,
    style: {
      fontFamily: "'JetBrains Mono', monospace"
    }
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// APP PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

function App() {
  const _useState5 = useState(() => loadData()),
    _useState6 = _slicedToArray(_useState5, 2),
    data = _useState6[0],
    setData = _useState6[1];
  const _useState7 = useState('dashboard'),
    _useState8 = _slicedToArray(_useState7, 2),
    tab = _useState8[0],
    setTab = _useState8[1];
  const today = new Date();
  const _useState9 = useState(monthKey(today.getFullYear(), today.getMonth())),
    _useState0 = _slicedToArray(_useState9, 2),
    selectedMonth = _useState0[0],
    setSelectedMonth = _useState0[1];
  const _useState1 = useState('idle'),
    _useState10 = _slicedToArray(_useState1, 2),
    saveStatus = _useState10[0],
    setSaveStatus = _useState10[1];
  const saveTimer = useRef(null);
  const persist = useCallback(newData => {
    setData(newData);
    setSaveStatus('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const ok = saveData(newData);
      setSaveStatus(ok ? 'saved' : 'error');
      setTimeout(() => setSaveStatus('idle'), 1500);
    }, 300);
  }, []);
  const setEntry = useCallback((itemId, value) => {
    const monthEntries = {
      ...(data.entries[selectedMonth] || {})
    };
    if (value && value !== 0) monthEntries[itemId] = value;else delete monthEntries[itemId];
    persist({
      ...data,
      entries: {
        ...data.entries,
        [selectedMonth]: monthEntries
      }
    });
  }, [data, selectedMonth, persist]);
  const updateCategories = useCallback(newCategories => {
    persist({
      ...data,
      categories: newCategories
    });
  }, [data, persist]);
  const importData = useCallback(newData => persist(newData), [persist]);
  return /*#__PURE__*/React.createElement("div", {
    className: "min-h-screen pt-safe",
    style: {
      background: '#FAF7F2'
    }
  }, /*#__PURE__*/React.createElement(Header, {
    saveStatus: saveStatus,
    tab: tab,
    setTab: setTab,
    lastUpdated: data.lastUpdated
  }), /*#__PURE__*/React.createElement("main", {
    className: "pb-32 md:pb-12 max-w-6xl mx-auto px-4 md:px-8"
  }, tab === 'dashboard' && /*#__PURE__*/React.createElement(Dashboard, {
    data: data,
    selectedMonth: selectedMonth,
    setSelectedMonth: setSelectedMonth
  }), tab === 'entry' && /*#__PURE__*/React.createElement(MonthlyEntry, {
    data: data,
    selectedMonth: selectedMonth,
    setSelectedMonth: setSelectedMonth,
    setEntry: setEntry
  }), tab === 'history' && /*#__PURE__*/React.createElement(HistoryView, {
    data: data,
    setSelectedMonth: setSelectedMonth,
    setTab: setTab
  }), tab === 'settings' && /*#__PURE__*/React.createElement(SettingsView, {
    data: data,
    updateCategories: updateCategories,
    importData: importData
  })), /*#__PURE__*/React.createElement(BottomNav, {
    tab: tab,
    setTab: setTab
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// HEADER
// ─────────────────────────────────────────────────────────────────────────────

function Header(_ref3) {
  let saveStatus = _ref3.saveStatus,
    tab = _ref3.tab,
    setTab = _ref3.setTab,
    lastUpdated = _ref3.lastUpdated;
  return /*#__PURE__*/React.createElement("header", {
    className: "sticky top-0 z-30 backdrop-blur-md border-b",
    style: {
      background: 'rgba(250, 247, 242, 0.85)',
      borderColor: '#E8DDC8',
      paddingTop: 'env(safe-area-inset-top)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-6xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl flex items-center justify-center grain",
    style: {
      background: '#0A4D43'
    }
  }, /*#__PURE__*/React.createElement(IconWallet, {
    className: "w-5 h-5",
    style: {
      color: '#F5E6C8'
    }
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "display text-xl md:text-2xl font-semibold leading-none",
    style: {
      color: '#1F1A14'
    }
  }, "Or\xE7amento da Fam\xEDlia"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] tracking-wide uppercase mt-1",
    style: {
      color: '#8A7B66'
    }
  }, saveStatus === 'saving' && '● Salvando…', saveStatus === 'saved' && '✓ Salvo', saveStatus === 'error' && '⚠ Erro ao salvar', saveStatus === 'idle' && (lastUpdated ? "Atualizado ".concat(new Date(lastUpdated).toLocaleDateString('pt-BR')) : 'Pronto')))), /*#__PURE__*/React.createElement("nav", {
    className: "hidden md:flex items-center gap-1 p-1 rounded-xl",
    style: {
      background: '#F0E7D4'
    }
  }, [{
    id: 'dashboard',
    label: 'Painel',
    icon: IconLayoutDashboard
  }, {
    id: 'entry',
    label: 'Lançar',
    icon: IconClipboard
  }, {
    id: 'history',
    label: 'Histórico',
    icon: IconHistory
  }, {
    id: 'settings',
    label: 'Ajustes',
    icon: IconSettings
  }].map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    onClick: () => setTab(t.id),
    className: "px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all",
    style: {
      background: tab === t.id ? '#FAF7F2' : 'transparent',
      color: tab === t.id ? '#0A4D43' : '#6B5D4F',
      boxShadow: tab === t.id ? '0 1px 3px rgba(0,0,0,0.06)' : 'none'
    }
  }, /*#__PURE__*/React.createElement(t.icon, {
    className: "w-4 h-4"
  }), t.label)))));
}
function BottomNav(_ref4) {
  let tab = _ref4.tab,
    setTab = _ref4.setTab;
  const items = [{
    id: 'dashboard',
    label: 'Painel',
    icon: IconLayoutDashboard
  }, {
    id: 'entry',
    label: 'Lançar',
    icon: IconClipboard
  }, {
    id: 'history',
    label: 'Histórico',
    icon: IconHistory
  }, {
    id: 'settings',
    label: 'Ajustes',
    icon: IconSettings
  }];
  return /*#__PURE__*/React.createElement("nav", {
    className: "md:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md",
    style: {
      background: 'rgba(250, 247, 242, 0.95)',
      borderColor: '#E8DDC8',
      paddingBottom: 'env(safe-area-inset-bottom)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex"
  }, items.map(item => /*#__PURE__*/React.createElement("button", {
    key: item.id,
    onClick: () => setTab(item.id),
    className: "flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors",
    style: {
      color: tab === item.id ? '#0A4D43' : '#8A7B66'
    }
  }, /*#__PURE__*/React.createElement(item.icon, {
    className: "w-5 h-5",
    strokeWidth: tab === item.id ? 2.5 : 1.75
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-medium tracking-wide",
    style: {
      fontWeight: tab === item.id ? 700 : 500
    }
  }, item.label)))));
}

// ─────────────────────────────────────────────────────────────────────────────
// SELETOR DE MÊS
// ─────────────────────────────────────────────────────────────────────────────

function MonthSelector(_ref5) {
  let selectedMonth = _ref5.selectedMonth,
    setSelectedMonth = _ref5.setSelectedMonth;
  const _parseMonthKey = parseMonthKey(selectedMonth),
    year = _parseMonthKey.year,
    month = _parseMonthKey.month;
  const go = delta => {
    const d = new Date(year, month + delta, 1);
    setSelectedMonth(monthKey(d.getFullYear(), d.getMonth()));
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-2 p-1 rounded-2xl",
    style: {
      background: '#F0E7D4',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => go(-1),
    className: "w-10 h-10 rounded-xl flex items-center justify-center transition-colors hover:bg-white",
    style: {
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconChevronRight, {
    className: "w-5 h-5",
    style: {
      transform: 'rotate(180deg)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] uppercase tracking-widest",
    style: {
      color: '#8A7B66'
    }
  }, "Per\xEDodo"), /*#__PURE__*/React.createElement("div", {
    className: "display text-lg md:text-xl font-semibold leading-tight",
    style: {
      color: '#1F1A14'
    }
  }, MONTHS_PT[month], " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: '#0A4D43'
    }
  }, year))), /*#__PURE__*/React.createElement("button", {
    onClick: () => go(1),
    className: "w-10 h-10 rounded-xl flex items-center justify-center transition-colors hover:bg-white",
    style: {
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconChevronRight, {
    className: "w-5 h-5"
  })));
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

function Dashboard(_ref6) {
  let data = _ref6.data,
    selectedMonth = _ref6.selectedMonth,
    setSelectedMonth = _ref6.setSelectedMonth;
  const _parseMonthKey2 = parseMonthKey(selectedMonth),
    year = _parseMonthKey2.year;
  const stats = useMemo(() => computeStats(data, selectedMonth), [data, selectedMonth]);
  const yearMonths = useMemo(() => Array.from({
    length: 12
  }, (_, i) => monthKey(year, i)), [year]);
  const monthlyData = useMemo(() => yearMonths.map(mk => {
    const e = data.entries[mk] || {};
    let income = 0,
      expense = 0;
    data.categories.forEach(c => {
      c.items.forEach(it => {
        const v = e[it.id] || 0;
        if (c.type === 'income') income += v;else expense += v;
      });
    });
    return {
      key: mk,
      label: MONTHS_PT_SHORT[parseMonthKey(mk).month],
      receitas: income,
      despesas: expense,
      saldo: income - expense
    };
  }), [data, yearMonths]);
  const cumulative = useMemo(() => {
    let acc = 0;
    return monthlyData.map(m => {
      acc += m.saldo;
      return {
        ...m,
        acumulado: acc
      };
    });
  }, [monthlyData]);
  const categoryBreakdown = useMemo(() => {
    const e = data.entries[selectedMonth] || {};
    return data.categories.filter(c => c.type === 'expense').map(c => ({
      name: c.name,
      value: c.items.reduce((s, it) => s + (e[it.id] || 0), 0),
      color: c.color
    })).filter(c => c.value > 0).sort((a, b) => b.value - a.value);
  }, [data, selectedMonth]);
  const topItems = useMemo(() => {
    const e = data.entries[selectedMonth] || {};
    const arr = [];
    data.categories.forEach(c => {
      if (c.type !== 'expense') return;
      c.items.forEach(it => {
        if (e[it.id]) arr.push({
          name: it.name,
          value: e[it.id],
          color: c.color,
          cat: c.name
        });
      });
    });
    return arr.sort((a, b) => b.value - a.value).slice(0, 6);
  }, [data, selectedMonth]);
  const yearTotals = useMemo(() => {
    let income = 0,
      expense = 0;
    yearMonths.forEach(mk => {
      const e = data.entries[mk] || {};
      data.categories.forEach(c => {
        c.items.forEach(it => {
          const v = e[it.id] || 0;
          if (c.type === 'income') income += v;else expense += v;
        });
      });
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [data, yearMonths]);
  return /*#__PURE__*/React.createElement("div", {
    className: "py-5 space-y-5 slide-up"
  }, /*#__PURE__*/React.createElement(MonthSelector, {
    selectedMonth: selectedMonth,
    setSelectedMonth: setSelectedMonth
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-4 gap-3"
  }, /*#__PURE__*/React.createElement(KpiCard, {
    label: "Receitas do m\xEAs",
    value: stats.income,
    prevValue: stats.prevIncome,
    accent: "#0A4D43",
    icon: IconArrowDownRight
  }), /*#__PURE__*/React.createElement(KpiCard, {
    label: "Despesas do m\xEAs",
    value: stats.expense,
    prevValue: stats.prevExpense,
    accent: "#B8763E",
    icon: IconArrowUpRight,
    invertGrowth: true
  }), /*#__PURE__*/React.createElement(KpiCard, {
    label: "Saldo do m\xEAs",
    value: stats.balance,
    prevValue: stats.prevBalance,
    accent: stats.balance >= 0 ? "#0A4D43" : "#991B1B",
    icon: IconDollar,
    isBalance: true
  }), /*#__PURE__*/React.createElement(KpiCard, {
    label: "Despesas em ".concat(year),
    value: yearTotals.expense,
    accent: "#1F1A14",
    icon: IconCalendar,
    noGrowth: true
  })), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Evolu\xE7\xE3o Mensal",
    subtitle: "Receitas vs Despesas em ".concat(year)
  }), /*#__PURE__*/React.createElement("div", {
    className: "h-64 md:h-80 -mx-2"
  }, /*#__PURE__*/React.createElement(ResponsiveContainer, {
    width: "100%",
    height: "100%"
  }, /*#__PURE__*/React.createElement(BarChart, {
    data: monthlyData,
    margin: {
      top: 8,
      right: 8,
      left: 0,
      bottom: 4
    }
  }, /*#__PURE__*/React.createElement(CartesianGrid, {
    strokeDasharray: "2 4",
    stroke: "#E8DDC8",
    vertical: false
  }), /*#__PURE__*/React.createElement(XAxis, {
    dataKey: "label",
    stroke: "#8A7B66",
    tick: {
      fontSize: 11,
      fontFamily: 'Manrope'
    },
    axisLine: false,
    tickLine: false
  }), /*#__PURE__*/React.createElement(YAxis, {
    stroke: "#8A7B66",
    tick: {
      fontSize: 11,
      fontFamily: 'JetBrains Mono'
    },
    tickFormatter: formatBRLShort,
    axisLine: false,
    tickLine: false,
    width: 60
  }), /*#__PURE__*/React.createElement(Tooltip, {
    contentStyle: {
      background: '#FAF7F2',
      border: '1px solid #E8DDC8',
      borderRadius: 12,
      fontFamily: 'Manrope',
      fontSize: 13
    },
    formatter: v => formatBRL(v),
    cursor: {
      fill: 'rgba(232, 221, 200, 0.3)'
    }
  }), /*#__PURE__*/React.createElement(Legend, {
    wrapperStyle: {
      fontSize: 12,
      paddingTop: 8
    },
    iconType: "circle"
  }), /*#__PURE__*/React.createElement(Bar, {
    dataKey: "receitas",
    name: "Receitas",
    fill: "#0A4D43",
    radius: [4, 4, 0, 0]
  }), /*#__PURE__*/React.createElement(Bar, {
    dataKey: "despesas",
    name: "Despesas",
    fill: "#B8763E",
    radius: [4, 4, 0, 0]
  }))))), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Saldo Acumulado",
    subtitle: "Como seu balan\xE7o evolui em ".concat(year)
  }), /*#__PURE__*/React.createElement("div", {
    className: "h-56 md:h-72 -mx-2"
  }, /*#__PURE__*/React.createElement(ResponsiveContainer, {
    width: "100%",
    height: "100%"
  }, /*#__PURE__*/React.createElement(AreaChart, {
    data: cumulative,
    margin: {
      top: 8,
      right: 8,
      left: 0,
      bottom: 4
    }
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: "bgGrad",
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0%",
    stopColor: "#0A4D43",
    stopOpacity: 0.4
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "100%",
    stopColor: "#0A4D43",
    stopOpacity: 0
  }))), /*#__PURE__*/React.createElement(CartesianGrid, {
    strokeDasharray: "2 4",
    stroke: "#E8DDC8",
    vertical: false
  }), /*#__PURE__*/React.createElement(XAxis, {
    dataKey: "label",
    stroke: "#8A7B66",
    tick: {
      fontSize: 11
    },
    axisLine: false,
    tickLine: false
  }), /*#__PURE__*/React.createElement(YAxis, {
    stroke: "#8A7B66",
    tick: {
      fontSize: 11,
      fontFamily: 'JetBrains Mono'
    },
    tickFormatter: formatBRLShort,
    axisLine: false,
    tickLine: false,
    width: 60
  }), /*#__PURE__*/React.createElement(Tooltip, {
    contentStyle: {
      background: '#FAF7F2',
      border: '1px solid #E8DDC8',
      borderRadius: 12,
      fontSize: 13
    },
    formatter: v => formatBRL(v)
  }), /*#__PURE__*/React.createElement(Area, {
    type: "monotone",
    dataKey: "acumulado",
    name: "Acumulado",
    stroke: "#0A4D43",
    strokeWidth: 2.5,
    fill: "url(#bgGrad)"
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "grid md:grid-cols-2 gap-5"
  }, /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Despesas por Categoria",
    subtitle: "".concat(MONTHS_PT[parseMonthKey(selectedMonth).month], " ").concat(year)
  }), categoryBreakdown.length === 0 ? /*#__PURE__*/React.createElement(EmptyHint, {
    text: "Sem despesas registradas neste m\xEAs."
  }) : /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full md:w-48 h-48"
  }, /*#__PURE__*/React.createElement(ResponsiveContainer, null, /*#__PURE__*/React.createElement(PieChart, null, /*#__PURE__*/React.createElement(Pie, {
    data: categoryBreakdown,
    dataKey: "value",
    nameKey: "name",
    cx: "50%",
    cy: "50%",
    innerRadius: 45,
    outerRadius: 75,
    paddingAngle: 2
  }, categoryBreakdown.map((c, i) => /*#__PURE__*/React.createElement(Cell, {
    key: i,
    fill: c.color,
    stroke: "#FAF7F2",
    strokeWidth: 2
  }))), /*#__PURE__*/React.createElement(Tooltip, {
    contentStyle: {
      background: '#FAF7F2',
      border: '1px solid #E8DDC8',
      borderRadius: 12,
      fontSize: 12
    },
    formatter: v => formatBRL(v)
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 w-full space-y-2 max-h-48 overflow-auto scrollbar-thin"
  }, categoryBreakdown.map((c, i) => {
    const total = categoryBreakdown.reduce((s, x) => s + x.value, 0);
    const pct = (c.value / total * 100).toFixed(1);
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "flex items-center justify-between text-sm"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 min-w-0"
    }, /*#__PURE__*/React.createElement("span", {
      className: "w-2.5 h-2.5 rounded-sm flex-shrink-0",
      style: {
        background: c.color
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "truncate"
    }, c.name)), /*#__PURE__*/React.createElement("div", {
      className: "flex items-baseline gap-2 flex-shrink-0"
    }, /*#__PURE__*/React.createElement("span", {
      className: "num text-xs",
      style: {
        color: '#8A7B66'
      }
    }, pct, "%"), /*#__PURE__*/React.createElement("span", {
      className: "num font-semibold"
    }, formatBRLShort(c.value))));
  })))), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Maiores Despesas",
    subtitle: "Top 6 do m\xEAs selecionado"
  }), topItems.length === 0 ? /*#__PURE__*/React.createElement(EmptyHint, {
    text: "Sem dados ainda."
  }) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, topItems.map((it, i) => {
    const max = topItems[0].value;
    return /*#__PURE__*/React.createElement("div", {
      key: i
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-baseline justify-between mb-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-sm font-medium truncate pr-2"
    }, it.name), /*#__PURE__*/React.createElement("div", {
      className: "num text-sm font-semibold flex-shrink-0"
    }, formatBRL(it.value))), /*#__PURE__*/React.createElement("div", {
      className: "h-1.5 rounded-full overflow-hidden",
      style: {
        background: '#F0E7D4'
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-full rounded-full transition-all",
      style: {
        width: "".concat(it.value / max * 100, "%"),
        background: it.color
      }
    })), /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] mt-1",
      style: {
        color: '#8A7B66'
      }
    }, it.cat));
  })))), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Tend\xEAncia por Categoria",
    subtitle: "Despesas empilhadas em ".concat(year)
  }), /*#__PURE__*/React.createElement(CategoryTrendChart, {
    data: data,
    year: year
  })));
}
function CategoryTrendChart(_ref7) {
  let data = _ref7.data,
    year = _ref7.year;
  const yearMonths = Array.from({
    length: 12
  }, (_, i) => monthKey(year, i));
  const expenseCategories = data.categories.filter(c => c.type === 'expense');
  const chartData = yearMonths.map(mk => {
    const e = data.entries[mk] || {};
    const row = {
      label: MONTHS_PT_SHORT[parseMonthKey(mk).month]
    };
    expenseCategories.forEach(c => {
      row[c.name] = c.items.reduce((s, it) => s + (e[it.id] || 0), 0);
    });
    return row;
  });
  const hasData = chartData.some(row => expenseCategories.some(c => row[c.name] > 0));
  if (!hasData) return /*#__PURE__*/React.createElement(EmptyHint, {
    text: "Sem dados suficientes para o ano selecionado."
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "h-72 md:h-96 -mx-2"
  }, /*#__PURE__*/React.createElement(ResponsiveContainer, null, /*#__PURE__*/React.createElement(BarChart, {
    data: chartData,
    margin: {
      top: 8,
      right: 8,
      left: 0,
      bottom: 4
    }
  }, /*#__PURE__*/React.createElement(CartesianGrid, {
    strokeDasharray: "2 4",
    stroke: "#E8DDC8",
    vertical: false
  }), /*#__PURE__*/React.createElement(XAxis, {
    dataKey: "label",
    stroke: "#8A7B66",
    tick: {
      fontSize: 11
    },
    axisLine: false,
    tickLine: false
  }), /*#__PURE__*/React.createElement(YAxis, {
    stroke: "#8A7B66",
    tick: {
      fontSize: 11,
      fontFamily: 'JetBrains Mono'
    },
    tickFormatter: formatBRLShort,
    axisLine: false,
    tickLine: false,
    width: 60
  }), /*#__PURE__*/React.createElement(Tooltip, {
    contentStyle: {
      background: '#FAF7F2',
      border: '1px solid #E8DDC8',
      borderRadius: 12,
      fontSize: 12
    },
    formatter: v => formatBRL(v),
    cursor: {
      fill: 'rgba(232, 221, 200, 0.3)'
    }
  }), /*#__PURE__*/React.createElement(Legend, {
    wrapperStyle: {
      fontSize: 11,
      paddingTop: 8
    },
    iconType: "square"
  }), expenseCategories.map(c => /*#__PURE__*/React.createElement(Bar, {
    key: c.id,
    dataKey: c.name,
    stackId: "a",
    fill: c.color
  })))));
}
function KpiCard(_ref8) {
  let label = _ref8.label,
    value = _ref8.value,
    prevValue = _ref8.prevValue,
    accent = _ref8.accent,
    IconComp = _ref8.icon,
    isBalance = _ref8.isBalance,
    invertGrowth = _ref8.invertGrowth,
    noGrowth = _ref8.noGrowth;
  const hasGrowth = !noGrowth && prevValue !== undefined && prevValue !== null;
  const growth = hasGrowth && prevValue !== 0 ? (value - prevValue) / Math.abs(prevValue) * 100 : null;
  const isGood = invertGrowth ? (growth || 0) < 0 : (growth || 0) > 0;
  return /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl p-4 relative overflow-hidden",
    style: {
      background: '#FFFDF8',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 right-0 w-16 h-16 rounded-full -mr-8 -mt-8 opacity-10",
    style: {
      background: accent
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start justify-between mb-3 relative"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] uppercase tracking-widest font-semibold",
    style: {
      color: '#8A7B66'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "w-7 h-7 rounded-lg flex items-center justify-center",
    style: {
      background: accent + '15'
    }
  }, /*#__PURE__*/React.createElement(IconComp, {
    className: "w-3.5 h-3.5",
    style: {
      color: accent
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "display text-xl md:text-2xl font-semibold leading-none num",
    style: {
      color: isBalance && value < 0 ? '#991B1B' : '#1F1A14'
    }
  }, formatBRL(value)), hasGrowth && growth !== null && /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex items-center gap-1 text-[11px]"
  }, growth > 0 ? /*#__PURE__*/React.createElement(IconTrendingUp, {
    className: "w-3 h-3"
  }) : /*#__PURE__*/React.createElement(IconTrendingDown, {
    className: "w-3 h-3"
  }), /*#__PURE__*/React.createElement("span", {
    className: "num font-semibold",
    style: {
      color: isGood ? '#0A4D43' : '#991B1B'
    }
  }, growth > 0 ? '+' : '', growth.toFixed(1), "%"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: '#8A7B66'
    }
  }, "vs m\xEAs anterior")));
}

// ─────────────────────────────────────────────────────────────────────────────
// LANÇAMENTO MENSAL
// ─────────────────────────────────────────────────────────────────────────────

function MonthlyEntry(_ref9) {
  let data = _ref9.data,
    selectedMonth = _ref9.selectedMonth,
    setSelectedMonth = _ref9.setSelectedMonth,
    setEntry = _ref9.setEntry;
  const _useState11 = useState({}),
    _useState12 = _slicedToArray(_useState11, 2),
    collapsed = _useState12[0],
    setCollapsed = _useState12[1];
  const monthEntries = data.entries[selectedMonth] || {};
  const toggle = id => setCollapsed(s => ({
    ...s,
    [id]: !s[id]
  }));
  const categoryTotal = cat => cat.items.reduce((s, it) => s + (monthEntries[it.id] || 0), 0);
  const totals = useMemo(() => {
    let income = 0,
      expense = 0;
    data.categories.forEach(c => {
      const total = c.items.reduce((s, it) => s + (monthEntries[it.id] || 0), 0);
      if (c.type === 'income') income += total;else expense += total;
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [data, monthEntries]);
  return /*#__PURE__*/React.createElement("div", {
    className: "py-5 space-y-5 slide-up"
  }, /*#__PURE__*/React.createElement(MonthSelector, {
    selectedMonth: selectedMonth,
    setSelectedMonth: setSelectedMonth
  }), /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl p-4",
    style: {
      background: '#FFFDF8',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] uppercase tracking-widest font-semibold mb-2",
    style: {
      color: '#8A7B66'
    }
  }, "Resumo do M\xEAs"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs",
    style: {
      color: '#8A7B66'
    }
  }, "Receitas"), /*#__PURE__*/React.createElement("div", {
    className: "num font-semibold text-sm md:text-base",
    style: {
      color: '#0A4D43'
    }
  }, formatBRL(totals.income))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs",
    style: {
      color: '#8A7B66'
    }
  }, "Despesas"), /*#__PURE__*/React.createElement("div", {
    className: "num font-semibold text-sm md:text-base",
    style: {
      color: '#B8763E'
    }
  }, formatBRL(totals.expense))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs",
    style: {
      color: '#8A7B66'
    }
  }, "Saldo"), /*#__PURE__*/React.createElement("div", {
    className: "num font-semibold text-sm md:text-base",
    style: {
      color: totals.balance >= 0 ? '#0A4D43' : '#991B1B'
    }
  }, formatBRL(totals.balance))))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, data.categories.map(cat => /*#__PURE__*/React.createElement(CategoryEntryCard, {
    key: cat.id,
    cat: cat,
    entries: monthEntries,
    setEntry: setEntry,
    total: categoryTotal(cat),
    collapsed: collapsed[cat.id],
    toggle: () => toggle(cat.id)
  }))), /*#__PURE__*/React.createElement("div", {
    className: "text-center text-xs py-4",
    style: {
      color: '#8A7B66'
    }
  }, "Os valores s\xE3o salvos automaticamente."));
}
function CategoryEntryCard(_ref0) {
  let cat = _ref0.cat,
    entries = _ref0.entries,
    setEntry = _ref0.setEntry,
    total = _ref0.total,
    collapsed = _ref0.collapsed,
    toggle = _ref0.toggle;
  return /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl overflow-hidden",
    style: {
      background: '#FFFDF8',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: toggle,
    className: "w-full px-4 py-3 flex items-center justify-between gap-3 transition-colors hover:bg-amber-50/30"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 min-w-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-1 h-8 rounded-full flex-shrink-0",
    style: {
      background: cat.color
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-left min-w-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "display text-base font-semibold truncate",
    style: {
      color: '#1F1A14'
    }
  }, cat.name), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] uppercase tracking-widest",
    style: {
      color: '#8A7B66'
    }
  }, cat.type === 'income' ? 'Receita' : 'Despesa', " \xB7 ", cat.items.length, " itens"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-shrink-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num font-semibold text-sm",
    style: {
      color: total ? '#1F1A14' : '#C9BBA2'
    }
  }, formatBRLShort(total)), /*#__PURE__*/React.createElement(IconChevronDown, {
    className: "w-4 h-4 transition-transform",
    style: {
      color: '#8A7B66',
      transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)'
    }
  }))), !collapsed && /*#__PURE__*/React.createElement("div", {
    className: "border-t",
    style: {
      borderColor: '#F0E7D4'
    }
  }, cat.items.map(item => /*#__PURE__*/React.createElement("div", {
    key: item.id,
    className: "px-4 py-2.5 flex items-center gap-3 border-b last:border-0",
    style: {
      borderColor: '#F5EDDC'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex-1 text-sm truncate"
  }, item.name), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1 flex-shrink-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs",
    style: {
      color: '#8A7B66'
    }
  }, "R$"), /*#__PURE__*/React.createElement(CurrencyInput, {
    value: entries[item.id] || 0,
    onChange: v => setEntry(item.id, v),
    className: "num text-right text-sm py-1.5 px-2 rounded-lg w-28 md:w-36 transition-colors bg-amber-50/30"
  }))))));
}

// ─────────────────────────────────────────────────────────────────────────────
// HISTÓRICO
// ─────────────────────────────────────────────────────────────────────────────

function HistoryView(_ref1) {
  let data = _ref1.data,
    setSelectedMonth = _ref1.setSelectedMonth,
    setTab = _ref1.setTab;
  const months = useMemo(() => {
    const set = new Set(Object.keys(data.entries));
    const now = new Date();
    set.add(monthKey(now.getFullYear(), now.getMonth()));
    return Array.from(set).sort().reverse();
  }, [data]);
  const monthSummary = mk => {
    const e = data.entries[mk] || {};
    let income = 0,
      expense = 0;
    data.categories.forEach(c => {
      c.items.forEach(it => {
        const v = e[it.id] || 0;
        if (c.type === 'income') income += v;else expense += v;
      });
    });
    return {
      income,
      expense,
      balance: income - expense,
      count: Object.keys(e).length
    };
  };
  const byYear = useMemo(() => {
    const map = {};
    months.forEach(mk => {
      const y = mk.slice(0, 4);
      if (!map[y]) map[y] = [];
      map[y].push(mk);
    });
    return map;
  }, [months]);
  const yearTotal = yearKey => {
    const ms = byYear[yearKey] || [];
    let income = 0,
      expense = 0;
    ms.forEach(mk => {
      const s = monthSummary(mk);
      income += s.income;
      expense += s.expense;
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "py-5 space-y-5 slide-up"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "display text-2xl font-semibold",
    style: {
      color: '#1F1A14'
    }
  }, "Hist\xF3rico Completo"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm mt-1",
    style: {
      color: '#8A7B66'
    }
  }, "Todo seu hist\xF3rico fica salvo automaticamente. Toque em um m\xEAs para editar.")), Object.entries(byYear).sort((a, b) => b[0].localeCompare(a[0])).map(_ref10 => {
    let _ref11 = _slicedToArray(_ref10, 2),
      year = _ref11[0],
      ms = _ref11[1];
    const yt = yearTotal(year);
    return /*#__PURE__*/React.createElement("div", {
      key: year
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-baseline justify-between mb-3 px-1"
    }, /*#__PURE__*/React.createElement("h3", {
      className: "display text-3xl font-semibold",
      style: {
        color: '#0A4D43'
      }
    }, year), /*#__PURE__*/React.createElement("div", {
      className: "text-right"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] uppercase tracking-widest",
      style: {
        color: '#8A7B66'
      }
    }, "Saldo do ano"), /*#__PURE__*/React.createElement("div", {
      className: "num font-bold text-base",
      style: {
        color: yt.balance >= 0 ? '#0A4D43' : '#991B1B'
      }
    }, formatBRL(yt.balance)))), /*#__PURE__*/React.createElement("div", {
      className: "space-y-2"
    }, ms.map(mk => {
      const s = monthSummary(mk);
      return /*#__PURE__*/React.createElement("button", {
        key: mk,
        onClick: () => {
          setSelectedMonth(mk);
          setTab('entry');
        },
        className: "w-full rounded-xl p-3 md:p-4 flex items-center gap-3 transition-all hover:shadow-sm",
        style: {
          background: '#FFFDF8',
          border: '1px solid #E8DDC8'
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0",
        style: {
          background: '#F0E7D4'
        }
      }, /*#__PURE__*/React.createElement("span", {
        className: "text-[9px] uppercase tracking-wider",
        style: {
          color: '#8A7B66'
        }
      }, MONTHS_PT_SHORT[parseMonthKey(mk).month]), /*#__PURE__*/React.createElement("span", {
        className: "display text-sm font-semibold leading-none",
        style: {
          color: '#0A4D43'
        }
      }, parseMonthKey(mk).month + 1)), /*#__PURE__*/React.createElement("div", {
        className: "flex-1 text-left min-w-0"
      }, /*#__PURE__*/React.createElement("div", {
        className: "font-semibold text-sm",
        style: {
          color: '#1F1A14'
        }
      }, MONTHS_PT[parseMonthKey(mk).month], " ", parseMonthKey(mk).year), /*#__PURE__*/React.createElement("div", {
        className: "text-[11px]",
        style: {
          color: '#8A7B66'
        }
      }, s.count, " lan\xE7amentos")), /*#__PURE__*/React.createElement("div", {
        className: "text-right flex-shrink-0"
      }, /*#__PURE__*/React.createElement("div", {
        className: "num text-sm font-semibold",
        style: {
          color: s.balance >= 0 ? '#0A4D43' : '#991B1B'
        }
      }, formatBRLShort(s.balance)), /*#__PURE__*/React.createElement("div", {
        className: "text-[10px] num",
        style: {
          color: '#8A7B66'
        }
      }, "+ ", formatBRLShort(s.income), " / \u2212 ", formatBRLShort(s.expense))), /*#__PURE__*/React.createElement(IconChevronRight, {
        className: "w-4 h-4 flex-shrink-0",
        style: {
          color: '#C9BBA2'
        }
      }));
    })));
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// AJUSTES
// ─────────────────────────────────────────────────────────────────────────────

function SettingsView(_ref12) {
  let data = _ref12.data,
    updateCategories = _ref12.updateCategories,
    importData = _ref12.importData;
  const _useState13 = useState(null),
    _useState14 = _slicedToArray(_useState13, 2),
    editingCat = _useState14[0],
    setEditingCat = _useState14[1];
  const _useState15 = useState(null),
    _useState16 = _slicedToArray(_useState15, 2),
    editingItem = _useState16[0],
    setEditingItem = _useState16[1];
  const _useState17 = useState(null),
    _useState18 = _slicedToArray(_useState17, 2),
    confirmDelete = _useState18[0],
    setConfirmDelete = _useState18[1];
  const _useState19 = useState(null),
    _useState20 = _slicedToArray(_useState19, 2),
    addingItemTo = _useState20[0],
    setAddingItemTo = _useState20[1];
  const _useState21 = useState(''),
    _useState22 = _slicedToArray(_useState21, 2),
    newItemName = _useState22[0],
    setNewItemName = _useState22[1];
  const _useState23 = useState(false),
    _useState24 = _slicedToArray(_useState23, 2),
    addingCat = _useState24[0],
    setAddingCat = _useState24[1];
  const _useState25 = useState(''),
    _useState26 = _slicedToArray(_useState25, 2),
    newCatName = _useState26[0],
    setNewCatName = _useState26[1];
  const _useState27 = useState('expense'),
    _useState28 = _slicedToArray(_useState27, 2),
    newCatType = _useState28[0],
    setNewCatType = _useState28[1];
  const _useState29 = useState(null),
    _useState30 = _slicedToArray(_useState29, 2),
    showSuggestions = _useState30[0],
    setShowSuggestions = _useState30[1];
  const fileInputRef = useRef(null);
  const renameCategory = (id, name) => updateCategories(data.categories.map(c => c.id === id ? {
    ...c,
    name
  } : c));
  const changeCategoryColor = (id, color) => updateCategories(data.categories.map(c => c.id === id ? {
    ...c,
    color
  } : c));
  const deleteCategory = id => {
    updateCategories(data.categories.filter(c => c.id !== id));
    setConfirmDelete(null);
  };
  const renameItem = (catId, itemId, name) => updateCategories(data.categories.map(c => c.id === catId ? {
    ...c,
    items: c.items.map(it => it.id === itemId ? {
      ...it,
      name
    } : it)
  } : c));
  const deleteItem = (catId, itemId) => {
    updateCategories(data.categories.map(c => c.id === catId ? {
      ...c,
      items: c.items.filter(it => it.id !== itemId)
    } : c));
    setConfirmDelete(null);
  };
  const addItem = (catId, name) => {
    if (!name.trim()) return;
    updateCategories(data.categories.map(c => c.id === catId ? {
      ...c,
      items: [...c.items, {
        id: uid('it'),
        name: name.trim()
      }]
    } : c));
    setNewItemName('');
    setAddingItemTo(null);
  };
  const addCategory = () => {
    if (!newCatName.trim()) return;
    const used = data.categories.map(c => c.color);
    const color = CATEGORY_COLORS.find(c => !used.includes(c)) || CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)];
    updateCategories([...data.categories, {
      id: uid('cat'),
      name: newCatName.trim(),
      type: newCatType,
      color,
      items: []
    }]);
    setNewCatName('');
    setAddingCat(false);
  };
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "backup-orcamento-".concat(new Date().toISOString().slice(0, 10), ".json");
    a.click();
    URL.revokeObjectURL(url);
  };
  const importJSON = e => {
    var _e$target$files;
    const file = (_e$target$files = e.target.files) === null || _e$target$files === void 0 ? void 0 : _e$target$files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed && parsed.categories && parsed.entries) {
          if (window.confirm('Substituir todos os dados atuais pelo backup? Esta ação não pode ser desfeita.')) {
            importData(parsed);
          }
        } else {
          alert('Arquivo inválido.');
        }
      } catch {
        alert('Não foi possível ler o arquivo.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "py-5 space-y-5 slide-up"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "display text-2xl font-semibold",
    style: {
      color: '#1F1A14'
    }
  }, "Ajustes"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm mt-1",
    style: {
      color: '#8A7B66'
    }
  }, "Edite, adicione ou remova categorias e itens. Suas altera\xE7\xF5es n\xE3o apagam o hist\xF3rico.")), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Backup & Restaura\xE7\xE3o",
    subtitle: "Exporte seus dados regularmente para seguran\xE7a extra"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: exportJSON,
    className: "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-colors",
    style: {
      background: '#0A4D43',
      color: '#F5E6C8'
    }
  }, /*#__PURE__*/React.createElement(IconFileDown, {
    className: "w-4 h-4"
  }), "Baixar Backup (.json)"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      var _fileInputRef$current;
      return (_fileInputRef$current = fileInputRef.current) === null || _fileInputRef$current === void 0 ? void 0 : _fileInputRef$current.click();
    },
    className: "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-colors",
    style: {
      background: '#F0E7D4',
      color: '#1F1A14',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement(IconFileUp, {
    className: "w-4 h-4"
  }), "Restaurar Backup"), /*#__PURE__*/React.createElement("input", {
    ref: fileInputRef,
    type: "file",
    accept: ".json",
    className: "hidden",
    onChange: importJSON
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 text-xs flex items-start gap-2 p-3 rounded-lg",
    style: {
      background: '#FFF6E5',
      color: '#856200',
      border: '1px solid #F5E6C8'
    }
  }, /*#__PURE__*/React.createElement(IconWarn, {
    className: "w-4 h-4 flex-shrink-0 mt-0.5"
  }), /*#__PURE__*/React.createElement("span", null, "Seus dados s\xE3o salvos no seu dispositivo. Exporte um backup periodicamente para seguran\xE7a extra."))), /*#__PURE__*/React.createElement(Card, null, /*#__PURE__*/React.createElement(CardHeader, {
    title: "Categorias",
    subtitle: "".concat(data.categories.length, " categorias \xB7 ").concat(data.categories.reduce((s, c) => s + c.items.length, 0), " itens")
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setAddingCat(true),
    className: "flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors",
    style: {
      background: '#0A4D43',
      color: '#F5E6C8'
    }
  }, /*#__PURE__*/React.createElement(IconPlus, {
    className: "w-3.5 h-3.5"
  }), "Nova")), addingCat && /*#__PURE__*/React.createElement("div", {
    className: "rounded-xl p-3 mb-3 flex flex-col gap-2",
    style: {
      background: '#F0E7D4'
    }
  }, /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    value: newCatName,
    onChange: e => setNewCatName(e.target.value),
    placeholder: "Nome da categoria",
    className: "px-3 py-2 rounded-lg text-sm border",
    style: {
      background: '#FAF7F2',
      borderColor: '#E8DDC8'
    },
    onKeyDown: e => e.key === 'Enter' && addCategory()
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("select", {
    value: newCatType,
    onChange: e => setNewCatType(e.target.value),
    className: "px-3 py-2 rounded-lg text-sm border flex-1",
    style: {
      background: '#FAF7F2',
      borderColor: '#E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "expense"
  }, "Despesa"), /*#__PURE__*/React.createElement("option", {
    value: "income"
  }, "Receita")), /*#__PURE__*/React.createElement("button", {
    onClick: addCategory,
    className: "px-4 py-2 rounded-lg font-semibold text-sm",
    style: {
      background: '#0A4D43',
      color: '#F5E6C8'
    }
  }, "Adicionar"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setAddingCat(false);
      setNewCatName('');
    },
    className: "px-3 py-2 rounded-lg",
    style: {
      background: '#FAF7F2',
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconX, {
    className: "w-4 h-4"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, data.categories.map(cat => /*#__PURE__*/React.createElement("div", {
    key: cat.id,
    className: "rounded-xl overflow-hidden",
    style: {
      background: '#FFFDF8',
      border: '1px solid #E8DDC8'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "px-3 py-2.5 flex items-center gap-2 border-b",
    style: {
      borderColor: '#F0E7D4'
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "color",
    value: cat.color,
    onChange: e => changeCategoryColor(cat.id, e.target.value),
    className: "w-6 h-6 rounded cursor-pointer border-0",
    style: {
      background: 'transparent'
    }
  }), editingCat === cat.id ? /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    defaultValue: cat.name,
    onBlur: e => {
      renameCategory(cat.id, e.target.value);
      setEditingCat(null);
    },
    onKeyDown: e => e.key === 'Enter' && e.target.blur(),
    className: "flex-1 px-2 py-1 rounded text-sm font-semibold border",
    style: {
      borderColor: '#E8DDC8'
    }
  }) : /*#__PURE__*/React.createElement("span", {
    className: "flex-1 font-semibold text-sm",
    style: {
      color: '#1F1A14'
    }
  }, cat.name, /*#__PURE__*/React.createElement("span", {
    className: "ml-2 text-[10px] uppercase tracking-wider font-medium",
    style: {
      color: '#8A7B66'
    }
  }, cat.type === 'income' ? 'Receita' : 'Despesa')), /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditingCat(cat.id),
    className: "p-1.5 rounded hover:bg-amber-50",
    style: {
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconPencil, {
    className: "w-3.5 h-3.5"
  })), /*#__PURE__*/React.createElement("button", {
    onClick: () => setConfirmDelete({
      type: 'cat',
      id: cat.id,
      name: cat.name
    }),
    className: "p-1.5 rounded hover:bg-red-50",
    style: {
      color: '#991B1B'
    }
  }, /*#__PURE__*/React.createElement(IconTrash, {
    className: "w-3.5 h-3.5"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "px-3 py-1"
  }, cat.items.map(item => /*#__PURE__*/React.createElement("div", {
    key: item.id,
    className: "py-2 flex items-center gap-2 border-b last:border-0",
    style: {
      borderColor: '#F5EDDC'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-1 h-4 rounded-full flex-shrink-0",
    style: {
      background: cat.color
    }
  }), editingItem === item.id ? /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    defaultValue: item.name,
    onBlur: e => {
      renameItem(cat.id, item.id, e.target.value);
      setEditingItem(null);
    },
    onKeyDown: e => e.key === 'Enter' && e.target.blur(),
    className: "flex-1 px-2 py-1 rounded text-sm border",
    style: {
      borderColor: '#E8DDC8'
    }
  }) : /*#__PURE__*/React.createElement("span", {
    className: "flex-1 text-sm"
  }, item.name), /*#__PURE__*/React.createElement("button", {
    onClick: () => setEditingItem(item.id),
    className: "p-1 rounded hover:bg-amber-50",
    style: {
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconPencil, {
    className: "w-3 h-3"
  })), /*#__PURE__*/React.createElement("button", {
    onClick: () => setConfirmDelete({
      type: 'item',
      catId: cat.id,
      id: item.id,
      name: item.name
    }),
    className: "p-1 rounded hover:bg-red-50",
    style: {
      color: '#991B1B'
    }
  }, /*#__PURE__*/React.createElement(IconTrash, {
    className: "w-3 h-3"
  })))), addingItemTo === cat.id ? /*#__PURE__*/React.createElement("div", {
    className: "py-2 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("input", {
    autoFocus: true,
    value: newItemName,
    onChange: e => setNewItemName(e.target.value),
    placeholder: "Nome do item",
    onKeyDown: e => {
      if (e.key === 'Enter') addItem(cat.id, newItemName);
      if (e.key === 'Escape') {
        setAddingItemTo(null);
        setNewItemName('');
      }
    },
    className: "flex-1 px-2 py-1.5 rounded text-sm border",
    style: {
      borderColor: '#E8DDC8'
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => addItem(cat.id, newItemName),
    className: "p-1.5 rounded",
    style: {
      background: '#0A4D43',
      color: '#F5E6C8'
    }
  }, /*#__PURE__*/React.createElement(IconCheck, {
    className: "w-3.5 h-3.5"
  })), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setAddingItemTo(null);
      setNewItemName('');
    },
    className: "p-1.5 rounded",
    style: {
      background: '#F0E7D4',
      color: '#6B5D4F'
    }
  }, /*#__PURE__*/React.createElement(IconX, {
    className: "w-3.5 h-3.5"
  }))) : /*#__PURE__*/React.createElement("div", {
    className: "py-2 flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setAddingItemTo(cat.id),
    className: "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded transition-colors",
    style: {
      color: '#0A4D43'
    }
  }, /*#__PURE__*/React.createElement(IconPlus, {
    className: "w-3 h-3"
  }), " Adicionar item"), SUGGESTIONS[cat.name] && /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowSuggestions(showSuggestions === cat.id ? null : cat.id),
    className: "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded transition-colors",
    style: {
      color: '#B8763E'
    }
  }, /*#__PURE__*/React.createElement(IconSparkles, {
    className: "w-3 h-3"
  }), " Sugest\xF5es")), showSuggestions === cat.id && SUGGESTIONS[cat.name] && /*#__PURE__*/React.createElement("div", {
    className: "pb-3 flex flex-wrap gap-1.5"
  }, SUGGESTIONS[cat.name].filter(s => !cat.items.some(it => it.name.toLowerCase() === s.toLowerCase())).map(s => /*#__PURE__*/React.createElement("button", {
    key: s,
    onClick: () => addItem(cat.id, s),
    className: "text-xs px-2.5 py-1 rounded-full transition-colors",
    style: {
      background: '#F0E7D4',
      color: '#6B5D4F',
      border: '1px solid #E8DDC8'
    }
  }, "+ ", s)))))))), confirmDelete && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-end md:items-center justify-center p-4",
    style: {
      background: 'rgba(31, 26, 20, 0.5)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-sm rounded-2xl p-5 slide-up",
    style: {
      background: '#FFFDF8'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-full flex items-center justify-center mb-3",
    style: {
      background: '#FEF2F2'
    }
  }, /*#__PURE__*/React.createElement(IconWarn, {
    className: "w-6 h-6",
    style: {
      color: '#991B1B'
    }
  })), /*#__PURE__*/React.createElement("h3", {
    className: "display text-lg font-semibold mb-1"
  }, "Confirmar exclus\xE3o"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm mb-4",
    style: {
      color: '#6B5D4F'
    }
  }, "Excluir ", /*#__PURE__*/React.createElement("strong", null, confirmDelete.name), "?", confirmDelete.type === 'cat' && ' Todos os itens dessa categoria também serão removidos. Os valores históricos já lançados continuarão registrados no backup.'), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setConfirmDelete(null),
    className: "flex-1 py-2.5 rounded-xl text-sm font-medium",
    style: {
      background: '#F0E7D4',
      color: '#1F1A14'
    }
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      if (confirmDelete.type === 'cat') deleteCategory(confirmDelete.id);else deleteItem(confirmDelete.catId, confirmDelete.id);
    },
    className: "flex-1 py-2.5 rounded-xl text-sm font-medium",
    style: {
      background: '#991B1B',
      color: '#FFF'
    }
  }, "Excluir")))));
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTES UTILITÁRIOS
// ─────────────────────────────────────────────────────────────────────────────

function Card(_ref13) {
  let children = _ref13.children;
  return /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl p-4 md:p-5",
    style: {
      background: '#FFFDF8',
      border: '1px solid #E8DDC8'
    }
  }, children);
}
function CardHeader(_ref14) {
  let title = _ref14.title,
    subtitle = _ref14.subtitle,
    children = _ref14.children;
  return /*#__PURE__*/React.createElement("div", {
    className: "flex items-start justify-between gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "display text-lg font-semibold leading-tight",
    style: {
      color: '#1F1A14'
    }
  }, title), subtitle && /*#__PURE__*/React.createElement("p", {
    className: "text-xs mt-0.5",
    style: {
      color: '#8A7B66'
    }
  }, subtitle)), children);
}
function EmptyHint(_ref15) {
  let text = _ref15.text;
  return /*#__PURE__*/React.createElement("div", {
    className: "py-10 text-center text-sm",
    style: {
      color: '#8A7B66'
    }
  }, text);
}
function computeStats(data, monthKey_) {
  const _parseMonthKey3 = parseMonthKey(monthKey_),
    year = _parseMonthKey3.year,
    month = _parseMonthKey3.month;
  const prevDate = new Date(year, month - 1, 1);
  const prevKey = monthKey(prevDate.getFullYear(), prevDate.getMonth());
  const compute = mk => {
    const e = data.entries[mk] || {};
    let income = 0,
      expense = 0;
    data.categories.forEach(c => {
      c.items.forEach(it => {
        const v = e[it.id] || 0;
        if (c.type === 'income') income += v;else expense += v;
      });
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  };
  const cur = compute(monthKey_);
  const prev = compute(prevKey);
  return {
    income: cur.income,
    expense: cur.expense,
    balance: cur.balance,
    prevIncome: prev.income,
    prevExpense: prev.expense,
    prevBalance: prev.balance
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MOUNT
// ─────────────────────────────────────────────────────────────────────────────

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(/*#__PURE__*/React.createElement(App, null));
// ============================================================
// HScope 配置管理原型 - 共享数据层
// 对应三张表：全量器件表 / 配置定义表 / 配置-器件矩阵(稀疏)
// ============================================================

// ---------- 全量器件表（mock）----------
// 对应真实项目的"全量器件大表",本原型用 ~30 个器件覆盖多种类别
// alternativeCodes: 归一化场景 — 该位号同封装兼容的其他编码
const COMPONENTS = [
  { id: 'U1',  name: '电源管理芯片', code: 'TPS53667',     category: '电源',   power: 4.5, maxTemp: 125, thermalR: 1.8,  x: 40,  y: 40,  w: 90,  h: 50 },
  { id: 'U2',  name: '主 CPU',      code: 'INTEL-8380',    category: '处理器', power: 270, maxTemp: 92,  thermalR: 0.08, x: 190, y: 60,  w: 130, h: 130,
    alternativeCodes: [
      { code: 'INTEL-6330', power: 185, maxTemp: 85, thermalR: 0.09, description: '低功耗替代 · Ice Lake' },
      { code: 'INTEL-5318Y',power: 165, maxTemp: 85, thermalR: 0.10, description: '成本优化版' },
    ]
  },
  { id: 'U3',  name: 'FPGA',        code: 'XCKU15P',       category: '处理器', power: 45,  maxTemp: 100, thermalR: 0.4,  x: 360, y: 70,  w: 100, h: 100 },
  { id: 'U4',  name: '算力芯片-1',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 520, y: 40,  w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U5',  name: '算力芯片-2',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 520, y: 130, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U6',  name: '算力芯片-3',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 520, y: 220, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U7',  name: '算力芯片-4',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 520, y: 310, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U8',  name: '算力芯片-5',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 620, y: 40,  w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U9',  name: '算力芯片-6',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 620, y: 130, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U10', name: '算力芯片-7',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 620, y: 220, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U11', name: '算力芯片-8',  code: 'NVIDIA-H100',   category: '算力',   power: 700, maxTemp: 85,  thermalR: 0.05, x: 620, y: 310, w: 80,  h: 80,
    alternativeCodes: [{ code: 'NVIDIA-A100', power: 400, maxTemp: 90, thermalR: 0.07, description: '上一代 · 功耗更低' }] },
  { id: 'U12', name: 'DDR 内存-1',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 220, y: 210, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U13', name: 'DDR 内存-2',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 270, y: 210, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U14', name: 'DDR 内存-3',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 320, y: 210, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U15', name: 'DDR 内存-4',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 220, y: 300, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U16', name: 'DDR 内存-5',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 270, y: 300, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U17', name: 'DDR 内存-6',  code: 'HMAA8GR7AJR4N', category: '内存',   power: 6,   maxTemp: 95,  thermalR: 2.5,  x: 320, y: 300, w: 40,  h: 80,
    alternativeCodes: [{ code: 'SAMSUNG-M393', power: 5.5, maxTemp: 95, thermalR: 2.6, description: '同容量 · 替代型号' }] },
  { id: 'U18', name: '网络交换芯片', code: 'BCM56780',      category: '网络',   power: 55,  maxTemp: 105, thermalR: 0.6,  x: 40,  y: 220, w: 75,  h: 75 },
  { id: 'U19', name: 'PHY 芯片',    code: 'MARVELL-88E',   category: '网络',   power: 3.2, maxTemp: 110, thermalR: 3.0,  x: 40,  y: 310, w: 50,  h: 50 },
  { id: 'U20', name: 'BMC',         code: 'AST2600',       category: '管理',   power: 5.5, maxTemp: 105, thermalR: 2.2,  x: 140, y: 340, w: 55,  h: 55 },
  { id: 'U21', name: 'Flash',       code: 'MT25QU',        category: '存储',   power: 0.8, maxTemp: 85,  thermalR: 5.0,  x: 210, y: 400, w: 40,  h: 30 },
  { id: 'U22', name: 'EEPROM',      code: 'AT24C',         category: '存储',   power: 0.2, maxTemp: 85,  thermalR: 8.0,  x: 260, y: 400, w: 35,  h: 30 },
  { id: 'U23', name: 'VRM-1',       code: 'TPS5432',       category: '电源',   power: 12,  maxTemp: 110, thermalR: 1.2,  x: 40,  y: 110, w: 70,  h: 40 },
  { id: 'U24', name: 'VRM-2',       code: 'TPS5432',       category: '电源',   power: 12,  maxTemp: 110, thermalR: 1.2,  x: 40,  y: 160, w: 70,  h: 40 },
  { id: 'U25', name: '时钟芯片',    code: 'SI5395',        category: '时钟',   power: 2.8, maxTemp: 95,  thermalR: 3.5,  x: 380, y: 400, w: 50,  h: 35 },
];

// ---------- 初始配置定义 ----------
const INITIAL_CONFIGS = [
  { id: 'default',   name: '默认（满配）',    description: '兜底状态,所有器件均上件',      locked: true },
  { id: 'cfg_high',  name: '高配 · 8 算力',   description: '8 颗 H100 全上件,满配算力版本' },
  { id: 'cfg_low',   name: '低配 · 4 算力',   description: '只上 4 颗 H100,CPU 降为低功耗编码' },
  { id: 'cfg_alt',   name: '归一化 · 替代编码版', description: '部分位号使用替代编码,同封装但热参数不同' },
  { id: 'cfg_min',   name: '最小出厂',        description: '仅管理/调试功能,不上算力' },
];

// ---------- 初始稀疏矩阵 ----------
// 格子字段:status (placed/unplaced) + selectedCode (可选,编码覆盖)
const INITIAL_MATRIX = {
  // 默认配置也添加少量"不上件"示例，方便展示标签样式
  default: {
    U23: { status: 'unplaced' }, // VRM-1 不上件示例
    U24: { status: 'unplaced' }, // VRM-2 不上件示例
    U25: { status: 'unplaced' }, // 时钟芯片 不上件示例
  },
  cfg_high: {},
  cfg_low: {
    U8:  { status: 'unplaced' },
    U9:  { status: 'unplaced' },
    U10: { status: 'unplaced' },
    U11: { status: 'unplaced' },
    // 归一化:CPU 换成低功耗版,配合低算力场景
    U2:  { status: 'placed', selectedCode: 'INTEL-6330' },
  },
  cfg_alt: {
    // 展示归一化场景:同一块板,部分位号用替代编码
    U2:  { status: 'placed', selectedCode: 'INTEL-5318Y' },
    U4:  { status: 'placed', selectedCode: 'NVIDIA-A100' },
    U5:  { status: 'placed', selectedCode: 'NVIDIA-A100' },
    U6:  { status: 'placed', selectedCode: 'NVIDIA-A100' },
    U7:  { status: 'placed', selectedCode: 'NVIDIA-A100' },
    U12: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
    U13: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
    U14: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
    U15: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
    U16: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
    U17: { status: 'placed', selectedCode: 'SAMSUNG-M393' },
  },
  cfg_min: {
    U4: { status: 'unplaced' }, U5: { status: 'unplaced' },
    U6: { status: 'unplaced' }, U7: { status: 'unplaced' },
    U8: { status: 'unplaced' }, U9: { status: 'unplaced' },
    U10:{ status: 'unplaced' }, U11:{ status: 'unplaced' },
    U15:{ status: 'unplaced' }, U16:{ status: 'unplaced' }, U17:{ status: 'unplaced' },
  },
};

// ---------- 运行时状态(localStorage 持久化) ----------
const LS_KEY = 'hscope_prototype_v1';
let configurations = JSON.parse(JSON.stringify(INITIAL_CONFIGS));
let matrix = JSON.parse(JSON.stringify(INITIAL_MATRIX));

(function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (saved && saved.configurations && saved.matrix) {
      configurations = saved.configurations;
      matrix = saved.matrix;
    }
  } catch (e) { /* ignore */ }
})();

function persist() {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ configurations, matrix })); } catch (e) {}
}

function resetAll() {
  configurations = JSON.parse(JSON.stringify(INITIAL_CONFIGS));
  matrix = JSON.parse(JSON.stringify(INITIAL_MATRIX));
  persist(); notify();
}

// ============================================================
// 核心查询 / 写入
// ============================================================

function getStatus(configId, compId) {
  if (configId === 'default') return 'placed';
  const cell = matrix[configId] && matrix[configId][compId];
  return cell ? cell.status : 'placed';
}

function setStatus(configId, compId, status) {
  if (configId === 'default') return;
  const cell = (matrix[configId] || {})[compId] || {};
  if (status === 'placed') {
    // 回到 placed:如果没有 selectedCode 就删掉整个格子,保持稀疏
    if (!cell.selectedCode) {
      if (matrix[configId]) {
        delete matrix[configId][compId];
        if (Object.keys(matrix[configId]).length === 0) delete matrix[configId];
      }
    } else {
      if (!matrix[configId]) matrix[configId] = {};
      matrix[configId][compId] = { ...cell, status: 'placed' };
    }
  } else {
    if (!matrix[configId]) matrix[configId] = {};
    matrix[configId][compId] = { ...cell, status: 'unplaced' };
  }
  persist(); notify();
}

function toggleStatus(configId, compId) {
  const now = getStatus(configId, compId);
  setStatus(configId, compId, now === 'placed' ? 'unplaced' : 'placed');
}

// 编码覆盖:设/清除 selectedCode
function setCodeOverride(configId, compId, code) {
  if (configId === 'default') return;
  if (!matrix[configId]) matrix[configId] = {};
  const cell = matrix[configId][compId] || { status: 'placed' };
  matrix[configId][compId] = { ...cell, selectedCode: code };
  persist(); notify();
}
function clearCodeOverride(configId, compId) {
  if (configId === 'default') return;
  const cell = (matrix[configId] || {})[compId];
  if (!cell) return;
  // 如果 status 是 placed,清除编码后等同默认,整个格子可删
  if (cell.status === 'placed' || !cell.status) {
    delete matrix[configId][compId];
    if (Object.keys(matrix[configId]).length === 0) delete matrix[configId];
  } else {
    const { selectedCode, ...rest } = cell;
    matrix[configId][compId] = rest;
  }
  persist(); notify();
}

// 查询有效编码 / 有效参数(基于 selectedCode 覆盖)
function getEffectiveCode(configId, compId) {
  const base = COMPONENTS.find(c => c.id === compId);
  if (!base) return null;
  const cell = (matrix[configId] || {})[compId];
  return (cell && cell.selectedCode) || base.code;
}
function getEffectiveParams(configId, compId) {
  const base = COMPONENTS.find(c => c.id === compId);
  if (!base) return null;
  const cell = (matrix[configId] || {})[compId];
  if (cell && cell.selectedCode) {
    const alt = (base.alternativeCodes || []).find(a => a.code === cell.selectedCode);
    if (alt) return { power: alt.power, maxTemp: alt.maxTemp, thermalR: alt.thermalR };
  }
  return { power: base.power, maxTemp: base.maxTemp, thermalR: base.thermalR };
}

// 所有具备"可选编码清单"的位号 — 用于归一化概览
function getNormalizedComponents() {
  return COMPONENTS.filter(c => Array.isArray(c.alternativeCodes) && c.alternativeCodes.length > 0);
}

// 差异拆分:unplaced 和 codeOverride 两个列表
function getDiffUnplaced(configId) {
  if (configId === 'default') return [];
  const cfg = matrix[configId] || {};
  return Object.keys(cfg)
    .filter(id => cfg[id].status === 'unplaced')
    .map(id => {
      const base = COMPONENTS.find(c => c.id === id);
      return { ...base, status: 'unplaced' };
    });
}
function getDiffCodeOverrides(configId) {
  if (configId === 'default') return [];
  const cfg = matrix[configId] || {};
  return Object.keys(cfg)
    .filter(id => cfg[id].selectedCode && cfg[id].status !== 'unplaced')
    .map(id => {
      const base = COMPONENTS.find(c => c.id === id);
      const selectedCode = cfg[id].selectedCode;
      const alt = (base.alternativeCodes || []).find(a => a.code === selectedCode);
      return {
        ...base,
        selectedCode,
        effectiveParams: alt ? { power: alt.power, maxTemp: alt.maxTemp, thermalR: alt.thermalR }
                             : { power: base.power, maxTemp: base.maxTemp, thermalR: base.thermalR },
      };
    });
}

// 供消费者页:返回全量器件 + 当前配置下的有效状态/编码/参数
function getComponentsForConfig(configId) {
  return COMPONENTS.map(c => {
    const status = getStatus(configId, c.id);
    const effectiveCode = getEffectiveCode(configId, c.id);
    const effectiveParams = getEffectiveParams(configId, c.id);
    const isNormalized = Array.isArray(c.alternativeCodes) && c.alternativeCodes.length > 0;
    const isOverridden = effectiveCode !== c.code;
    return { ...c, status, effectiveCode, effectiveParams, isNormalized, isOverridden };
  });
}

function countDiff(configId) {
  if (configId === 'default') return 0;
  return Object.keys(matrix[configId] || {}).length;
}

// ============================================================
// 配置 CRUD
// ============================================================

function createConfig({ name, description = '', baseConfigId = 'default' }) {
  const id = 'cfg_' + Date.now().toString(36);
  configurations.push({ id, name, description });
  if (baseConfigId !== 'default' && matrix[baseConfigId]) {
    matrix[id] = JSON.parse(JSON.stringify(matrix[baseConfigId]));
  }
  persist(); notify();
  return id;
}

function deleteConfig(id) {
  if (id === 'default') return;
  const idx = configurations.findIndex(c => c.id === id);
  if (idx >= 0) configurations.splice(idx, 1);
  delete matrix[id];
  persist(); notify();
}

function updateConfig(id, patch) {
  if (id === 'default') return;
  const cfg = configurations.find(c => c.id === id);
  if (cfg) Object.assign(cfg, patch);
  persist(); notify();
}

// ============================================================
// 发布订阅
// ============================================================
const listeners = new Set();
function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function notify() { listeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }

// ============================================================
// 对外
// ============================================================
window.Store = {
  get components() { return COMPONENTS; },
  get configurations() { return configurations; },
  get matrix() { return matrix; },
  getStatus, setStatus, toggleStatus,
  setCodeOverride, clearCodeOverride,
  getEffectiveCode, getEffectiveParams, getNormalizedComponents,
  getDiffUnplaced, getDiffCodeOverrides,
  getComponentsForConfig, countDiff,
  createConfig, deleteConfig, updateConfig,
  subscribe, resetAll,
};

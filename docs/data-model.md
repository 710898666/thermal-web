# 数据模型详细说明

## 三张核心表

### 1. 全量器件表（已存在，不改）

```
components: [
  {
    id: "U1",              // 位号，主键，一一对应 glb 里的器件
    name: "电源管理芯片",
    code: "TPS53667",      // 默认主编码
    power: 4.5,            // 默认热参数
    maxTemp: 125,
    thermalR: 1.8,
    // 几何信息（来自 glb）
    x, y, w, h, ...
  },
  ...
]
```

### 2. 配置定义表（新增）

```
configurations: [
  {
    id: "default",         // 特殊 ID，代表兜底的满配
    name: "默认（满配）",
    description: "...",
    locked: true,          // 不可删不可改
    createdBy: "user_id",  // 未来扩展
    createdAt: "..."
  },
  {
    id: "cfg_xxx",
    name: "高配-全算力版",
    description: "..."
  }
]
```

### 3. 配置-器件矩阵（新增，稀疏）

```
matrix: {
  // 默认配置永远不出现在此表里
  // "default": {} — 不存在
  
  "cfg_high": {},          // 和满配一致，不存任何记录
  
  "cfg_low": {
    "U4": { status: "unplaced" },
    "U6": { status: "unplaced" },
    "U8": { status: "unplaced" },
    "U10": { status: "unplaced" }
  },
  
  "cfg_normalized": {
    "U2": {
      status: "placed",
      selectedCode: "INTEL-6330",    // 覆盖默认编码
      paramOverride: {                // 该编码下的参数（从编码清单取）
        power: 185,
        maxTemp: 85,
        thermalR: 0.09
      }
    }
  }
}
```

对应数据库表结构：

```sql
CREATE TABLE board_configurations (
  id            VARCHAR(32) PRIMARY KEY,
  board_id      VARCHAR(32) NOT NULL,
  name          VARCHAR(128) NOT NULL,
  description   TEXT,
  is_locked     BOOLEAN DEFAULT FALSE,
  created_by    VARCHAR(32),
  created_at    TIMESTAMP,
  updated_at    TIMESTAMP,
  INDEX idx_board (board_id)
);

CREATE TABLE config_component_matrix (
  config_id       VARCHAR(32) NOT NULL,
  component_id    VARCHAR(32) NOT NULL,          -- 位号，如 U4
  status          ENUM('placed', 'unplaced'),
  selected_code   VARCHAR(64),                    -- NULL = 使用默认
  PRIMARY KEY (config_id, component_id),
  INDEX idx_config (config_id)
);
```

注意：
- 默认配置 `default` 不在数据库里创建行，仅作为逻辑兜底
- `config_component_matrix` 是稀疏表，只存差异

## 核心查询逻辑

### 读取一个位号在某配置下的状态

```js
function getStatus(configId, compId) {
  if (configId === 'default') return 'placed';
  const cfg = matrix[configId];
  if (cfg && cfg[compId]) return cfg[compId].status;
  return 'placed';  // 默认回退
}
```

### 读取一个位号在某配置下的参数

```js
function getComponentInConfig(configId, compId) {
  const base = componentsById[compId];
  const cell = matrix[configId]?.[compId];
  
  if (!cell || cell.status === 'placed') {
    return {
      ...base,
      effectiveCode: cell?.selectedCode || base.code,
      effectiveParams: cell?.paramOverride || { power: base.power, maxTemp: base.maxTemp, thermalR: base.thermalR }
    };
  }
  
  return { ...base, status: 'unplaced' };  // unplaced 器件参数不返回
}
```

### 写入一个格子

```js
function setStatus(configId, compId, status) {
  if (configId === 'default') throw new Error('默认配置不可修改');
  
  if (status === 'placed' && !hasCodeOverride(configId, compId)) {
    // 恢复默认 + 无编码覆盖 = 从表里删除，保持稀疏
    delete matrix[configId]?.[compId];
    if (Object.keys(matrix[configId] || {}).length === 0) delete matrix[configId];
  } else {
    if (!matrix[configId]) matrix[configId] = {};
    matrix[configId][compId] = { ...matrix[configId][compId], status };
  }
}
```

## 派生表如何消费

热设计说明书 / 结构要素说明书 / 3D 视图，都通过同一个查询接口消费：

```js
// 获取某配置下需要展示的器件列表
function getComponentsForConfig(configId, { includeUnplaced = true } = {}) {
  return components
    .map(c => {
      const cell = matrix[configId]?.[c.id];
      return {
        ...c,
        status: cell?.status || 'placed',
        effectiveCode: cell?.selectedCode || c.code,
        effectiveParams: cell?.paramOverride || { power: c.power, maxTemp: c.maxTemp, thermalR: c.thermalR }
      };
    })
    .filter(c => includeUnplaced || c.status === 'placed');
}
```

## 归一化多编码扩展

全量器件表需要扩展"可选编码清单"：

```
components: [
  {
    id: "U2",
    name: "CPU",
    code: "INTEL-8380",       // 默认主编码
    power: 270, maxTemp: 92, thermalR: 0.08,
    
    // 新增：可选编码清单
    alternativeCodes: [
      {
        code: "INTEL-6330",
        power: 185, maxTemp: 85, thermalR: 0.09,
        description: "低功耗替代"
      }
    ]
  }
]
```

在配置管理页允许为某位号选择一个"可选编码"，保存到矩阵的 `selectedCode` 字段。

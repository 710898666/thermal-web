# HScope 单板配置管理原型

为 HScope 平台设计的"多配置 BOM" 能力原型，解决一块 PCB 对应多个出厂配置场景（高配/低配/归一化版本）的设计意图传递问题。

## 快速开始

```bash
# 直接打开 v0 原型
open prototype-v0.html

# 或启动本地 server
python3 -m http.server 8000
# 浏览器访问 http://localhost:8000/prototype-v0.html
```

## 目录结构

```
.
├── CLAUDE.md              # 项目上下文（Claude Code 自动读取）
├── README.md              # 本文件
├── prototype-v0.html      # v0 版本：单文件原型（已知有职责错位问题，见 CLAUDE.md §6.2）
├── docs/
│   ├── data-model.md      # 数据模型详细说明
│   ├── interaction.md     # 交互设计说明
│   └── decisions.md       # 关键决策记录（ADR）
└── src/                   # v1 拆分后的代码（待开发）
    ├── board-config.html  # 单板配置管理页（生产者）
    ├── thermal-book.html  # 热设计说明书（消费者）
    └── js/
        ├── store.js       # 共享数据层
        └── components/    # 共享组件
```

## 当前状态

- [x] v0 原型验证数据模型可行性
- [ ] P0: 按生产者/消费者分离，拆分页面
- [ ] P1: 归一化多编码（需求 2）
- [ ] P2: 对接后端 API
- [ ] P3: 推广到结构说明书、3D 视图等消费端

详见 `CLAUDE.md` §6。

## 核心设计原则

1. **不动 glb 和全量器件表** —— 架构铁律
2. **配置独立建层** —— 在全量器件表之上加"配置定义表 + 配置-器件矩阵"
3. **稀疏存储** —— 矩阵只存差异，默认回退到"上件"
4. **生产者/消费者分离** —— 配置在一处编辑，在各处消费

## 开发

使用 Claude Code 辅助开发：

```bash
# 在项目根目录启动
claude
```

Claude 启动时会自动读取 `CLAUDE.md` 作为项目上下文。

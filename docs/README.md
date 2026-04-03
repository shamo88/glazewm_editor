# GlazeWM Configurator

一款专为 GlazeWM 设计的可视化配置工具，采用功能导向的交互理念。

## 功能特性

- **功能导向编辑** - 每个配置项都有清晰的功能说明和最佳实践建议
- **实时预览** - YAML 实时预览，所见即所得
- **快捷键录制** - 直观的键盘快捷键录制组件
- **窗口规则构建器** - 图形化的窗口匹配条件编辑器
- **一键重载** - 配置修改后直接重载 GlazeWM

## 技术栈

- **Wails v2** - Go + WebView2 原生应用框架
- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式方案
- **Zustand** - 状态管理

## 项目结构

```
glazewm-configurator/
├── frontend/          # 前端源码
│   └── src/
│       ├── components/   # React 组件
│       ├── store/        # Zustand 状态
│       └── types/        # TypeScript 类型
├── backend/           # 后端源码 (Go)
│   ├── config/        # 配置解析
│   └── process/       # GlazeWM 进程管理
└── docs/              # 设计文档
```

## 开发环境

### 前置要求

- Go 1.21+
- Node.js 18+
- npm 10+
- Wails CLI

### 安装依赖

```bash
# 安装 Wails CLI
go install github.com/wailsapp/wails/v2/cmd/wails@latest

# 安装前端依赖
cd frontend && npm install

# 返回项目根目录
cd ..
```

### 开发模式

```bash
wails dev
```

### 生产构建

```bash
wails build
```

## 文档

- [设计文档](design.md)
- [技术文档](technical.md)

## License

MIT

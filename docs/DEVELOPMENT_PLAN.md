# GlazeWM Configurator - 完整开发计划

## 目录

- [项目概述](#项目概述)
- [Phase 1: 项目初始化](#phase-1-项目初始化)
- [Phase 2: 基础设施](#phase-2-基础设施)
- [Phase 3: 通用组件](#phase-3-通用组件)
- [Phase 4: 配置面板](#phase-4-配置面板)
- [Phase 5: 系统集成](#phase-5-系统集成)
- [Phase 6: 构建与部署](#phase-6-构建与部署)

---

## 项目概述

| 项目 | 说明 |
|------|------|
| 项目名称 | GlazeWM Configurator |
| 技术栈 | Wails v2 (Go 1.21+ + WebView2), React 18, TypeScript 5.x, Tailwind CSS 3.x, Zustand 4.x, Radix UI |
| 目标 | GlazeWM 窗口管理器的可视化配置工具 |

### 最终目录结构

```
glazewm-configurator/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── common/           # 通用组件
│       │   │   ├── Button.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── Toggle.tsx
│       │   │   ├── Select.tsx
│       │   │   ├── Slider.tsx
│       │   │   ├── ColorPicker.tsx
│       │   │   ├── KeybindingRecorder.tsx
│       │   │   └── ConfirmDialog.tsx
│       │   ├── config/           # 配置模块组件
│       │   │   ├── General/
│       │   │   │   └── GeneralPanel.tsx
│       │   │   ├── Gaps/
│       │   │   │   └── GapsPanel.tsx
│       │   │   ├── Effects/
│       │   │   │   └── EffectsPanel.tsx
│       │   │   ├── Workspaces/
│       │   │   │   ├── WorkspacesPanel.tsx
│       │   │   │   └── MonitorLayoutPreview.tsx
│       │   │   ├── Keybindings/
│       │   │   │   ├── KeybindingsPanel.tsx
│       │   │   │   └── BindingModesPanel.tsx
│       │   │   └── WindowRules/
│       │   │       ├── WindowRulesPanel.tsx
│       │   │       ├── RuleEditor.tsx
│       │   │       └── ConditionBuilder.tsx
│       │   └── layout/           # 布局组件
│       │       ├── Sidebar.tsx
│       │       ├── Header.tsx
│       │       ├── StatusBar.tsx
│       │       └── YamlPreview.tsx
│       ├── hooks/
│       │   └── useDebounce.ts
│       ├── store/
│       │   ├── configStore.ts    # 配置状态
│       │   ├── uiStore.ts       # UI 状态
│       │   ├── dialogStore.ts    # 对话框状态
│       │   └── editorStore.ts    # 编辑器临时状态
│       ├── types/
│       │   └── config.ts         # 配置类型定义
│       ├── utils/
│       │   └── validation.ts     # 校验工具
│       ├── App.tsx
│       └── main.tsx
├── backend/
│   ├── main.go
│   ├── config/
│   │   ├── reader.go
│   │   ├── writer.go
│   │   └── validator.go
│   └── process/
│       └── glazewm.go
└── docs/
```

---

## Phase 1: 项目初始化

### 1.1 项目脚手架

```bash
# 创建 Wails 项目 (使用 vanilla-ts 模板)
wails create -t vanilla-ts glazewm-configurator

# 或手动初始化
mkdir glazewm-configurator
cd glazewm-configurator
wails init
```

### 1.2 前端依赖安装

```bash
cd frontend

# 核心依赖
npm install react@^18.2.0 react-dom@^18.2.0
npm install react-router-dom@^6.20.0
npm install zustand@^4.4.7

# Radix UI 组件
npm install @radix-ui/react-toggle@^1.0.3
npm install @radix-ui/react-select@^2.0.0
npm install @radix-ui/react-dialog@^1.0.5
npm install @radix-ui/react-switch@^1.0.3
npm install @radix-ui/react-slider@^1.1.2
npm install @radix-ui/react-radio-group@^1.1.3

# 工具库
npm install clsx@^2.0.0
npm install yaml@^2.3.4

# 开发依赖
npm install -D typescript@^5.3.3
npm install -D @types/react@^18.2.45
npm install -D @types/react-dom@^18.2.18
npm install -D @vitejs/plugin-react@^4.2.1
npm install -D vite@^5.0.10
npm install -D tailwindcss@^3.3.6
npm install -D autoprefixer@^10.4.16
npm install -D postcss@^8.4.32
npm install -D eslint@^8.56.0
npm install -D prettier@^3.1.0
```

### 1.3 配置文件创建

| 文件 | 说明 |
|------|------|
| `frontend/tsconfig.json` | TypeScript 配置 |
| `frontend/vite.config.ts` | Vite 构建配置 |
| `frontend/tailwind.config.js` | Tailwind CSS 配置 |
| `frontend/postcss.config.js` | PostCSS 配置 |
| `frontend/.eslintrc.js` | ESLint 配置 |
| `frontend/.prettierrc.js` | Prettier 配置 |
| `backend/wails.json` | Wails 构建配置 |

### 1.4 验收标准

- [ ] `wails dev` 能正常启动
- [ ] 前端页面能正常访问
- [ ] 无 TypeScript 编译错误

---

## Phase 2: 基础设施

### 2.1 Zustand Store 设计

#### configStore.ts - 配置状态

```typescript
interface ConfigState {
  config: GlazeWMConfig | null;
  originalYaml: string;
  isDirty: boolean;

  setConfig: (config: GlazeWMConfig) => void;
  updateConfig: (path: string, value: any) => void;
  resetConfig: () => void;
  loadFromYaml: (yaml: string) => void;
}
```

#### uiStore.ts - UI 状态

```typescript
type PanelType = 'general' | 'gaps' | 'effects' | 'workspaces' | 'keybindings' | 'rules';

interface UIState {
  activePanel: PanelType;
  isPreviewOpen: boolean;
  isLoading: boolean;
  error: string | null;

  setActivePanel: (panel: PanelType) => void;
  togglePreview: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}
```

#### dialogStore.ts - 对话框状态

```typescript
interface DialogState {
  isImportOpen: boolean;
  isExportOpen: boolean;
  isConfirmOpen: boolean;
  confirmMessage: string;
  confirmCallback: (() => void) | null;

  openImport: () => void;
  closeImport: () => void;
  openExport: () => void;
  closeExport: () => void;
  openConfirm: (message: string, callback: () => void) => void;
  closeConfirm: () => void;
}
```

#### editorStore.ts - 编辑器临时状态

```typescript
interface EditorState {
  // 工作区编辑
  editingWorkspace: Workspace | null;
  workspaceDialogOpen: boolean;

  // 快捷键编辑
  editingKeybinding: Keybinding | null;
  keybindingDialogOpen: boolean;

  // 窗口规则编辑
  editingRule: WindowRule | null;
  ruleDialogOpen: boolean;

  // 快捷键冲突检测
  keybindingConflicts: string[];  // 冲突的 bindings

  // 表单验证错误
  validationErrors: Record<string, string>;

  // Actions
  setEditingWorkspace: (ws: Workspace | null) => void;
  setEditingKeybinding: (kb: Keybinding | null) => void;
  setEditingRule: (rule: WindowRule | null) => void;
  checkKeybindingConflict: (binding: string) => boolean;
  validateWorkspace: (ws: Workspace) => Record<string, string>;
}
```

### 2.2 类型定义 (types/config.ts)

```typescript
// 主配置结构
interface GlazeWMConfig {
  general: GeneralConfig;
  gaps: GapsConfig;
  window_effects: WindowEffectsConfig;
  workspaces: Workspace[];
  window_rules: WindowRule[];
  binding_modes: BindingMode[];
  keybindings: Keybinding[];
}

// 焦点行为配置
interface GeneralConfig {
  startup_commands: string[];
  shutdown_commands: string[];
  config_reload_commands: string[];
  focus_follows_cursor: boolean;
  toggle_workspace_on_refocus: boolean;
  cursor_jump: CursorJumpConfig;
  hide_method: 'cloak' | 'hide' | 'place_in_corner';
  show_all_in_taskbar: boolean;
}

interface CursorJumpConfig {
  enabled: boolean;
  trigger: 'monitor_focus' | 'window_focus';
}

// 间距配置
interface GapsConfig {
  scale_with_dpi: boolean;
  inner_gap: string;
  outer_gap: {
    top: string;
    right: string;
    bottom: string;
    left: string;
  };
}

// 窗口效果配置
interface WindowEffectsConfig {
  focused_window: WindowEffectSettings;
  other_windows: WindowEffectSettings;
}

interface WindowEffectSettings {
  border: { enabled: boolean; color: string };
  hide_title_bar: { enabled: boolean };
  corner_style: { enabled: boolean; style: 'square' | 'rounded' | 'small_rounded' };
  transparency: { enabled: boolean; opacity: string };
}

// 工作区配置
interface Workspace {
  name: string;
  display_name?: string;
  bind_to_monitor: number | 'auto';
}

// 窗口规则配置
interface WindowRule {
  id: string;
  commands: string[];
  match: WindowMatchCondition[];
}

interface WindowMatchCondition {
  window_process?: MatchCondition;
  window_title?: MatchCondition;
  window_class?: MatchCondition;
}

interface MatchCondition {
  equals?: string;
  regex?: string;
  not_equals?: string;
  not_regex?: string;
}

// 快捷键配置
interface BindingMode {
  name: string;
  bindings: Keybinding[];
}

interface Keybinding {
  commands: string[];
  bindings: string[];
}
```

### 2.3 校验工具 (utils/validation.ts)

| 校验函数 | 说明 |
|----------|------|
| `validateWorkspace(ws)` | 工作区名称唯一性校验 |
| `validateKeybinding(kb, existing)` | 快捷键冲突检测 |
| `validateRegex(pattern)` | 正则表达式语法校验 |
| `validateColor(hex)` | 颜色格式校验 (#RRGGBB) |
| `validateCommand(cmd)` | 命令格式校验 |

### 2.4 错误处理机制

| 错误类型 | 检测时机 | 处理方式 |
|----------|----------|----------|
| 快捷键冲突 | 实时 | 高亮冲突项，显示警告 |
| 工作区名称重复 | 实时 | 禁止保存，显示错误 |
| 无效正则表达式 | 实时 | 显示语法错误提示 |
| 颜色格式错误 | 实时 | 恢复为上次有效值 |
| 命令格式错误 | 保存时 | 阻止保存，定位到错误项 |
| GlazeWM 未运行 | 启动时 | 显示离线状态 |
| 配置文件不存在 | 启动时 | 引导创建或导入 |
| 配置文件格式错误 | 加载时 | 显示错误，提供修复建议 |

### 2.5 验收标准

- [ ] Zustand stores 能正常工作
- [ ] 类型定义完整，无类型错误
- [ ] 校验工具能正确检测各类错误

---

## Phase 3: 通用组件

### 3.1 P0 组件 (核心必需)

| 组件 | 文件 | 说明 |
|------|------|------|
| Button | common/Button.tsx | 基础按钮，支持 primary/danger/ghost 变体 |
| Input | common/Input.tsx | 文本输入框，支持 error 状态 |
| Toggle | common/Toggle.tsx | 开关组件，基于 Radix Switch |
| Select | common/Select.tsx | 下拉选择，基于 Radix Select |
| KeybindingRecorder | common/KeybindingRecorder.tsx | 快捷键录制器 |

### 3.2 P1 组件 (重要)

| 组件 | 文件 | 说明 |
|------|------|------|
| Slider | common/Slider.tsx | 滑动条，基于 Radix Slider |
| ColorPicker | common/ColorPicker.tsx | 颜色选择器，带预设颜色 |
| ConfirmDialog | common/ConfirmDialog.tsx | 确认对话框 |

### 3.3 组件详细规格

#### Button.tsx

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}
```

**样式规范：**
- primary: bg-[#5C82F5], hover:bg-[#4A6DE5]
- secondary: bg-[#404040], hover:bg-[#4A4A4A]
- danger: bg-[#F87171], hover:bg-[#EF4444]
- ghost: bg-transparent, hover:bg-[#404040]

#### Toggle.tsx

基于 Radix UI Switch 实现，样式：
- 开启: bg-[#5C82F5]
- 关闭: bg-[#404040]
- 过渡动画: 150ms ease-out

#### KeybindingRecorder.tsx

**功能：**
- 监听键盘事件，识别修饰键 (alt, ctrl, shift, meta) + 普通键
- 显示格式: `alt+shift+h` (小写修饰键 + 单个小写字母)
- 支持的修饰键: `alt`, `ctrl`, `shift`, `win/meta`
- 支持的特殊键: `escape`, `enter`, `space`, `tab`, `backspace`, 方向键

**状态：**
- default: 显示当前快捷键或 "点击录制"
- recording: 蓝色边框 + "录制中..." 闪烁
- disabled: 透明度 50%

### 3.4 验收标准

- [ ] 所有组件能正常渲染
- [ ] 支持 disabled 状态
- [ ] 支持键盘导航
- [ ] 样式符合设计规范

---

## Phase 4: 配置面板

### 4.1 布局组件

#### Header.tsx
- 项目标题: "GlazeWM Configurator"
- 右侧按钮: 重载配置、导入、导出、帮助
- 状态: 连接指示器

#### Sidebar.tsx
- 功能导航菜单 (6 项)
- 当前选中项高亮
- 图标 + 文字

#### StatusBar.tsx
- GlazeWM 连接状态
- 配置保存状态 (已保存 / 未保存 / 保存中)
- 版本信息

#### YamlPreview.tsx
- 可折叠面板
- 实时显示当前配置的 YAML
- 使用 JetBrains Mono 字体
- 300ms 去抖更新

### 4.2 GeneralPanel (焦点行为)

| 功能项 | 控件 | 默认值 |
|--------|------|--------|
| Focus Follows Cursor | Toggle | false |
| Toggle Workspace on Refocus | Toggle | false |
| Cursor Jump | Radio Group (monitor_focus / window_focus) | monitor_focus |
| Hide Method | Select (cloak / hide / place_in_corner) | cloak |
| Show All in Taskbar | Toggle | false |
| Startup Commands | List Editor | [] |
| Shutdown Commands | List Editor | [] |

**功能描述卡片格式：**
```
┌─────────────────────────────────────┐
│ [标签名称]                           │
│ ─────────────────────────────────── │
│ [功能描述文字]                        │
│                                     │
│ [控件]                              │
│                                     │
│ 💡 [帮助文本]                        │
│ ⚠️ [警告文本] (如有)                 │
└─────────────────────────────────────┘
```

### 4.3 GapsPanel (间距)

| 功能项 | 控件 | 默认值 |
|--------|------|--------|
| Scale with DPI | Toggle | true |
| Inner Gap | Slider (0-50px) + Number Input | 5px |
| Outer Gap Top | Slider (0-100px) + Number Input | 40px |
| Outer Gap Right | Slider (0-100px) + Number Input | 0px |
| Outer Gap Bottom | Slider (0-100px) + Number Input | 0px |
| Outer Gap Left | Slider (0-100px) + Number Input | 0px |

### 4.4 EffectsPanel (窗口效果)

**Focused Window / Other Windows 各包含：**

| 功能项 | 控件 | 默认值 |
|--------|------|--------|
| Border Enabled | Toggle | true |
| Border Color | ColorPicker | #5C82F5 |
| Transparency Enabled | Toggle | false |
| Transparency Opacity | Slider (0-100%) | 0% |
| Corner Style Enabled | Toggle | false |
| Corner Style | Select (square/rounded/small_rounded) | rounded |
| Hide Title Bar | Toggle | false |

### 4.5 WorkspacesPanel (工作区)

**工作区表格：**

| 字段 | 类型 | 说明 |
|------|------|------|
| name | string | 工作区标识，如 "1", "2" |
| display_name | string | 可读名称，如 "main", "code" |
| bind_to_monitor | number \| 'auto' | 绑定显示器 |

**功能：**
- 添加工作区 (按钮 → 弹出对话框)
- 编辑工作区 (行内编辑或对话框)
- 删除工作区 (ConfirmDialog 确认)
- 可视化显示器布局预览 (P2)

### 4.6 KeybindingsPanel (快捷键)

**快捷键表格：**

| 字段 | 类型 | 说明 |
|------|------|------|
| commands | string | 命令，如 "focus --direction left" |
| bindings | string[] | 快捷键列表，如 ["Alt+H"] |

**功能：**
- 添加快捷键 (按钮 → 弹出对话框)
- 编辑快捷键 (KeybindingRecorder 录制)
- 删除快捷键
- 命令自动补全 (P1)
- **Binding Modes 管理** (子面板，支持 resize 等模式)
- **快捷键冲突检测** (实时)

### 4.7 WindowRulesPanel (窗口规则)

**规则卡片列表：**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 规则唯一标识 |
| match | WindowMatchCondition[] | 匹配条件 |
| commands | string[] | 执行的命令 |

**条件匹配器 UI：**
```
┌──────────────────────────────────────────────────────────┐
│  匹配条件 (满足以下任意条件):                               │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ [进程名 ▼] [包含 ▼] [企业微信] [×]                   │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                          │
│  [+ 添加条件]                                            │
│                                                          │
│  执行操作:                                                │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ [move --workspace 1 ▼] [focus --workspace 1 ▼]  [+] │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

**匹配条件类型：**
- window_process - 进程名
- window_title - 窗口标题
- window_class - 窗口类名

**匹配方式：**
- equals - 精确匹配
- regex - 正则表达式
- not_equals - 不等于
- not_regex - 正则不匹配

**常用规则模板 (P2)：**
- "忽略任务栏窗口"
- "将浏览器移动到工作区 3"
- "将 IDE 窗口置顶"
- "忽略 Picture-in-Picture 窗口"

### 4.8 对话框组件

| 对话框 | 用途 |
|--------|------|
| ImportDialog | 导入 YAML 配置文件 |
| ExportDialog | 导出 YAML 配置文件 |
| ConfirmDialog | 删除确认等操作确认 |
| WorkspaceDialog | 添加/编辑工作区 |
| KeybindingDialog | 添加/编辑快捷键 |
| RuleEditorDialog | 添加/编辑窗口规则 |

### 4.9 验收标准

- [ ] 所有 6 个配置面板能正常切换
- [ ] 配置修改能实时反映到 YAML 预览
- [ ] 保存功能正常工作
- [ ] 重载功能正常工作
- [ ] 导入/导出功能正常

---

## Phase 5: 系统集成

### 5.1 Wails 后端绑定

| Go 方法 | 前端调用 | 说明 |
|---------|----------|------|
| `GetConfig() (string, error)` | `GetConfig()` | 读取配置文件 |
| `SaveConfig(content string) error` | `SaveConfig(content)` | 保存配置文件 |
| `ReloadGlazeWM() error` | `ReloadGlazeWM()` | 重载 GlazeWM |
| `IsGlazeWMRunning() bool` | `IsGlazeWMRunning()` | 检测运行状态 |
| `WatchConfig()` | - (内部调用) | 监听配置变化 |

### 5.2 GlazeWM 进程检测 (backend/process/glazewm.go)

```go
func IsGlazeWMRunning() bool {
    // Windows: 遍历进程列表，检查 glazewm.exe
}

func ReloadConfig() error {
    // 通过窗口消息或命令行通知 GlazeWM 重载
    // 方式1: wm-reload-config 命令
    // 方式2: FindWindow + SendMessage
}
```

### 5.3 配置文件监听 (backend/config/watcher.go)

```go
func WatchConfig(path string, callback func()) {
    // 使用 fsnotify 监听配置变化
    // 变化时通知前端刷新
}
```

### 5.4 性能优化

| 优化项 | 实现方式 |
|--------|----------|
| React.memo | 对纯展示组件使用，避免重渲染 |
| 虚拟列表 | 工作区/窗口规则 > 20 项时启用 |
| React.lazy | 面板组件延迟加载 |
| 去抖 | YAML 预览更新 300ms 去抖 |
| 增量解析 | 只重解析变更部分 (P2) |
| 异步 IO | 配置文件读写异步操作 (P2) |

### 5.5 验收标准

- [ ] 能正确读取 GlazeWM 配置文件
- [ ] 能保存配置到文件
- [ ] 重载功能生效
- [ ] 配置文件变化能自动通知前端
- [ ] 性能优化措施生效

---

## Phase 6: 构建与部署

### 6.1 构建配置

**wails.json:**
```json
{
  "name": "glazewm-configurator",
  "outputfilename": "GlazeWM Configurator",
  "frontend:install": "npm install",
  "frontend:build": "npm run build",
  "frontend:dev": "npm run dev",
  "author": {
    "name": "Your Name",
    "email": "your@email.com"
  }
}
```

### 6.2 构建命令

```bash
# 开发模式
wails dev

# 生产构建
wails build
```

### 6.3 Windows 安装包 (NSIS)

```nsis
!include "MUI2.nsh"

Name "GlazeWM Configurator"
OutFile "GlazeWM-Configurator-Setup.exe"
InstallDir "$PROGRAMFILES64\GlazeWM Configurator"

Section "Install"
  File "build\bin\GlazeWM Configurator.exe"
SectionEnd
```

### 6.4 验收标准

- [ ] `wails build` 成功生成 .exe
- [ ] 生成的程序能独立运行
- [ ] 安装包能正常安装

---

## 开发优先级汇总

### P0 - 核心功能 (必须实现)

| 模块 | 任务 |
|------|------|
| 项目初始化 | Wails 项目搭建、目录结构、依赖安装 |
| 基础设施 | Stores、类型定义、校验工具 |
| 通用组件 | Button, Input, Toggle, Select, KeybindingRecorder |
| GeneralPanel | 焦点行为模块 |
| GapsPanel | 间距模块 |
| YAML 预览 | 实时预览功能 |
| 保存/重载 | 配置持久化 |
| 基础布局 | Sidebar, Header, StatusBar |

### P1 - 重要功能 (应该实现)

| 模块 | 任务 |
|------|------|
| EffectsPanel | 窗口效果模块 |
| WorkspacesPanel | 工作区模块 |
| KeybindingsPanel | 快捷键模块 |
| WindowRulesPanel | 窗口规则模块 |
| ColorPicker | 颜色选择器 |
| Slider | 滑动条组件 |
| Import/Export | 导入导出功能 |
| Binding Modes | 绑定模式管理 |
| 快捷键冲突检测 | 实时冲突检测 |

### P2 - 增强功能 (可选实现)

| 模块 | 任务 |
|------|------|
| 虚拟列表 | 大列表性能优化 |
| 显示器布局预览 | 工作区图形化预览 |
| 规则模板库 | 预设规则模板 |
| 性能优化 | React.memo, 延迟加载 |
| 增量解析 | 配置增量更新 |
| 异步 IO | 异步文件操作 |

---

## 开发阶段时间预估

| 阶段 | 任务 | 优先级 |
|------|------|--------|
| **Phase 1** | 项目初始化 | P0 |
| **Phase 2** | 基础设施 | P0 |
| **Phase 3** | 通用组件 | P0 |
| **Phase 4** | 配置面板 (General + Gaps) | P0 |
| **Phase 4** | 配置面板 (Effects + Workspaces) | P1 |
| **Phase 4** | 配置面板 (Keybindings + WindowRules) | P1 |
| **Phase 5** | 系统集成 | P0 |
| **Phase 6** | 构建部署 | P0 |

---

## 里程碑

| 里程碑 | 完成标准 |
|--------|----------|
| M1 - 基础框架 | 项目能运行，布局组件正常，General + Gaps 面板可用 |
| M2 - 核心功能 | 所有配置面板可用，保存/重载正常 |
| M3 - 完整功能 | 导入导出、冲突检测、Binding Modes 正常 |
| M4 - 发布 | 构建成功，安装包可用 |

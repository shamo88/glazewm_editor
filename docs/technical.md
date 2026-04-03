# GlazeWM Configurator - 技术文档

## 1. 技术栈概述

### 1.1 核心技术

| 层级 | 技术选型 | 版本 | 说明 |
|------|----------|------|------|
| 桌面运行时 | Wails | v2.x | Go + WebView2 原生应用框架 |
| 后端 | Go | 1.21+ | 配置文件读写、进程管理、系统集成 |
| 前端框架 | React | 18.x | 组件化 UI 开发 |
| 语言 | TypeScript | 5.x | 类型安全的前端开发 |
| 状态管理 | Zustand | 4.x | 轻量级状态管理 |
| 样式方案 | Tailwind CSS | 3.x | 原子化 CSS |
| UI 组件 | Radix UI | 1.x | 无样式、可访问的组件库 |
| 构建工具 | Vite | 5.x | 快速前端构建 |
| 包管理 | npm | 10.x | 前端依赖管理 |

### 1.2 项目结构

```
glazewm-configurator/
├── frontend/                    # 前端项目
│   ├── src/
│   │   ├── components/          # React 组件
│   │   │   ├── common/           # 通用组件 (Button, Input, Toggle...)
│   │   │   ├── config/          # 配置相关组件
│   │   │   │   ├── General/     # 焦点行为模块
│   │   │   │   ├── Gaps/        # 间距模块
│   │   │   │   ├── Effects/      # 窗口效果模块
│   │   │   │   ├── Workspaces/  # 工作区模块
│   │   │   │   ├── Keybindings/ # 快捷键模块
│   │   │   │   └── WindowRules/ # 窗口规则模块
│   │   │   └── layout/          # 布局组件
│   │   ├── hooks/               # 自定义 Hooks
│   │   ├── store/               # Zustand Store
│   │   ├── types/               # TypeScript 类型定义
│   │   ├── utils/               # 工具函数
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/                     # 后端项目 (Wails Go)
│   ├── main.go                   # Wails 主入口
│   ├── config/                  # 配置管理
│   │   ├── reader.go            # 读取配置
│   │   ├── writer.go             # 写入配置
│   │   └── validator.go          # 配置校验
│   ├── process/                 # 进程管理
│   │   └── glazewm.go            # GlazeWM 进程控制
│   └── wails.json
├── docs/                        # 文档
├── README.md
└── Makefile                     # 构建脚本
```

---

## 2. Wails 集成设计

### 2.1 前端与后端通信

使用 Wails 的 `Call` 和 `Events` 机制：

```go
// backend/main.go
package main

import (
    "context"
    "encoding/json"
    "os"
    "path/filepath"

    "github.com/wailsapp/wails/v2/pkg/runtime"
)

// ConfigApp 应用结构
type ConfigApp struct {
    ctx context.Context
    configPath string
}

// 初始化
func (a *ConfigApp) startup(ctx context.Context) {
    a.ctx = ctx
    // 默认配置路径
    home, _ := os.UserHomeDir()
    a.configPath = filepath.Join(home, ".glazewm", "config.yaml")
}

// GetConfig 获取完整配置
func (a *ConfigApp) GetConfig() (string, error) {
    data, err := os.ReadFile(a.configPath)
    if err != nil {
        return "", err
    }
    return string(data), nil
}

// SaveConfig 保存配置
func (a *ConfigApp) SaveConfig(content string) error {
    return os.WriteFile(a.configPath, []byte(content), 0644)
}

// ReloadGlazeWM 重载 GlazeWM 配置
func (a *ConfigApp) ReloadGlazeWM() error {
    // 通过 wm-reload-config 命令重载
    return nil
}

// WatchConfig 监听配置文件变化
func (a *ConfigApp) WatchConfig() {
    // 使用 fsnotify 监听配置变化
}
```

### 2.2 Wails 绑定方法

```typescript
// frontend/src/bindings.ts
import { GetConfig, SaveConfig, ReloadGlazeWM } from "@wailsjs/go/backend/ConfigApp";

// 获取配置
const configYaml = await GetConfig();

// 保存配置
await SaveConfig(configYaml);

// 重载配置
await ReloadGlazeWM();
```

---

## 3. 前端架构

### 3.1 组件层级

```
App
├── Layout (主布局)
│   ├── Sidebar (侧边导航)
│   ├── Header (顶部栏)
│   └── StatusBar (状态栏)
│
├── ConfigPanel (配置面板)
│   ├── GeneralPanel (焦点行为)
│   ├── GapsPanel (间距)
│   ├── EffectsPanel (窗口效果)
│   ├── WorkspacesPanel (工作区)
│   ├── KeybindingsPanel (快捷键)
│   └── WindowRulesPanel (窗口规则)
│
├── YamlPreview (YAML 预览)
└── Dialogs (对话框)
    ├── ImportDialog
    ├── ExportDialog
    └── ConfirmDialog
```

### 3.2 状态管理 (Zustand)

```typescript
// frontend/src/store/configStore.ts
import { create } from 'zustand';

interface ConfigState {
  // 配置数据
  config: GlazeWMConfig | null;
  originalConfig: string;  // 原始 YAML
  isDirty: boolean;

  // UI 状态
  activePanel: PanelType;
  isPreviewOpen: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setConfig: (config: GlazeWMConfig) => void;
  updateConfig: (path: string, value: any) => void;
  setActivePanel: (panel: PanelType) => void;
  togglePreview: () => void;
  resetConfig: () => void;
  saveConfig: () => Promise<void>;
}

type PanelType = 'general' | 'gaps' | 'effects' | 'workspaces' | 'keybindings' | 'rules';
```

### 3.3 路由配置

```typescript
// frontend/src/routes.tsx
const routes = [
  { path: '/', redirect: '/config/general' },
  { path: '/config/general', component: GeneralPanel },
  { path: '/config/gaps', component: GapsPanel },
  { path: '/config/effects', component: EffectsPanel },
  { path: '/config/workspaces', component: WorkspacesPanel },
  { path: '/config/keybindings', component: KeybindingsPanel },
  { path: '/config/rules', component: WindowRulesPanel },
];
```

---

## 4. 核心组件实现

### 4.1 Keybinding Recorder

```typescript
// frontend/src/components/common/KeybindingRecorder.tsx
import { useState, useEffect, useCallback } from 'react';

interface KeybindingRecorderProps {
  value: string[];
  onChange: (bindings: string[]) => void;
  disabled?: boolean;
}

const MODIFIER_KEYS = ['alt', 'ctrl', 'shift', 'meta'];
const SPECIAL_KEYS = ['escape', 'enter', 'space', 'tab', 'backspace'];

export function KeybindingRecorder({ value, onChange, disabled }: KeybindingRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedKeys, setRecordedKeys] = useState<string[]>([]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isRecording) return;

    e.preventDefault();
    e.stopPropagation();

    const keys: string[] = [];

    if (e.altKey) keys.push('alt');
    if (e.ctrlKey) keys.push('ctrl');
    if (e.shiftKey) keys.push('shift');
    if (e.metaKey) keys.push('meta');

    // 获取按键名称
    let key = e.key;
    if (key === ' ') key = 'space';
    else if (key.length === 1) key = key.toLowerCase();
    else if (key.startsWith('Arrow')) key = key.toLowerCase().replace('arrow', '');

    if (!MODIFIER_KEYS.includes(key) && !SPECIAL_KEYS.includes(key)) {
      keys.push(key);
    }

    if (keys.length > 1) {
      setRecordedKeys(keys);
    }
  }, [isRecording]);

  const handleKeyUp = useCallback(() => {
    if (isRecording && recordedKeys.length > 0) {
      const binding = recordedKeys.join('+');
      onChange([binding]);
      setIsRecording(false);
      setRecordedKeys([]);
    }
  }, [isRecording, recordedKeys, onChange]);

  useEffect(() => {
    if (isRecording) {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isRecording, handleKeyDown, handleKeyUp]);

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        readOnly
        value={value.join(', ') || '点击录制'}
        placeholder="点击录制"
        className={`flex-1 px-3 py-2 rounded border bg-[#2D2D2D] border-[#404040]
          ${isRecording ? 'border-[#5C82F5] ring-2 ring-[#5C82F5]/30' : ''}`}
        onClick={() => !disabled && setIsRecording(true)}
      />
      {isRecording && (
        <span className="text-sm text-[#5C82F5] animate-pulse">录制中...</span>
      )}
    </div>
  );
}
```

### 4.2 Color Picker

```typescript
// frontend/src/components/common/ColorPicker.tsx
import { useState, useEffect, useRef } from 'react';

interface ColorPickerProps {
  value: string;  // hex color like "#5C82F5"
  onChange: (color: string) => void;
}

const PRESET_COLORS = [
  '#5C82F5', '#4ADE80', '#FB923C', '#F87171',
  '#A1A1A1', '#FFFFFF', '#000000', '#1E1E1E',
];

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [inputValue, setInputValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      onChange(val);
    }
  };

  const handlePresetClick = (color: string) => {
    setInputValue(color);
    onChange(color);
    setIsOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="w-10 h-10 rounded border border-[#404040] cursor-pointer"
          style={{ backgroundColor: inputValue }}
          onClick={() => setIsOpen(!isOpen)}
        />
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          className="flex-1 px-3 py-2 rounded border bg-[#2D2D2D] border-[#404040]
            focus:border-[#5C82F5] focus:outline-none font-mono text-sm"
          placeholder="#000000"
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 p-3 bg-[#2D2D2D] rounded-lg
          border border-[#404040] shadow-lg z-50">
          <div className="grid grid-cols-4 gap-2 mb-3">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className="w-8 h-8 rounded border border-[#404040]
                  hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                onClick={() => handlePresetClick(color)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

### 4.3 Toggle Switch

```typescript
// frontend/src/components/common/Toggle.tsx
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full
        transition-colors duration-150 ease-out
        ${checked ? 'bg-[#5C82F5]' : 'bg-[#404040]'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white
          transition-transform duration-150 ease-out
          ${checked ? 'translate-x-6' : 'translate-x-1'}
        `}
      />
    </button>
  );
}
```

---

## 5. 配置解析与序列化

### 5.1 YAML 解析

```go
// backend/config/parser.go
package config

import (
    "gopkg.in/yaml.v3"
)

type Config struct {
    General       GeneralConfig       `yaml:"general"`
    Gaps          GapsConfig          `yaml:"gaps"`
    WindowEffects WindowEffectsConfig `yaml:"window_effects"`
    Workspaces    []Workspace         `yaml:"workspaces"`
    WindowRules   []WindowRule        `yaml:"window_rules"`
    BindingModes  []BindingMode       `yaml:"binding_modes"`
    Keybindings   []Keybinding        `yaml:"keybindings"`
}

type GeneralConfig struct {
    StartupCommands         []string `yaml:"startup_commands"`
    ShutdownCommands        []string `yaml:"shutdown_commands"`
    ConfigReloadCommands    []string `yaml:"config_reload_commands"`
    FocusFollowsCursor      bool     `yaml:"focus_follows_cursor"`
    ToggleWorkspaceOnRefocus bool     `yaml:"toggle_workspace_on_refocus"`
    CursorJump              CursorJumpConfig `yaml:"cursor_jump"`
    HideMethod              string   `yaml:"hide_method"`
    ShowAllInTaskbar        bool     `yaml:"show_all_in_taskbar"`
}

type CursorJumpConfig struct {
    Enabled bool   `yaml:"enabled"`
    Trigger string `yaml:"trigger"`
}

type GapsConfig struct {
    ScaleWithDPI bool   `yaml:"scale_with_dpi"`
    InnerGap    string `yaml:"inner_gap"`
    OuterGap    struct {
        Top    string `yaml:"top"`
        Right  string `yaml:"right"`
        Bottom string `yaml:"bottom"`
        Left   string `yaml:"left"`
    } `yaml:"outer_gap"`
}

type WindowEffectsConfig struct {
    FocusedWindow  WindowEffectSettings `yaml:"focused_window"`
    OtherWindows  WindowEffectSettings `yaml:"other_windows"`
}

type WindowEffectSettings struct {
    Border         BorderConfig         `yaml:"border"`
    HideTitleBar   ToggleConfig          `yaml:"hide_title_bar"`
    CornerStyle    CornerStyleConfig     `yaml:"corner_style"`
    Transparency   TransparencyConfig    `yaml:"transparency"`
}

type BorderConfig struct {
    Enabled bool   `yaml:"enabled"`
    Color   string `yaml:"color"`
}

// ... 其他类型定义
```

### 5.2 前后端数据传输

```typescript
// frontend/src/types/config.ts

export interface GlazeWMConfig {
  general: GeneralConfig;
  gaps: GapsConfig;
  window_effects: WindowEffectsConfig;
  window_behavior: WindowBehaviorConfig;
  workspaces: Workspace[];
  window_rules: WindowRule[];
  binding_modes: BindingMode[];
  keybindings: Keybinding[];
}

export interface GeneralConfig {
  startup_commands: string[];
  shutdown_commands: string[];
  config_reload_commands: string[];
  focus_follows_cursor: boolean;
  toggle_workspace_on_refocus: boolean;
  cursor_jump: CursorJumpConfig;
  hide_method: 'cloak' | 'hide' | 'place_in_corner';
  show_all_in_taskbar: boolean;
}

export interface CursorJumpConfig {
  enabled: boolean;
  trigger: 'monitor_focus' | 'window_focus';
}

// ... 其他接口定义
```

---

## 6. 系统集成

### 6.1 GlazeWM 进程检测

```go
// backend/process/glazewm.go
package process

import (
    "os"
    "strings"
    "syscall"
)

func IsGlazeWMRunning() bool {
    // Windows: 检查进程名
    const processName = "glazewm.exe"

    snapshot, _ := windows.CreateToolhelp32Snapshot(windows.TH32CS_SNAPPROCESS, 0)
    defer windows.CloseHandle(snapshot)

    var entry windows.ProcessEntry32
    entry.Size = uint32(unsafe.Sizeof(entry))

    for windows.Process32Next(snapshot, &entry) {
        name := syscall.UTF16ToString(entry.ExeFilename[:])
        if strings.EqualFold(name, processName) {
            return true
        }
    }
    return false
}
```

### 6.2 配置重载

```go
// 通过窗口消息通知 GlazeWM 重载
func ReloadConfig() error {
    // 查找 GlazeWM 窗口
    hwnd := findGlazeWMWindow()
    if hwnd == 0 {
        return errors.New("GlazeWM window not found")
    }

    // 发送重载消息
    const WM_COMMAND = 0x0111
    // 假设重载命令的 ID 为某个特定值
    return windows.SendMessage(hwnd, WM_COMMAND, reloadID, 0)
}
```

### 6.3 配置文件监听

```go
// backend/config/watcher.go
package config

import (
    "github.com/fsnotify/fsnotify"
)

func WatchConfig(path string, callback func()) {
    watcher, _ := fsnotify.NewWatcher()
    defer watcher.Close()

    watcher.Add(path)

    for {
        select {
        case event := <-watcher.Events:
            if event.Op&fsnotify.Write == fsnotify.Write {
                callback()
            }
        case err := <-watcher.Errors:
            log.Printf("watch error: %v", err)
        }
    }
}
```

---

## 7. 构建与部署

### 7.1 前端构建

```bash
# frontend/package.json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

### 7.2 Wails 构建

```bash
# 安装 Wails CLI
go install github.com/wailsapp/wails/v2/cmd/wails@latest

# 开发模式
wails dev

# 生产构建
wails build
```

### 7.3 构建配置

```json
// backend/wails.json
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

### 7.4 Windows 安装包

使用 NSIS 或 WiX 生成安装包：

```xml
<!-- installer.nsi -->
!include "MUI2.nsh"

Name "GlazeWM Configurator"
OutFile "GlazeWM-Configurator-Setup.exe"
InstallDir "$PROGRAMFILES64\GlazeWM Configurator"

Section "Install"
  File "build\bin\GlazeWM Configurator.exe"
  // 创建开始菜单快捷方式
  // 注册文件关联 (可选)
SectionEnd
```

---

## 8. 开发规范

### 8.1 Git 分支策略

```
main          # 稳定版本
├── develop   # 开发分支
│   ├── feat/config-panel
│   ├── feat/keybinding-recorder
│   └── fix/color-picker-bug
```

### 8.2 代码风格

**Go (后端)**
- 使用 `gofmt` 格式化
- 遵循 Effective Go 规范
- 注释使用完整的英语句子

**TypeScript (前端)**
- 使用 ESLint + Prettier
- 组件文件使用 PascalCase: `KeybindingRecorder.tsx`
- 工具函数使用 camelCase: `parseYaml.ts`
- 导入顺序: React -> 外部库 -> 内部模块 -> 类型/样式

### 8.3 提交规范

```
feat: add keybinding recorder component
fix: resolve color picker validation issue
docs: update technical specification
refactor: extract config parser to separate package
test: add unit tests for YAML parser
```

---

## 9. 测试策略

### 9.1 后端测试

```go
// backend/config/parser_test.go
package config

import (
    "testing"
)

func TestParseConfig(t *testing.T) {
    yaml := `
general:
  focus_follows_cursor: true
  hide_method: 'cloak'
`
    cfg, err := Parse([]byte(yaml))
    if err != nil {
        t.Fatalf("unexpected error: %v", err)
    }

    if !cfg.General.FocusFollowsCursor {
        t.Error("expected focus_follows_cursor to be true")
    }
}
```

### 9.2 前端测试

```typescript
// frontend/src/components/common/__tests__/Toggle.test.tsx
import { render, fireEvent } from '@testing-library/react';
import { Toggle } from '../Toggle';

test('toggles state on click', () => {
  const onChange = vi.fn();
  const { getByRole } = render(<Toggle checked={false} onChange={onChange} />);

  fireEvent.click(getByRole('switch'));
  expect(onChange).toHaveBeenCalledWith(true);
});
```

---

## 10. 性能优化

### 10.1 前端优化

- **React.memo**: 对纯展示组件使用 `React.memo` 避免不必要的重渲染
- **虚拟列表**: 工作区和窗口规则列表超过 20 项时启用虚拟滚动
- **代码分割**: 使用 `React.lazy` 延迟加载非活跃面板
- **去抖**: 实时预览更新使用 300ms 去抖

### 10.2 后端优化

- **增量解析**: 配置文件变化时只重解析变更部分
- **缓存**: 解析后的配置对象缓存在内存中
- **异步 IO**: 配置文件读写使用异步操作

---

## 11. 依赖清单

### 11.1 Go 依赖

```
github.com/wailsapp/wails/v2
gopkg.in/yaml.v3
github.com/fsnotify/fsnotify
golang.org/x/sys/windows
```

### 11.2 前端依赖

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "zustand": "^4.4.7",
    "@radix-ui/react-toggle": "^1.0.3",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "clsx": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.3.6",
    "typescript": "^5.3.3",
    "vite": "^5.0.10"
  }
}
```

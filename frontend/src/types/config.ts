// 主配置结构
export interface GlazeWMConfig {
  general: GeneralConfig;
  gaps: GapsConfig;
  window_effects: WindowEffectsConfig;
  window_behavior?: WindowBehaviorConfig;
  workspaces: Workspace[];
  window_rules: WindowRule[];
  binding_modes: BindingMode[];
  keybindings: Keybinding[];
}

// 窗口行为配置
export interface WindowBehaviorConfig {
  initial_state: 'tiling' | 'floating' | 'fullscreen';
  state_defaults: {
    floating?: {
      centered?: boolean;
      shown_on_top?: boolean;
    };
    fullscreen?: {
      maximized?: boolean;
      shown_on_top?: boolean;
    };
  };
}

// 焦点行为配置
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

// 间距配置
export interface GapsConfig {
  scale_with_dpi: boolean;
  inner_gap: string;
  outer_gap: OuterGapConfig;
}

export interface OuterGapConfig {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

// 窗口效果配置
export interface WindowEffectsConfig {
  focused_window: WindowEffectSettings;
  other_windows: WindowEffectSettings;
}

export interface WindowEffectSettings {
  border: BorderSettings;
  hide_title_bar: HideTitleBarSettings;
  corner_style: CornerStyleSettings;
  transparency: TransparencySettings;
}

export interface BorderSettings {
  enabled: boolean;
  color: string;
}

export interface HideTitleBarSettings {
  enabled: boolean;
}

export interface CornerStyleSettings {
  enabled: boolean;
  style: 'square' | 'rounded' | 'small_rounded';
}

export interface TransparencySettings {
  enabled: boolean;
  opacity: string;
}

// 工作区配置
export interface Workspace {
  name: string;
  display_name?: string;
  bind_to_monitor: number | 'auto';
}

// 窗口规则配置
// 原始配置格式没有 id 字段，commands 可能是可选的
export interface WindowRule {
  commands?: string[];
  match: RuleMatch[];
}

// 原始配置中 match 是对象数组，每个对象包含一个或多个匹配条件
// 如: match: [{window_process: {regex: "xxx"}}, {window_title: {equals: "yyy"}}]
export interface RuleMatch {
  window_process?: MatchCondition;
  window_title?: MatchCondition;
  window_class?: MatchCondition;
}

export interface MatchCondition {
  equals?: string;
  regex?: string;
  not_equals?: string;
  not_regex?: string;
}

// 快捷键配置
export interface BindingMode {
  name: string;
  bindings: Keybinding[];
}

export interface Keybinding {
  commands: string[];
  bindings?: string[];
}

// 面板类型
export type PanelType = 'general' | 'gaps' | 'effects' | 'workspaces' | 'keybindings' | 'rules';

// 默认配置
export const defaultConfig: GlazeWMConfig = {
  general: {
    startup_commands: [],
    shutdown_commands: [],
    config_reload_commands: [],
    focus_follows_cursor: false,
    toggle_workspace_on_refocus: false,
    cursor_jump: {
      enabled: false,
      trigger: 'monitor_focus',
    },
    hide_method: 'cloak',
    show_all_in_taskbar: false,
  },
  gaps: {
    scale_with_dpi: true,
    inner_gap: '5px',
    outer_gap: {
      top: '40px',
      right: '0px',
      bottom: '0px',
      left: '0px',
    },
  },
  window_effects: {
    focused_window: {
      border: { enabled: true, color: '#5C82F5' },
      hide_title_bar: { enabled: false },
      corner_style: { enabled: false, style: 'rounded' },
      transparency: { enabled: false, opacity: '0%' },
    },
    other_windows: {
      border: { enabled: true, color: '#5C82F5' },
      hide_title_bar: { enabled: false },
      corner_style: { enabled: false, style: 'rounded' },
      transparency: { enabled: false, opacity: '0%' },
    },
  },
  workspaces: [],
  window_rules: [],
  binding_modes: [],
  keybindings: [],
};

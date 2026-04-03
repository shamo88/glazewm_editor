import { create } from 'zustand';
import type { Workspace, Keybinding, WindowRule } from '../types/config';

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
  keybindingConflicts: string[];

  // 表单验证错误
  validationErrors: Record<string, string>;

  // Actions
  setEditingWorkspace: (ws: Workspace | null) => void;
  openWorkspaceDialog: (ws?: Workspace) => void;
  closeWorkspaceDialog: () => void;

  setEditingKeybinding: (kb: Keybinding | null) => void;
  openKeybindingDialog: (kb?: Keybinding) => void;
  closeKeybindingDialog: () => void;

  setEditingRule: (rule: WindowRule | null) => void;
  openRuleDialog: (rule?: WindowRule) => void;
  closeRuleDialog: () => void;

  checkKeybindingConflict: (binding: string, existingBindings: string[]) => boolean;
  setKeybindingConflicts: (conflicts: string[]) => void;

  setValidationError: (field: string, error: string) => void;
  clearValidationError: (field: string) => void;
  clearAllValidationErrors: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  editingWorkspace: null,
  workspaceDialogOpen: false,

  editingKeybinding: null,
  keybindingDialogOpen: false,

  editingRule: null,
  ruleDialogOpen: false,

  keybindingConflicts: [],
  validationErrors: {},

  setEditingWorkspace: (ws) => set({ editingWorkspace: ws }),

  openWorkspaceDialog: (ws) => set({
    workspaceDialogOpen: true,
    editingWorkspace: ws || null,
  }),

  closeWorkspaceDialog: () => set({
    workspaceDialogOpen: false,
    editingWorkspace: null,
  }),

  setEditingKeybinding: (kb) => set({ editingKeybinding: kb }),

  openKeybindingDialog: (kb) => set({
    keybindingDialogOpen: true,
    editingKeybinding: kb || null,
  }),

  closeKeybindingDialog: () => set({
    keybindingDialogOpen: false,
    editingKeybinding: null,
  }),

  setEditingRule: (rule) => set({ editingRule: rule }),

  openRuleDialog: (rule) => set({
    ruleDialogOpen: true,
    editingRule: rule || null,
  }),

  closeRuleDialog: () => set({
    ruleDialogOpen: false,
    editingRule: null,
  }),

  checkKeybindingConflict: (binding, existingBindings) => {
    return existingBindings.includes(binding);
  },

  setKeybindingConflicts: (conflicts) => set({ keybindingConflicts: conflicts }),

  setValidationError: (field, error) => set((state) => ({
    validationErrors: { ...state.validationErrors, [field]: error },
  })),

  clearValidationError: (field) => set((state) => {
    const newErrors = { ...state.validationErrors };
    delete newErrors[field];
    return { validationErrors: newErrors };
  }),

  clearAllValidationErrors: () => set({ validationErrors: {} }),
}));

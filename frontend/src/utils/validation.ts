import type { Workspace, Keybinding } from '../types/config';

/**
 * 校验工作区名称唯一性
 */
export function validateWorkspace(
  ws: Workspace,
  existingWorkspaces: Workspace[]
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!ws.name || ws.name.trim() === '') {
    errors.name = '工作区名称不能为空';
  } else {
    const duplicate = existingWorkspaces.find(
      (existing) => existing.name === ws.name && existing !== ws
    );
    if (duplicate) {
      errors.name = '工作区名称已存在';
    }
  }

  return errors;
}

/**
 * 校验快捷键冲突
 */
export function validateKeybinding(
  kb: Keybinding,
  existingKeybindings: Keybinding[]
): Record<string, string> {
  const errors: Record<string, string> = {};
  const conflictBindings: string[] = [];

  if (!kb.bindings || kb.bindings.length === 0) {
    errors.bindings = '快捷键不能为空';
  } else {
    for (const binding of kb.bindings) {
      const conflict = existingKeybindings.some(
        (existing) =>
          existing !== kb &&
          (existing.bindings || []).some((eb) => eb.toLowerCase() === binding.toLowerCase())
      );
      if (conflict) {
        conflictBindings.push(binding);
      }
    }

    if (conflictBindings.length > 0) {
      errors.bindings = `快捷键冲突: ${conflictBindings.join(', ')}`;
    }
  }

  if (!kb.commands || kb.commands.length === 0) {
    errors.commands = '命令不能为空';
  }

  return errors;
}

/**
 * 校验正则表达式语法
 */
export function validateRegex(pattern: string): { valid: boolean; error?: string } {
  if (!pattern) {
    return { valid: true };
  }

  try {
    new RegExp(pattern);
    return { valid: true };
  } catch (e) {
    return {
      valid: false,
      error: e instanceof Error ? e.message : '无效的正则表达式',
    };
  }
}

/**
 * 校验颜色格式 (#RRGGBB 或 #RGB)
 */
export function validateColor(hex: string): { valid: boolean; error?: string } {
  if (!hex) {
    return { valid: false, error: '颜色值不能为空' };
  }

  // Accept both #RRGGBB and #RGB formats
  const hexRegex = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;
  if (!hexRegex.test(hex)) {
    return {
      valid: false,
      error: '无效的颜色格式，请使用 #RRGGBB 或 #RGB 格式',
    };
  }

  return { valid: true };
}

/**
 * 校验命令格式
 */
export function validateCommand(cmd: string): { valid: boolean; error?: string } {
  if (!cmd || cmd.trim() === '') {
    return { valid: false, error: '命令不能为空' };
  }

  // Basic command validation - allow alphanumeric, spaces, dashes, underscores
  const cmdRegex = /^[\w\s\-_]+$/;
  if (!cmdRegex.test(cmd)) {
    return {
      valid: false,
      error: '命令包含无效字符',
    };
  }

  return { valid: true };
}

/**
 * 校验数值范围
 */
export function validateRange(
  value: number,
  min: number,
  max: number
): { valid: boolean; error?: string } {
  if (value < min || value > max) {
    return {
      valid: false,
      error: `数值必须在 ${min} 到 ${max} 之间`,
    };
  }
  return { valid: true };
}

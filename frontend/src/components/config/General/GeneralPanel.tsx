import React from 'react';
import { Lightbulb, AlertTriangle } from 'lucide-react';
import { Toggle } from '../../common/Toggle';
import { Select } from '../../common/Select';
import { Input } from '../../common/Input';
import { Button } from '../../common/Button';
import { useConfigStore } from '../../../store/configStore';
import type { GeneralConfig } from '../../../types/config';

const hideMethodOptions = [
  { value: 'cloak', label: 'Cloak' },
  { value: 'hide', label: 'Hide' },
  { value: 'place_in_corner', label: 'Place in Corner' },
];

const cursorJumpTriggerOptions = [
  { value: 'monitor_focus', label: 'Monitor Focus' },
  { value: 'window_focus', label: 'Window Focus' },
];

interface SettingCardProps {
  label: string;
  description?: string;
  helpText?: string;
  warningText?: string;
  children: React.ReactNode;
}

function SettingCard({ label, description, helpText, warningText, children }: SettingCardProps) {
  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="mb-2">
        <h3 className="text-sm font-medium text-white">{label}</h3>
        {description && (
          <p className="text-xs text-gray-400 mt-1">{description}</p>
        )}
      </div>

      <div className="mt-3">
        {children}
      </div>

      {helpText && (
        <div className="flex items-start gap-1 mt-3 text-xs text-gray-400">
          <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>{helpText}</span>
        </div>
      )}

      {warningText && (
        <div className="flex items-start gap-1 mt-2 text-xs text-yellow-500">
          <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>{warningText}</span>
        </div>
      )}
    </div>
  );
}

export function GeneralPanel() {
  const { config, updateConfig } = useConfigStore();
  const { general } = config;

  const handleToggle = (field: keyof GeneralConfig, value: boolean) => {
    updateConfig(`general.${field}`, value);
  };

  const handleSelect = (field: keyof GeneralConfig, value: string) => {
    updateConfig(`general.${field}`, value);
  };

  const handleNestedToggle = (
    parent: keyof GeneralConfig,
    child: string,
    value: boolean
  ) => {
    updateConfig(`general.${parent}.${child}`, value);
  };

  const handleNestedSelect = (
    parent: keyof GeneralConfig,
    child: string,
    value: string
  ) => {
    updateConfig(`general.${parent}.${child}`, value);
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-lg font-semibold text-white mb-4">General Settings</h2>

      {/* Focus Follows Cursor */}
      <SettingCard
        label="Focus Follows Cursor"
        description="窗口获得焦点的方式：鼠标悬停即可获得焦点"
        helpText="当鼠标移动到窗口上时，该窗口自动获得焦点，无需点击"
      >
        <Toggle
          checked={general.focus_follows_cursor}
          onCheckedChange={(val) => handleToggle('focus_follows_cursor', val)}
        />
      </SettingCard>

      {/* Toggle Workspace on Refocus */}
      <SettingCard
        label="Toggle Workspace on Refocus"
        description="重新聚焦工作区时切换其显示状态"
        helpText="当点击已最小化的工作区窗口时，自动最小化其他工作区窗口"
      >
        <Toggle
          checked={general.toggle_workspace_on_refocus}
          onCheckedChange={(val) => handleToggle('toggle_workspace_on_refocus', val)}
        />
      </SettingCard>

      {/* Cursor Jump */}
      <SettingCard
        label="Cursor Jump"
        description="切换焦点窗口时光标自动跳转到目标窗口"
        helpText="当使用快捷键切换焦点时，鼠标光标会自动移动到新焦点窗口"
      >
        <div className="space-y-3">
          <Toggle
            checked={general.cursor_jump.enabled}
            onCheckedChange={(val) => handleNestedToggle('cursor_jump', 'enabled', val)}
          />
          {general.cursor_jump.enabled && (
            <Select
              value={general.cursor_jump.trigger}
              onValueChange={(val) => handleNestedSelect('cursor_jump', 'trigger', val)}
              options={cursorJumpTriggerOptions}
            />
          )}
        </div>
      </SettingCard>

      {/* Hide Method */}
      <SettingCard
        label="Hide Method"
        description="窗口隐藏时的行为方式"
      >
        <Select
          value={general.hide_method}
          onValueChange={(val) => handleSelect('hide_method', val)}
          options={hideMethodOptions}
        />
      </SettingCard>

      {/* Show All in Taskbar */}
      <SettingCard
        label="Show All in Taskbar"
        description="在任务栏显示所有窗口，包括隐藏的窗口"
        warningText="启用后可能影响任务栏分组效果"
      >
        <Toggle
          checked={general.show_all_in_taskbar}
          onCheckedChange={(val) => handleToggle('show_all_in_taskbar', val)}
        />
      </SettingCard>

      {/* Startup Commands */}
      <SettingCard
        label="Startup Commands"
        description="GlazeWM 启动时执行的命令列表"
        helpText="每行一个命令，将在 GlazeWM 启动时自动执行"
      >
        <div className="space-y-2">
          {general.startup_commands.map((cmd, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={cmd}
                onChange={(val) => {
                  const newCommands = [...general.startup_commands];
                  newCommands[index] = val;
                  updateConfig('general.startup_commands', newCommands);
                }}
                placeholder="Enter command..."
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newCommands = general.startup_commands.filter((_, i) => i !== index);
                  updateConfig('general.startup_commands', newCommands);
                }}
              >
                ×
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              updateConfig('general.startup_commands', [...general.startup_commands, '']);
            }}
          >
            + Add Command
          </Button>
        </div>
      </SettingCard>

      {/* Shutdown Commands */}
      <SettingCard
        label="Shutdown Commands"
        description="GlazeWM 关闭时执行的命令列表"
        helpText="每行一个命令，将在 GlazeWM 关闭时自动执行"
      >
        <div className="space-y-2">
          {general.shutdown_commands.map((cmd, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={cmd}
                onChange={(val) => {
                  const newCommands = [...general.shutdown_commands];
                  newCommands[index] = val;
                  updateConfig('general.shutdown_commands', newCommands);
                }}
                placeholder="Enter command..."
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newCommands = general.shutdown_commands.filter((_, i) => i !== index);
                  updateConfig('general.shutdown_commands', newCommands);
                }}
              >
                ×
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              updateConfig('general.shutdown_commands', [...general.shutdown_commands, '']);
            }}
          >
            + Add Command
          </Button>
        </div>
      </SettingCard>
    </div>
  );
}

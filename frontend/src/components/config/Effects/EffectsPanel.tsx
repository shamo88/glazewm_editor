import React from 'react';
import { Toggle } from '../../common/Toggle';
import { Select } from '../../common/Select';
import { Slider } from '../../common/Slider';
import { ColorPicker } from '../../common/ColorPicker';
import { useConfigStore } from '../../../store/configStore';
import type { WindowEffectSettings } from '../../../types/config';

const cornerStyleOptions = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'small_rounded', label: 'Small Rounded' },
];

interface WindowEffectSettingsProps {
  settings: WindowEffectSettings;
  path: string;
}

function WindowEffectSettingsCard({ settings, path }: WindowEffectSettingsProps) {
  const { updateConfig } = useConfigStore();

  const handleToggle = (field: string, value: boolean) => {
    updateConfig(`${path}.${field}.enabled`, value);
  };

  const handleColorChange = (color: string) => {
    updateConfig(`${path}.border.color`, color);
  };

  const handleSelect = (field: string, value: string) => {
    updateConfig(`${path}.${field}.style`, value);
  };

  const handleOpacityChange = (value: number) => {
    updateConfig(`${path}.transparency.opacity`, `${value}%`);
  };

  const parseOpacity = (value: string): number => {
    const num = parseInt(value.replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };

  return (
    <div className="space-y-4">
      {/* Border */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-gray-400">Border Enabled</label>
          <Toggle
            checked={settings.border.enabled}
            onCheckedChange={(val) => handleToggle('border', val)}
          />
        </div>
        {settings.border.enabled && (
          <div className="pl-4 space-y-2">
            <label className="text-xs text-gray-500">Border Color</label>
            <ColorPicker
              value={settings.border.color}
              onChange={handleColorChange}
            />
          </div>
        )}
      </div>

      {/* Transparency */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-gray-400">Transparency Enabled</label>
          <Toggle
            checked={settings.transparency.enabled}
            onCheckedChange={(val) => handleToggle('transparency', val)}
          />
        </div>
        {settings.transparency.enabled && (
          <div className="pl-4 space-y-2">
            <label className="text-xs text-gray-500">
              Opacity: {parseOpacity(settings.transparency.opacity)}%
            </label>
            <Slider
              value={parseOpacity(settings.transparency.opacity)}
              onValueChange={handleOpacityChange}
              min={0}
              max={100}
            />
          </div>
        )}
      </div>

      {/* Corner Style */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-gray-400">Corner Style Enabled</label>
          <Toggle
            checked={settings.corner_style.enabled}
            onCheckedChange={(val) => handleToggle('corner_style', val)}
          />
        </div>
        {settings.corner_style.enabled && (
          <div className="pl-4">
            <Select
              value={settings.corner_style.style}
              onValueChange={(val) => handleSelect('corner_style', val)}
              options={cornerStyleOptions}
            />
          </div>
        )}
      </div>

      {/* Hide Title Bar */}
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-400">Hide Title Bar</label>
        <Toggle
          checked={settings.hide_title_bar.enabled}
          onCheckedChange={(val) => handleToggle('hide_title_bar', val)}
        />
      </div>
    </div>
  );
}

export function EffectsPanel() {
  const { config } = useConfigStore();
  const { window_effects } = config;

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-lg font-semibold text-white mb-4">Window Effects</h2>

      {/* Focused Window */}
      <div className="bg-surface border border-border rounded-lg p-4">
        <h3 className="text-sm font-medium text-primary mb-4">Focused Window</h3>
        <WindowEffectSettingsCard
          settings={window_effects.focused_window}
          path="window_effects.focused_window"
        />
      </div>

      {/* Other Windows */}
      <div className="bg-surface border border-border rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Other Windows</h3>
        <WindowEffectSettingsCard
          settings={window_effects.other_windows}
          path="window_effects.other_windows"
        />
      </div>
    </div>
  );
}

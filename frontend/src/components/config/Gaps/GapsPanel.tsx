import React from 'react';
import { Lightbulb } from 'lucide-react';
import { Toggle } from '../../common/Toggle';
import { Slider } from '../../common/Slider';
import { Input } from '../../common/Input';
import { useConfigStore } from '../../../store/configStore';

interface GapSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

function GapSlider({ label, value, onChange, min = 0, max = 100 }: GapSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-400">{label}</label>
        <Input
          value={value.toString()}
          onChange={(val) => {
            const num = parseInt(val, 10);
            if (!isNaN(num) && num >= min && num <= max) {
              onChange(num);
            }
          }}
          className="w-20 text-right"
        />
      </div>
      <Slider
        value={value}
        onValueChange={onChange}
        min={min}
        max={max}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}px</span>
        <span>{max}px</span>
      </div>
    </div>
  );
}

export function GapsPanel() {
  const { config, updateConfig } = useConfigStore();
  const { gaps } = config;

  const parseGapValue = (value: string): number => {
    const num = parseInt(value.replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };

  const formatGapValue = (num: number): string => `${num}px`;

  const handleInnerGapChange = (value: number) => {
    updateConfig('gaps.inner_gap', formatGapValue(value));
  };

  const handleOuterGapChange = (direction: 'top' | 'right' | 'bottom' | 'left', value: number) => {
    updateConfig(`gaps.outer_gap.${direction}`, formatGapValue(value));
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-lg font-semibold text-white mb-4">Gaps Settings</h2>

      {/* Scale with DPI */}
      <div className="bg-surface border border-border rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-white">Scale with DPI</h3>
            <p className="text-xs text-gray-400 mt-1">
              根据显示器 DPI 自动缩放间距
            </p>
          </div>
          <Toggle
            checked={gaps.scale_with_dpi}
            onCheckedChange={(val) => updateConfig('gaps.scale_with_dpi', val)}
          />
        </div>
      </div>

      {/* Inner Gap */}
      <div className="bg-surface border border-border rounded-lg p-4">
        <GapSlider
          label="Inner Gap"
          value={parseGapValue(gaps.inner_gap)}
          onChange={handleInnerGapChange}
          min={0}
          max={50}
        />
        <div className="flex items-start gap-1 mt-3 text-xs text-gray-400">
          <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>窗口之间的间距</span>
        </div>
      </div>

      {/* Outer Gap */}
      <div className="bg-surface border border-border rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-4">Outer Gap</h3>
        <p className="text-xs text-gray-400 mb-4">
          窗口与屏幕边缘的间距
        </p>

        <div className="space-y-4">
          <GapSlider
            label="Top"
            value={parseGapValue(gaps.outer_gap.top)}
            onChange={(val) => handleOuterGapChange('top', val)}
            min={0}
            max={100}
          />

          <GapSlider
            label="Right"
            value={parseGapValue(gaps.outer_gap.right)}
            onChange={(val) => handleOuterGapChange('right', val)}
            min={0}
            max={100}
          />

          <GapSlider
            label="Bottom"
            value={parseGapValue(gaps.outer_gap.bottom)}
            onChange={(val) => handleOuterGapChange('bottom', val)}
            min={0}
            max={100}
          />

          <GapSlider
            label="Left"
            value={parseGapValue(gaps.outer_gap.left)}
            onChange={(val) => handleOuterGapChange('left', val)}
            min={0}
            max={100}
          />
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import clsx from 'clsx';

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

const PRESET_COLORS = [
  '#5C82F5', // Primary blue
  '#F87171', // Red
  '#34D399', // Green
  '#FBBF24', // Yellow
  '#A78BFA', // Purple
  '#F472B6', // Pink
  '#60A5FA', // Light blue
  '#6EE7B7', // Light green
  '#FCD34D', // Light yellow
  '#C4B5FD', // Light purple
  '#1F2937', // Dark gray
  '#9CA3AF', // Gray
];

export function ColorPicker({
  value,
  onChange,
  disabled = false,
  className,
  id,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    if (/^#[0-9A-Fa-f]{6}$/.test(newValue)) {
      onChange(newValue);
    }
  };

  const handleInputBlur = () => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(inputValue)) {
      setInputValue(value);
    }
  };

  const handlePresetClick = (color: string) => {
    setInputValue(color);
    onChange(color);
    setIsOpen(false);
  };

  return (
    <div className={clsx('relative', className)}>
      <div className="flex items-center gap-2">
        {/* Color preview */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={clsx(
            'w-8 h-8 rounded border border-border cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            !disabled && 'hover:scale-105 transition-transform'
          )}
          style={{ backgroundColor: value }}
        />

        {/* Hex input */}
        <input
          type="text"
          id={id}
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={disabled}
          maxLength={7}
          className={clsx(
            'w-24 px-2 py-1 rounded bg-surface border border-border text-white text-sm',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-colors duration-150'
          )}
        />
      </div>

      {/* Preset colors dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 p-3 bg-surface border border-border rounded shadow-lg z-50">
          <div className="grid grid-cols-4 gap-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => handlePresetClick(color)}
                className={clsx(
                  'w-6 h-6 rounded cursor-pointer border border-transparent',
                  'hover:border-white focus:outline-none focus:ring-2 focus:ring-primary',
                  'transition-all duration-100'
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Close dropdown on outside click */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

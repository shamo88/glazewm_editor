import React, { useState, useCallback, useEffect } from 'react';
import clsx from 'clsx';

interface KeybindingRecorderProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
}

export function KeybindingRecorder({
  value,
  onChange,
  disabled = false,
  className,
}: KeybindingRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedKeys, setRecordedKeys] = useState<string[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [isManualMode, setIsManualMode] = useState(false);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isRecording || disabled) return;

      event.preventDefault();
      event.stopPropagation();

      const keys: string[] = [];

      // Collect modifiers using event.code for better compatibility
      if (event.altKey) keys.push('alt');
      if (event.ctrlKey) keys.push('ctrl');
      if (event.shiftKey) keys.push('shift');
      if (event.metaKey) keys.push('meta');

      // Get the key name
      let key = '';

      // Use event.code for reliable key identification
      const code = event.code;

      // Modifier keys - skip if pressed alone
      if (code === 'AltLeft' || code === 'AltRight') return;
      if (code === 'ControlLeft' || code === 'ControlRight') return;
      if (code === 'ShiftLeft' || code === 'ShiftRight') return;
      if (code === 'MetaLeft' || code === 'MetaRight') return;

      // Special keys
      if (code === 'Escape') key = 'escape';
      else if (code === 'Enter') key = 'enter';
      else if (code === 'Space') key = 'space';
      else if (code === 'Tab') key = 'tab';
      else if (code === 'Backspace') key = 'backspace';
      else if (code === 'ArrowUp') key = 'up';
      else if (code === 'ArrowDown') key = 'down';
      else if (code === 'ArrowLeft') key = 'left';
      else if (code === 'ArrowRight') key = 'right';
      else if (code === 'Delete') key = 'delete';
      else if (code === 'Home') key = 'home';
      else if (code === 'End') key = 'end';
      else if (code.startsWith('Key')) {
        key = code.slice(3).toLowerCase();
      } else if (code.startsWith('Digit')) {
        key = code.slice(5).toLowerCase();
      } else if (code.startsWith('F') && code.length <= 4) {
        key = code.toLowerCase();
      }

      if (!key) return;

      keys.push(key);

      if (keys.length > 0) {
        setRecordedKeys(keys);
      }
    },
    [isRecording, disabled]
  );

  const handleKeyUp = useCallback(() => {
    if (!isRecording) return;

    if (recordedKeys.length > 0) {
      const bindingStr = recordedKeys.join('+');
      if (!value.includes(bindingStr)) {
        onChange([...value, bindingStr]);
      }
      setRecordedKeys([]);
    }
    setIsRecording(false);
  }, [isRecording, recordedKeys, value, onChange]);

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

  const removeBinding = (binding: string) => {
    onChange(value.filter((b) => b !== binding));
  };

  const startRecording = () => {
    if (disabled) return;
    setIsRecording(true);
    setRecordedKeys([]);
    setIsManualMode(false);
  };

  const cancelRecording = () => {
    setIsRecording(false);
    setRecordedKeys([]);
  };

  const handleManualAdd = () => {
    const trimmed = manualInput.trim().toLowerCase().replace(/\s+/g, '+');
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setManualInput('');
  };

  const toggleMode = () => {
    if (isManualMode) {
      setIsManualMode(false);
    } else {
      setIsManualMode(true);
      setIsRecording(false);
      setRecordedKeys([]);
    }
  };

  return (
    <div className={clsx('space-y-2', className)}>
      {/* Existing bindings */}
      <div className="flex flex-wrap gap-2">
        {value.map((binding) => (
          <div
            key={binding}
            className={clsx(
              'flex items-center gap-1 px-2 py-1 rounded bg-secondary text-white text-sm',
              'border border-border'
            )}
          >
            <span>{binding}</span>
            <button
              type="button"
              onClick={() => removeBinding(binding)}
              className="ml-1 text-gray-400 hover:text-white"
              disabled={disabled}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Mode toggle button */}
      <button
        type="button"
        onClick={toggleMode}
        className="text-xs px-2 py-1 rounded bg-secondary text-gray-400 hover:text-white"
      >
        {isManualMode ? '使用录制模式' : '手动输入'}
      </button>

      {isManualMode ? (
        /* Manual input mode */
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleManualAdd();
              }
            }}
            placeholder="例如: alt+shift+h 或 ctrl+d"
            className={clsx(
              'flex-1 px-3 py-2 rounded bg-background border border-border',
              'text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary'
            )}
          />
          <button
            type="button"
            onClick={handleManualAdd}
            className="px-3 py-2 bg-primary text-white rounded text-sm hover:bg-primary-hover"
          >
            添加
          </button>
        </div>
      ) : (
        /* Recording mode */
        <div
          onClick={isRecording ? cancelRecording : startRecording}
          onBlur={() => cancelRecording()}
          className={clsx(
            'flex items-center justify-center min-h-[40px] px-3 py-2 rounded cursor-pointer',
            'border transition-colors duration-150',
            isRecording
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border bg-surface text-gray-400 hover:border-primary',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          tabIndex={disabled ? -1 : 0}
        >
          {isRecording ? (
            recordedKeys.length > 0 ? (
              <span className="text-white font-mono">{recordedKeys.join('+')}</span>
            ) : (
              <span className="animate-pulse">按下快捷键...</span>
            )
          ) : value.length === 0 ? (
            <span>点击录制快捷键</span>
          ) : (
            <span className="text-xs">点击继续添加</span>
          )}
        </div>
      )}

      {/* Help text */}
      <p className="text-xs text-gray-500">
        支持: alt, ctrl, shift, meta + 字母/数字/功能键
      </p>
    </div>
  );
}

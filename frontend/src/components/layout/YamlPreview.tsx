import React, { useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useConfigStore } from '../../store/configStore';
import { useUIStore } from '../../store/uiStore';
import { useDebounce } from '../../hooks/useDebounce';
import YAML from 'yaml';

export function YamlPreview() {
  const { config } = useConfigStore();
  const { isPreviewOpen, togglePreview } = useUIStore();

  // Debounce config changes to avoid excessive re-renders
  const debouncedConfig = useDebounce(config, 300);

  const yaml = useMemo(() => {
    try {
      return YAML.stringify(debouncedConfig, { indent: 2 });
    } catch (e) {
      return '# Error generating YAML';
    }
  }, [debouncedConfig]);

  return (
    <div className="bg-surface border-t border-border">
      {/* Header */}
      <button
        onClick={togglePreview}
        className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
      >
        <span>YAML Preview</span>
        {isPreviewOpen ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronUp className="w-4 h-4" />
        )}
      </button>

      {/* Content */}
      {isPreviewOpen && (
        <div className="px-4 pb-4">
          <pre className="p-3 bg-background rounded border border-border text-xs text-gray-300 font-mono overflow-auto max-h-64">
            {yaml}
          </pre>
        </div>
      )}
    </div>
  );
}

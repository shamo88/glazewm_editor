import React from 'react';
import { Wifi, WifiOff, Save, AlertCircle, Loader2, Check } from 'lucide-react';
import { useConfigStore } from '../../store/configStore';
import { useUIStore } from '../../store/uiStore';
import { SaveConfig, ReloadGlazeWM } from '../../../wailsjs/go/main/App';
import YAML from 'yaml';

interface StatusBarProps {
  isGlazeWMRunning: boolean;
}

export function StatusBar({ isGlazeWMRunning }: StatusBarProps) {
  const { config, isDirty, markClean } = useConfigStore();
  const { isLoading, setLoading, error, setError, clearError } = useUIStore();
  const [saveSuccess, setSaveSuccess] = React.useState(false);

  const handleSave = async () => {
    if (!isDirty) return;

    setLoading(true);
    clearError();
    setSaveSuccess(false);

    try {
      // Convert config to YAML
      const yamlContent = YAML.stringify(config, { indent: 2 });

      // Save to file
      await SaveConfig(yamlContent);

      markClean();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);

      // Reload GlazeWM if running
      if (isGlazeWMRunning) {
        try {
          await ReloadGlazeWM();
        } catch (reloadErr) {
          console.warn('Failed to reload GlazeWM:', reloadErr);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save config');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="flex items-center justify-between h-8 px-4 bg-surface border-t border-border text-xs">
      {/* Left side - Status */}
      <div className="flex items-center gap-4">
        {/* GlazeWM status */}
        <div className="flex items-center gap-1">
          {isGlazeWMRunning ? (
            <>
              <Wifi className="w-3 h-3 text-green-500" />
              <span className="text-gray-400">GlazeWM Running</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 text-red-500" />
              <span className="text-gray-400">GlazeWM Offline</span>
            </>
          )}
        </div>

        {/* Save status */}
        <div className="flex items-center gap-1">
          {isLoading ? (
            <>
              <Loader2 className="w-3 h-3 text-primary animate-spin" />
              <span className="text-gray-400">Saving...</span>
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-3 h-3 text-green-500" />
              <span className="text-gray-400">Saved</span>
            </>
          ) : isDirty ? (
            <>
              <AlertCircle className="w-3 h-3 text-yellow-500" />
              <span className="text-gray-400">Unsaved Changes</span>
            </>
          ) : (
            <>
              <Save className="w-3 h-3 text-green-500" />
              <span className="text-gray-400">Saved</span>
            </>
          )}
        </div>
      </div>

      {/* Right side - Save button, Error and version */}
      <div className="flex items-center gap-4">
        {isDirty && !isLoading && (
          <button
            onClick={handleSave}
            className="flex items-center gap-1 px-2 py-1 text-xs text-white bg-primary hover:bg-primary-hover rounded transition-colors"
          >
            <Save className="w-3 h-3" />
            Save
          </button>
        )}
        {error && (
          <span className="text-danger">{error}</span>
        )}
        <span className="text-gray-500">v1.0.0</span>
      </div>
    </footer>
  );
}

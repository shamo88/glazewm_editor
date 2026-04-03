import React from 'react';
import { RotateCcw, Download, Upload, HelpCircle, Wifi, WifiOff, Save } from 'lucide-react';
import { Button } from '../common/Button';
import { useDialogStore } from '../../store/dialogStore';
import { useConfigStore } from '../../store/configStore';
import { useUIStore } from '../../store/uiStore';
import { GetConfig, SaveConfig, ReloadGlazeWM } from '../../../wailsjs/go/main/App';
import YAML from 'yaml';

interface HeaderProps {
  isGlazeWMRunning: boolean;
}

export function Header({ isGlazeWMRunning }: HeaderProps) {
  const { openImport, openExport } = useDialogStore();
  const { isDirty, config, setConfig, setOriginalYaml, markClean } = useConfigStore();
  const { setLoading, setError, clearError } = useUIStore();

  const handleSave = async () => {
    setLoading(true);
    clearError();

    try {
      const yamlContent = YAML.stringify(config, { indent: 2 });
      await SaveConfig(yamlContent);
      setOriginalYaml(yamlContent);
      markClean();

      if (isGlazeWMRunning) {
        try {
          await ReloadGlazeWM();
        } catch (err) {
          console.warn('Failed to reload GlazeWM:', err);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save config');
    } finally {
      setLoading(false);
    }
  };

  const handleReload = async () => {
    setLoading(true);
    clearError();

    try {
      // Reload config from file
      const yamlContent = await GetConfig();
      if (yamlContent) {
        const parsed = YAML.parse(yamlContent);
        setConfig(parsed);
        setOriginalYaml(yamlContent);
        markClean();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reload config from file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="flex items-center justify-between h-14 px-4 bg-surface border-b border-border">
      {/* Left side - Title */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-white">GlazeWM Configurator</h1>
        <div className="flex items-center gap-1">
          {isGlazeWMRunning ? (
            <Wifi className="w-4 h-4 text-green-500" />
          ) : (
            <WifiOff className="w-4 h-4 text-red-500" />
          )}
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={handleSave}
          disabled={!isDirty}
        >
          <Save className="w-4 h-4 mr-1" />
          Save
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleReload}
        >
          <RotateCcw className="w-4 h-4 mr-1" />
          Reload
        </Button>

        <Button variant="ghost" size="sm" onClick={openImport}>
          <Download className="w-4 h-4 mr-1" />
          Import
        </Button>

        <Button variant="ghost" size="sm" onClick={openExport}>
          <Upload className="w-4 h-4 mr-1" />
          Export
        </Button>

        <Button variant="ghost" size="sm">
          <HelpCircle className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}

import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { StatusBar } from './components/layout/StatusBar';
import { YamlPreview } from './components/layout/YamlPreview';
import { GeneralPanel } from './components/config/General/GeneralPanel';
import { GapsPanel } from './components/config/Gaps/GapsPanel';
import { EffectsPanel } from './components/config/Effects/EffectsPanel';
import { WorkspacesPanel } from './components/config/Workspaces/WorkspacesPanel';
import { KeybindingsPanel } from './components/config/Keybindings/KeybindingsPanel';
import { WindowRulesPanel } from './components/config/WindowRules/WindowRulesPanel';
import { ImportDialog } from './components/dialogs/ImportDialog';
import { ExportDialog } from './components/dialogs/ExportDialog';
import { useUIStore } from './store/uiStore';
import { useConfigStore } from './store/configStore';
import { GetConfig, IsGlazeWMRunning, GetConfigPath } from '../wailsjs/go/main/App';
import YAML from 'yaml';

function App() {
  const { activePanel, setError } = useUIStore();
  const { config, setConfig, setOriginalYaml } = useConfigStore();
  const [isGlazeWMRunning, setIsGlazeWMRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      try {
        // Check if GlazeWM is running
        const running = await IsGlazeWMRunning();
        setIsGlazeWMRunning(running);

        // Load config
        const configPath = await GetConfigPath();
        try {
          const yamlContent = await GetConfig();
          if (yamlContent) {
            setOriginalYaml(yamlContent);
            const parsed = YAML.parse(yamlContent);
            if (parsed) {
              setConfig(parsed);
            }
          }
        } catch (err) {
          // Config file might not exist yet, that's okay
          console.log('No existing config found, using defaults');
        }
      } catch (err) {
        console.error('Failed to initialize:', err);
        setError('Failed to load configuration');
      } finally {
        setIsLoading(false);
      }
    };

    initApp();
  }, []);

  const renderPanel = () => {
    switch (activePanel) {
      case 'general':
        return <GeneralPanel />;
      case 'gaps':
        return <GapsPanel />;
      case 'effects':
        return <EffectsPanel />;
      case 'workspaces':
        return <WorkspacesPanel />;
      case 'keybindings':
        return <KeybindingsPanel />;
      case 'rules':
        return <WindowRulesPanel />;
      default:
        return <GeneralPanel />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header isGlazeWMRunning={isGlazeWMRunning} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-auto">
          {renderPanel()}
        </main>
      </div>

      <StatusBar isGlazeWMRunning={isGlazeWMRunning} />
      <YamlPreview />

      {/* Dialogs */}
      <ImportDialog />
      <ExportDialog />
    </div>
  );
}

export default App;

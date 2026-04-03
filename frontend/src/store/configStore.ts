import { create } from 'zustand';
import type { GlazeWMConfig } from '../types/config';
import { defaultConfig } from '../types/config';

interface ConfigState {
  config: GlazeWMConfig;
  originalYaml: string;
  isDirty: boolean;

  setConfig: (config: GlazeWMConfig) => void;
  updateConfig: (path: string, value: unknown) => void;
  resetConfig: () => void;
  loadFromYaml: (yaml: string) => void;
  setOriginalYaml: (yaml: string) => void;
  markClean: () => void;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: { ...defaultConfig },
  originalYaml: '',
  isDirty: false,

  setConfig: (config) => set({ config, isDirty: true }),

  updateConfig: (path, value) => {
    const { config } = get();
    const newConfig = { ...config };

    // Simple path-based update (e.g., "general.focus_follows_cursor")
    const keys = path.split('.');
    let current: Record<string, unknown> = newConfig as unknown as Record<string, unknown>;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (current[key] && typeof current[key] === 'object') {
        current[key] = { ...(current[key] as object) };
      }
      current = current[key] as Record<string, unknown>;
    }

    const lastKey = keys[keys.length - 1];
    current[lastKey] = value;

    set({ config: newConfig, isDirty: true });
  },

  resetConfig: () => set({ config: { ...defaultConfig }, isDirty: false }),

  loadFromYaml: (yaml) => {
    // In a real implementation, this would parse YAML to config
    // For now, we just store the original YAML
    set({ originalYaml: yaml, isDirty: false });
  },

  setOriginalYaml: (yaml) => set({ originalYaml: yaml }),

  markClean: () => set({ isDirty: false }),
}));

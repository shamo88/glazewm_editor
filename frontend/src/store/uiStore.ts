import { create } from 'zustand';
import type { PanelType } from '../types/config';

interface UIState {
  activePanel: PanelType;
  isPreviewOpen: boolean;
  isLoading: boolean;
  error: string | null;

  setActivePanel: (panel: PanelType) => void;
  togglePreview: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  activePanel: 'general',
  isPreviewOpen: false,
  isLoading: false,
  error: null,

  setActivePanel: (panel) => set({ activePanel: panel }),

  togglePreview: () => set((state) => ({ isPreviewOpen: !state.isPreviewOpen })),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));

import { create } from 'zustand';

interface DialogState {
  isImportOpen: boolean;
  isExportOpen: boolean;
  isConfirmOpen: boolean;
  confirmMessage: string;
  confirmCallback: (() => void) | null;

  openImport: () => void;
  closeImport: () => void;
  openExport: () => void;
  closeExport: () => void;
  openConfirm: (message: string, callback: () => void) => void;
  closeConfirm: () => void;
}

export const useDialogStore = create<DialogState>((set) => ({
  isImportOpen: false,
  isExportOpen: false,
  isConfirmOpen: false,
  confirmMessage: '',
  confirmCallback: null,

  openImport: () => set({ isImportOpen: true }),
  closeImport: () => set({ isImportOpen: false }),

  openExport: () => set({ isExportOpen: true }),
  closeExport: () => set({ isExportOpen: false }),

  openConfirm: (message, callback) => set({
    isConfirmOpen: true,
    confirmMessage: message,
    confirmCallback: callback,
  }),

  closeConfirm: () => set({
    isConfirmOpen: false,
    confirmMessage: '',
    confirmCallback: null,
  }),
}));

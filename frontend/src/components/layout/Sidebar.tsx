import clsx from 'clsx';
import {
  Settings,
  AlignStartVertical,
  Sparkles,
  LayoutGrid,
  Keyboard,
  Shield,
} from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import type { PanelType } from '../../types/config';

const panels: { id: PanelType; label: string; icon: React.ReactNode }[] = [
  { id: 'general', label: 'General', icon: <Settings className="w-5 h-5" /> },
  { id: 'gaps', label: 'Gaps', icon: <AlignStartVertical className="w-5 h-5" /> },
  { id: 'effects', label: 'Effects', icon: <Sparkles className="w-5 h-5" /> },
  { id: 'workspaces', label: 'Workspaces', icon: <LayoutGrid className="w-5 h-5" /> },
  { id: 'keybindings', label: 'Keybindings', icon: <Keyboard className="w-5 h-5" /> },
  { id: 'rules', label: 'Window Rules', icon: <Shield className="w-5 h-5" /> },
];

export function Sidebar() {
  const { activePanel, setActivePanel } = useUIStore();

  return (
    <aside className="w-48 bg-surface border-r border-border flex flex-col">
      <nav className="flex-1 py-4">
        {panels.map((panel) => (
          <button
            key={panel.id}
            onClick={() => setActivePanel(panel.id)}
            className={clsx(
              'w-full flex items-center gap-3 px-4 py-3 text-sm font-medium',
              'transition-colors duration-150',
              'focus:outline-none focus:bg-primary/10',
              activePanel === panel.id
                ? 'text-primary bg-primary/10 border-r-2 border-primary'
                : 'text-gray-400 hover:text-white hover:bg-secondary'
            )}
          >
            {panel.icon}
            <span>{panel.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

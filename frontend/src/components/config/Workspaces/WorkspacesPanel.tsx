import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { Select } from '../../common/Select';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { useConfigStore } from '../../../store/configStore';
import { useEditorStore } from '../../../store/editorStore';
import type { Workspace } from '../../../types/config';

const monitorOptions = [
  { value: 'auto', label: 'Auto' },
  { value: '0', label: 'Monitor 1' },
  { value: '1', label: 'Monitor 2' },
  { value: '2', label: 'Monitor 3' },
];

function WorkspaceDialog({
  open,
  onOpenChange,
  workspace,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: Workspace | null;
}) {
  const { config, updateConfig } = useConfigStore();
  const [name, setName] = React.useState(workspace?.name || '');
  const [displayName, setDisplayName] = React.useState(workspace?.display_name || '');
  const [bindToMonitor, setBindToMonitor] = React.useState<string>(
    workspace?.bind_to_monitor === 'auto' ? 'auto' : String(workspace?.bind_to_monitor || 'auto')
  );
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (workspace) {
      setName(workspace.name);
      setDisplayName(workspace.display_name || '');
      setBindToMonitor(
        workspace.bind_to_monitor === 'auto' ? 'auto' : String(workspace.bind_to_monitor)
      );
    } else {
      setName('');
      setDisplayName('');
      setBindToMonitor('auto');
    }
    setError(null);
  }, [workspace, open]);

  const handleSave = () => {
    // Validate
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    const existingWorkspaces = config.workspaces.filter((ws) => ws !== workspace);
    if (existingWorkspaces.some((ws) => ws.name === name.trim())) {
      setError('Workspace name already exists');
      return;
    }

    const newWorkspace: Workspace = {
      name: name.trim(),
      display_name: displayName.trim() || undefined,
      bind_to_monitor: bindToMonitor === 'auto' ? 'auto' : parseInt(bindToMonitor, 10),
    };

    if (workspace) {
      // Update existing workspace
      const index = config.workspaces.indexOf(workspace);
      const newWorkspaces = [...config.workspaces];
      newWorkspaces[index] = newWorkspace;
      updateConfig('workspaces', newWorkspaces);
    } else {
      // Add new workspace
      updateConfig('workspaces', [...config.workspaces, newWorkspace]);
    }

    onOpenChange(false);
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={workspace ? 'Edit Workspace' : 'Add Workspace'}
      onConfirm={handleSave}
      onCancel={() => onOpenChange(false)}
      confirmLabel="Save"
    >
      <div className="space-y-4 py-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Name</label>
          <Input
            value={name}
            onChange={setName}
            placeholder="e.g., 1, 2, main"
            error={error || undefined}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Display Name (optional)</label>
          <Input
            value={displayName}
            onChange={setDisplayName}
            placeholder="e.g., main, code, browser"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Bind to Monitor</label>
          <Select
            value={bindToMonitor}
            onValueChange={setBindToMonitor}
            options={monitorOptions}
          />
        </div>
      </div>
    </ConfirmDialog>
  );
}

export function WorkspacesPanel() {
  const { config, updateConfig } = useConfigStore();
  const {
    editingWorkspace,
    workspaceDialogOpen,
    openWorkspaceDialog,
    closeWorkspaceDialog,
  } = useEditorStore();

  const [deleteTarget, setDeleteTarget] = React.useState<Workspace | null>(null);

  const handleDelete = (workspace: Workspace) => {
    const newWorkspaces = config.workspaces.filter((ws) => ws !== workspace);
    updateConfig('workspaces', newWorkspaces);
    setDeleteTarget(null);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Workspaces</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => openWorkspaceDialog()}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Workspace
        </Button>
      </div>

      {/* Workspace Table */}
      {config.workspaces.length === 0 ? (
        <div className="bg-surface border border-border rounded-lg p-8 text-center">
          <p className="text-gray-400">No workspaces configured</p>
          <p className="text-xs text-gray-500 mt-1">
            Click "Add Workspace" to create one
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Display Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Monitor
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {config.workspaces.map((workspace, index) => (
                <tr key={index} className="hover:bg-secondary/50">
                  <td className="px-4 py-3 text-sm text-white">{workspace.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {workspace.display_name || '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {workspace.bind_to_monitor === 'auto'
                      ? 'Auto'
                      : `Monitor ${workspace.bind_to_monitor + 1}`}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openWorkspaceDialog(workspace)}
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(workspace)}
                        className="p-1 text-gray-400 hover:text-danger transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Workspace Dialog */}
      <WorkspaceDialog
        open={workspaceDialogOpen}
        onOpenChange={closeWorkspaceDialog}
        workspace={editingWorkspace}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Workspace"
        description={`Are you sure you want to delete workspace "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
      />
    </div>
  );
}

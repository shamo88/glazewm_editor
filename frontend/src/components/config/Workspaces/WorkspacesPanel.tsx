import React from 'react';
import { Plus, Pencil, Trash2, Lightbulb } from 'lucide-react';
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
      title={workspace ? '编辑工作区' : '添加工作区'}
      onConfirm={handleSave}
      onCancel={() => onOpenChange(false)}
      confirmLabel="保存"
    >
      <div className="space-y-4 py-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">名称</label>
          <p className="text-xs text-gray-500 mb-2">工作区的唯一标识符</p>
          <Input
            value={name}
            onChange={setName}
            placeholder="例如：1, 2, main"
            error={error || undefined}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">显示名称（可选）</label>
          <p className="text-xs text-gray-500 mb-2">在任务栏等位置显示的名称</p>
          <Input
            value={displayName}
            onChange={setDisplayName}
            placeholder="例如：主屏、代码、浏览器"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">绑定到显示器</label>
          <p className="text-xs text-gray-500 mb-2">工作区固定显示在哪个显示器上</p>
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
        <h2 className="text-lg font-semibold text-white">工作区</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => openWorkspaceDialog()}
        >
          <Plus className="w-4 h-4 mr-1" />
          添加工作区
        </Button>
      </div>

      {/* Description */}
      <div className="flex items-start gap-2 text-xs text-gray-400 bg-surface border border-border rounded-lg p-3">
        <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <span>工作区用于分组管理窗口，每个工作区可以绑定到特定显示器或自由移动</span>
      </div>

      {/* Workspace Table */}
      {config.workspaces.length === 0 ? (
        <div className="bg-surface border border-border rounded-lg p-8 text-center">
          <p className="text-gray-400">暂无工作区配置</p>
          <p className="text-xs text-gray-500 mt-1">
            点击"添加工作区"创建一个
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  显示名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  显示器
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  操作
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
                      ? '自动'
                      : `显示器 ${workspace.bind_to_monitor + 1}`}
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
        title="删除工作区"
        description={`确定要删除工作区 "${deleteTarget?.name}" 吗？`}
        confirmLabel="删除"
        variant="danger"
        onConfirm={() => { if (deleteTarget) handleDelete(deleteTarget); }}
      />
    </div>
  );
}

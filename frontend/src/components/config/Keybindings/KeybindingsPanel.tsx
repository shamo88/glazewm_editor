import React from 'react';
import { Plus, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { KeybindingRecorder } from '../../common/KeybindingRecorder';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { useConfigStore } from '../../../store/configStore';
import { useEditorStore } from '../../../store/editorStore';
import type { Keybinding } from '../../../types/config';
import clsx from 'clsx';

function KeybindingDialog({
  open,
  onOpenChange,
  keybinding,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  keybinding: Keybinding | null;
}) {
  const { config, updateConfig } = useConfigStore();
  const { setValidationError, clearValidationError, validationErrors } = useEditorStore();

  const [commands, setCommands] = React.useState(keybinding?.commands.join('\n') || '');
  const [bindings, setBindings] = React.useState<string[]>(keybinding?.bindings || []);

  React.useEffect(() => {
    if (keybinding) {
      setCommands(keybinding.commands.join('\n'));
      setBindings(keybinding.bindings || []);
    } else {
      setCommands('');
      setBindings([]);
    }
  }, [keybinding, open]);

  const handleSave = () => {
    const errors: Record<string, string> = {};

    // Validate commands
    const commandList = commands.split('\n').filter((c) => c.trim());
    if (commandList.length === 0) {
      errors.commands = 'At least one command is required';
    }

    // Validate bindings
    if (bindings.length === 0) {
      errors.bindings = 'At least one binding is required';
    }

    // Check for conflicts
    const existingKeybindings = config.keybindings.filter((kb) => kb !== keybinding);
    for (const binding of bindings) {
      const conflict = existingKeybindings.some((kb) =>
        (kb.bindings || []).some((b) => b.toLowerCase() === binding.toLowerCase())
      );
      if (conflict) {
        errors.bindings = `Binding "${binding}" conflicts with existing keybinding`;
        break;
      }
    }

    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([field, error]) => setValidationError(field, error));
      return;
    }

    const newKeybinding: Keybinding = {
      commands: commandList,
      bindings,
    };

    if (keybinding) {
      const index = config.keybindings.indexOf(keybinding);
      const newKeybindings = [...config.keybindings];
      newKeybindings[index] = newKeybinding;
      updateConfig('keybindings', newKeybindings);
    } else {
      updateConfig('keybindings', [...config.keybindings, newKeybinding]);
    }

    // Clear validation errors
    Object.keys(errors).forEach(clearValidationError);
    onOpenChange(false);
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={keybinding ? 'Edit Keybinding' : 'Add Keybinding'}
      onConfirm={handleSave}
      onCancel={() => {
        Object.keys(validationErrors).forEach(clearValidationError);
        onOpenChange(false);
      }}
      confirmLabel="Save"
    >
      <div className="space-y-4 py-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Bindings</label>
          <KeybindingRecorder
            value={bindings}
            onChange={setBindings}
          />
          {validationErrors.bindings && (
            <p className="mt-1 text-xs text-danger">{validationErrors.bindings}</p>
          )}
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Commands</label>
          <textarea
            value={commands}
            onChange={(e) => setCommands(e.target.value)}
            placeholder="Enter commands (one per line)..."
            className={clsx(
              'w-full h-32 p-2 rounded bg-background border text-white text-sm font-mono',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
              'placeholder-gray-500 resize-none'
            )}
          />
          <p className="mt-1 text-xs text-gray-500">
            Enter GlazeWM commands, one per line
          </p>
          {validationErrors.commands && (
            <p className="mt-1 text-xs text-danger">{validationErrors.commands}</p>
          )}
        </div>
      </div>
    </ConfirmDialog>
  );
}

export function KeybindingsPanel() {
  const { config, updateConfig } = useConfigStore();
  const {
    editingKeybinding,
    keybindingDialogOpen,
    openKeybindingDialog,
    closeKeybindingDialog,
  } = useEditorStore();

  const [deleteTarget, setDeleteTarget] = React.useState<Keybinding | null>(null);

  // Check for conflicts
  const conflicts = React.useMemo(() => {
    const conflictSet = new Set<string>();
    config.keybindings.forEach((kb, i) => {
      const kbBindings = kb.bindings || [];
      config.keybindings.forEach((otherKb, j) => {
        if (i < j) {
          const otherBindings = otherKb.bindings || [];
          kbBindings.forEach((binding) => {
            if (
              otherBindings.some(
                (ob) => ob.toLowerCase() === binding.toLowerCase()
              )
            ) {
              conflictSet.add(binding.toLowerCase());
            }
          });
        }
      });
    });
    return conflictSet;
  }, [config.keybindings]);

  const handleDelete = (keybinding: Keybinding) => {
    const newKeybindings = config.keybindings.filter((kb) => kb !== keybinding);
    updateConfig('keybindings', newKeybindings);
    setDeleteTarget(null);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-white">Keybindings</h2>
          {conflicts.size > 0 && (
            <div className="flex items-center gap-1 text-xs text-yellow-500">
              <AlertCircle className="w-4 h-4" />
              <span>{conflicts.size} conflict(s)</span>
            </div>
          )}
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => openKeybindingDialog()}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Keybinding
        </Button>
      </div>

      {/* Keybindings Table */}
      {config.keybindings.length === 0 ? (
        <div className="bg-surface border border-border rounded-lg p-8 text-center">
          <p className="text-gray-400">No keybindings configured</p>
          <p className="text-xs text-gray-500 mt-1">
            Click "Add Keybinding" to create one
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Bindings
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Commands
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {config.keybindings.map((keybinding, index) => {
                const kbBindings = keybinding.bindings || [];
                const hasConflict = kbBindings.some((b) =>
                  conflicts.has(b.toLowerCase())
                );

                return (
                  <tr
                    key={index}
                    className={clsx(
                      'hover:bg-secondary/50',
                      hasConflict && 'bg-yellow-500/10'
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {kbBindings.map((binding, i) => (
                          <span
                            key={i}
                            className={clsx(
                              'inline-flex items-center px-2 py-0.5 rounded text-xs font-mono',
                              hasConflict
                                ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50'
                                : 'bg-secondary text-white border border-border'
                            )}
                          >
                            {binding}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-sm text-gray-400 font-mono">
                        {keybinding.commands.join(' | ')}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openKeybindingDialog(keybinding)}
                          className="p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(keybinding)}
                          className="p-1 text-gray-400 hover:text-danger transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Keybinding Dialog */}
      <KeybindingDialog
        open={keybindingDialogOpen}
        onOpenChange={closeKeybindingDialog}
        keybinding={editingKeybinding}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Keybinding"
        description="Are you sure you want to delete this keybinding?"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
      />
    </div>
  );
}

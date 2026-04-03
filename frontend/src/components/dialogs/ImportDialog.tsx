import React, { useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { Button } from '../common/Button';
import { useDialogStore } from '../../store/dialogStore';
import { useConfigStore } from '../../store/configStore';
import { useUIStore } from '../../store/uiStore';
import YAML from 'yaml';

export function ImportDialog() {
  const { isImportOpen, closeImport } = useDialogStore();
  const { setConfig, setOriginalYaml } = useConfigStore();
  const { setError } = useUIStore();
  const [yamlContent, setYamlContent] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);

  const handleImport = () => {
    try {
      const parsed = YAML.parse(yamlContent);
      setConfig(parsed);
      setOriginalYaml(yamlContent);
      setYamlContent('');
      setParseError(null);
      closeImport();
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Invalid YAML');
      setError('Failed to parse YAML');
    }
  };

  const handleClose = () => {
    setYamlContent('');
    setParseError(null);
    closeImport();
  };

  return (
    <DialogPrimitive.Root open={isImportOpen} onOpenChange={handleClose}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <DialogPrimitive.Content
          className={clsx(
            'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
            'w-full max-w-lg p-6 bg-surface border border-border rounded-lg shadow-xl'
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <DialogPrimitive.Title className="text-lg font-semibold text-white">
              Import Configuration
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </DialogPrimitive.Close>
          </div>

          <DialogPrimitive.Description className="text-sm text-gray-400 mb-4">
            Paste your GlazeWM YAML configuration below. This will replace your current configuration.
          </DialogPrimitive.Description>

          <textarea
            value={yamlContent}
            onChange={(e) => {
              setYamlContent(e.target.value);
              setParseError(null);
            }}
            placeholder="# Paste your GlazeWM config YAML here..."
            className={clsx(
              'w-full h-48 p-3 rounded bg-background border text-white text-sm font-mono',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
              'placeholder-gray-500 resize-none'
            )}
          />

          {parseError && (
            <p className="mt-2 text-xs text-danger">{parseError}</p>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleImport} disabled={!yamlContent.trim()}>
              Import
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

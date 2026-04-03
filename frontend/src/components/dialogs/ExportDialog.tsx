import React, { useMemo, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import clsx from 'clsx';
import { X, Copy, Check } from 'lucide-react';
import { Button } from '../common/Button';
import { useDialogStore } from '../../store/dialogStore';
import { useConfigStore } from '../../store/configStore';
import YAML from 'yaml';

export function ExportDialog() {
  const { isExportOpen, closeExport } = useDialogStore();
  const { config } = useConfigStore();
  const [copied, setCopied] = useState(false);

  const yaml = useMemo(() => {
    try {
      return YAML.stringify(config, { indent: 2 });
    } catch (e) {
      return '# Error generating YAML';
    }
  }, [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(yaml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy:', e);
    }
  };

  const handleClose = () => {
    setCopied(false);
    closeExport();
  };

  return (
    <DialogPrimitive.Root open={isExportOpen} onOpenChange={handleClose}>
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
              Export Configuration
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </DialogPrimitive.Close>
          </div>

          <DialogPrimitive.Description className="text-sm text-gray-400 mb-4">
            Copy your GlazeWM configuration to clipboard.
          </DialogPrimitive.Description>

          <div className="relative">
            <pre
              className={clsx(
                'w-full h-48 p-3 rounded bg-background border border-border',
                'text-sm text-gray-300 font-mono overflow-auto'
              )}
            >
              {yaml}
            </pre>

            <button
              onClick={handleCopy}
              className={clsx(
                'absolute top-2 right-2 p-2 rounded',
                'bg-secondary hover:bg-secondary-hover text-white',
                'transition-colors duration-150'
              )}
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
            <Button variant="primary" onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

import * as DialogPrimitive from '@radix-ui/react-dialog';
import clsx from 'clsx';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => boolean | void;
  onCancel?: () => void;
  variant?: 'danger' | 'default';
  children?: React.ReactNode;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'default',
  children,
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    const shouldClose = onConfirm();
    if (shouldClose !== false) {
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={clsx(
            'fixed inset-0 bg-black/50 z-50',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        />
        <DialogPrimitive.Content
          className={clsx(
            'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
            'w-full max-w-lg max-h-[85vh] flex flex-col',
            'bg-surface border border-border rounded-lg shadow-xl',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
            'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]'
          )}
        >
          <div className="flex-none p-6 pb-0">
            <DialogPrimitive.Title className="text-lg font-semibold text-white mb-2">
              {title}
            </DialogPrimitive.Title>

            {description && (
              <DialogPrimitive.Description className="text-sm text-gray-400 mb-4">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {children}
          </div>

          <div className="flex-none p-6 pt-4 border-t border-border">
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className={clsx(
                  'px-4 py-2 text-sm font-medium rounded',
                  'bg-secondary hover:bg-secondary-hover text-white',
                  'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface',
                  'transition-colors duration-150'
                )}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={clsx(
                  'px-4 py-2 text-sm font-medium rounded',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface',
                  'transition-colors duration-150',
                  variant === 'danger'
                    ? 'bg-danger hover:bg-danger-hover text-white focus:ring-danger'
                    : 'bg-primary hover:bg-primary-hover text-white focus:ring-primary'
                )}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

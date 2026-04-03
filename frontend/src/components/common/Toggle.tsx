import * as SwitchPrimitive from '@radix-ui/react-switch';
import clsx from 'clsx';

interface ToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Toggle({
  checked,
  onCheckedChange,
  disabled = false,
  id,
  className,
}: ToggleProps) {
  return (
    <SwitchPrimitive.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={clsx(
        'w-11 h-6 rounded-full relative transition-colors duration-150 ease-out',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        checked ? 'bg-primary' : 'bg-secondary',
        className
      )}
    >
      <SwitchPrimitive.Thumb
        className={clsx(
          'block w-5 h-5 rounded-full bg-white shadow-md',
          'transition-transform duration-150 ease-out',
          'translate-y-0.5',
          checked ? 'translate-x-5' : 'translate-x-0.5'
        )}
      />
    </SwitchPrimitive.Root>
  );
}

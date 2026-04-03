import * as SliderPrimitive from '@radix-ui/react-slider';
import clsx from 'clsx';

interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  className,
  id,
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      id={id}
      value={[value]}
      onValueChange={([val]) => onValueChange(val)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={clsx(
        'relative flex items-center w-full h-5 touch-none select-none',
        className
      )}
    >
      <SliderPrimitive.Track className="relative grow h-1 bg-secondary rounded-full">
        <SliderPrimitive.Range className="absolute h-full bg-primary rounded-full" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={clsx(
          'block w-4 h-4 bg-white rounded-full shadow-md',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-transform duration-150 hover:scale-110'
        )}
      />
    </SliderPrimitive.Root>
  );
}

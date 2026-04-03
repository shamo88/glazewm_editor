import React from 'react';
import clsx from 'clsx';

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  type?: 'text' | 'number' | 'email' | 'password';
  id?: string;
}

export function Input({
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  className,
  type = 'text',
  id,
}: InputProps) {
  return (
    <div className="w-full">
      <input
        type={type}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={clsx(
          'w-full px-3 py-2 rounded bg-surface border text-white placeholder-gray-500',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors duration-150',
          error ? 'border-danger' : 'border-border',
          className
        )}
      />
      {error && (
        <p className="mt-1 text-xs text-danger">{error}</p>
      )}
    </div>
  );
}

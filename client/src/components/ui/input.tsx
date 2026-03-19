import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, ...props }, ref) => {
    return (
      <div className="relative w-full group">
        {/* Glow effect that appears on focus/hover */}
        <div className="absolute -inset-[1px] bg-gradient-to-r from-[var(--color-gradient-start)] via-[var(--color-gradient-mid)] to-[var(--color-gradient-end)] rounded-[var(--radius-md)] opacity-0 group-hover:opacity-20 group-focus-within:opacity-50 blur-sm transition-opacity duration-500"></div>

        <div className="relative flex items-center bg-[var(--color-bg-input)] rounded-[var(--radius-md)] border border-[var(--color-border-primary)] transition-colors focus-within:border-[var(--color-accent)] overflow-hidden">
          {icon && (
            <div className="pl-3 py-2 flex items-center justify-center text-[var(--color-text-muted)] group-focus-within:text-[var(--color-accent)] transition-colors">
              {icon}
            </div>
          )}
          <input
            type={type}
            className={cn(
              'flex h-11 w-full bg-transparent px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
              icon && 'pl-2',
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };

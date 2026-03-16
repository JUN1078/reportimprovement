import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[var(--brand)] text-white',
        secondary: 'border-transparent bg-[var(--surface-2)] text-[var(--text-primary)]',
        success: 'border-transparent bg-[var(--accent-green)]/15 text-[var(--accent-green)]',
        destructive: 'border-transparent bg-[var(--accent-red)]/15 text-[var(--accent-red)]',
        warning: 'border-transparent bg-[var(--accent-orange)]/15 text-[var(--accent-orange)]',
        outline: 'text-[var(--text-primary)]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

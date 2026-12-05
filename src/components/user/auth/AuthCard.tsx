import React from 'react';

import { cn } from '@/lib/utils';

/** The one card an auth page is: title, optional step indicator, the form, a footer line. */
export const AuthCard: React.FC<{
  title: string;
  description?: React.ReactNode;
  step?: { label: string; current: number; total: number };
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, description, step, footer, children }) => (
  <div className="w-full max-w-[26rem]">
    <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-2 sm:p-8">
      {step && (
        <div className="mb-5 flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">{step.label}</p>
          <div
            className="flex gap-1.5"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={step.total}
            aria-valuenow={step.current}
            aria-label={step.label}
          >
            {Array.from({ length: step.total }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors',
                  i < step.current ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
        </div>
      )}
      <div className="mb-6 flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
    {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
  </div>
);

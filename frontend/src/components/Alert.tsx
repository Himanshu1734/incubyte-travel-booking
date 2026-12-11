import type { ReactNode } from 'react';

export interface AlertProps {
  variant?: 'error' | 'success' | 'info';
  children: ReactNode;
}

const ALERT_STYLES: Record<NonNullable<AlertProps['variant']>, string> = {
  error: 'border-rose-200 bg-rose-50 text-rose-800',
  success: 'border-teal-200 bg-teal-50 text-teal-900',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
};

export function Alert({ variant = 'info', children }: AlertProps) {
  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3 text-sm font-medium ${ALERT_STYLES[variant]}`}
    >
      {children}
    </div>
  );
}

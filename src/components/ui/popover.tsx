import type {ReactNode} from 'react';

export function Popover({label, className = '', children}: {label: string; className?: string; children: ReactNode}) {
  return <div className={`popover ${className}`} role="dialog" aria-label={label}>{children}</div>;
}
